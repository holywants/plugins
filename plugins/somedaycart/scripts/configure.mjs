#!/usr/bin/env node
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { isIP } from 'node:net';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const pluginRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const PLUGIN_SCHEMA = 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json';
export const MCP_SCHEMA = 'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json';

export function normalizeEndpoint(value) {
  if (typeof value !== 'string' || !value || value.trim() !== value || /[\u0000-\u0020\u007f\\]/.test(value)) {
    throw new Error('MCP endpoint must be an absolute HTTP(S) URL without whitespace or backslashes.');
  }
  let url;
  try { url = new URL(value); } catch { throw new Error('MCP endpoint must be an absolute HTTP(S) URL.'); }
  if (!/^https?:\/\//i.test(value) || !['http:', 'https:'].includes(url.protocol)) {
    throw new Error('MCP endpoint must use HTTP or HTTPS.');
  }
  const authority = value.match(/^https?:\/\/([^/?#]*)/i)?.[1] ?? '';
  if (url.username || url.password || authority.includes('@') || /[?#]/.test(value)) {
    throw new Error('MCP endpoint must not contain credentials, a query, or a fragment; use MCP OAuth for authentication.');
  }
  const hostname = url.hostname.replace(/^\[|\]$/g, '');
  const loopback = hostname === 'localhost' || hostname === '::1' || (isIP(hostname) === 4 && hostname.startsWith('127.'));
  if (url.protocol === 'http:' && !loopback) {
    throw new Error('Remote MCP endpoints require HTTPS. HTTP is allowed only for localhost or a loopback IP.');
  }
  return url.href;
}

export function compatibilityManifest(manifest) {
  const extension = manifest.extensions?.['com.openai'] ?? {};
  return {
    name: manifest.name,
    version: manifest.version,
    description: manifest.description,
    ...(manifest.author ? { author: manifest.author } : {}),
    ...(manifest.homepage ? { homepage: manifest.homepage } : {}),
    ...(manifest.repository ? { repository: manifest.repository } : {}),
    ...(manifest.license ? { license: manifest.license } : {}),
    ...(manifest.keywords ? { keywords: manifest.keywords } : {}),
    skills: './skills/',
    mcpServers: './.mcp.json',
    ...extension,
  };
}

export function compatibilityMcp(config) {
  return {
    mcpServers: Object.fromEntries(Object.entries(config.mcpServers).map(([name, server]) => {
      const { type, ...connection } = server;
      if (type !== 'streamable-http') throw new Error('HolyWants compatibility config requires Streamable HTTP.');
      return [name, connection];
    })),
  };
}

const readJson = async (path) => JSON.parse(await readFile(path, 'utf8'));
const writeJson = async (path, value) => writeFile(path, `${JSON.stringify(value, null, 2)}\n`);

export async function configure({ root = pluginRoot, endpoint } = {}) {
  const manifest = await readJson(resolve(root, 'plugin.json'));
  const config = await readJson(resolve(root, 'mcp.json'));
  if (manifest.$schema !== PLUGIN_SCHEMA || manifest.name !== 'somedaycart' || config.$schema !== MCP_SCHEMA) {
    throw new Error('Expected the canonical HolyWants Agent Plugins 1.0.0 package.');
  }
  if (Object.keys(config.mcpServers ?? {}).join() !== 'somedaycart') {
    throw new Error('Expected exactly one MCP server named somedaycart.');
  }
  const url = normalizeEndpoint(endpoint ?? config.mcpServers.somedaycart.url);
  config.mcpServers.somedaycart = { type: 'streamable-http', url };
  const legacyMcp = compatibilityMcp(config);
  const legacyManifest = compatibilityManifest(manifest);
  await mkdir(resolve(root, '.codex-plugin'), { recursive: true });
  await writeJson(resolve(root, 'mcp.json'), config);
  await writeJson(resolve(root, '.mcp.json'), legacyMcp);
  await writeJson(resolve(root, '.codex-plugin/plugin.json'), legacyManifest);
  return { url, root: resolve(root) };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const args = process.argv.slice(2);
  if (args.length === 1 && ['--help', '-h'].includes(args[0])) {
    console.log('Usage: node scripts/configure.mjs <https://your-host/mcp>\n       node scripts/configure.mjs --sync\nNo credentials are stored. OAuth is managed by the MCP host.');
  } else if (args.length === 1) {
    try {
      const result = await configure({ endpoint: args[0] === '--sync' ? undefined : args[0] });
      console.log(`HolyWants MCP configured: ${result.url}`);
      console.log('Portable and compatibility files synchronized. Refresh or reinstall your cached plugin.');
    } catch (error) {
      console.error(error.message);
      process.exitCode = 1;
    }
  } else {
    console.error('Usage: node scripts/configure.mjs <https://your-host/mcp> | --sync');
    process.exitCode = 1;
  }
}
