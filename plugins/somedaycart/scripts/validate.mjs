#!/usr/bin/env node
import assert from 'node:assert/strict';
import { access, readFile, readdir, realpath } from 'node:fs/promises';
import { dirname, isAbsolute, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { compatibilityManifest, compatibilityMcp, normalizeEndpoint, PLUGIN_SCHEMA, MCP_SCHEMA } from './configure.mjs';

const pluginRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const readJson = async (path) => JSON.parse(await readFile(path, 'utf8'));
const object = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

async function containedFile(root, path) {
  assert.ok(path.startsWith('./'), `Plugin path must start with ./: ${path}`);
  const destination = await realpath(resolve(root, path));
  const rel = relative(await realpath(root), destination);
  assert.ok(rel !== '..' && !rel.startsWith('../') && !isAbsolute(rel), `Plugin path escapes its root: ${path}`);
  await access(destination);
  return destination;
}

export async function validate(root = pluginRoot, { marketplaceRoot } = {}) {
  const manifest = await readJson(resolve(root, 'plugin.json'));
  assert.equal(manifest.$schema, PLUGIN_SCHEMA);
  assert.equal(manifest.name, 'somedaycart');
  assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
  assert.ok(typeof manifest.description === 'string' && manifest.description.length > 0);
  const allowedManifestKeys = new Set(['$schema', 'name', 'version', 'description', 'author', 'homepage', 'repository', 'license', 'keywords', 'extensions']);
  for (const key of Object.keys(manifest)) assert.ok(allowedManifestKeys.has(key), `Unknown portable manifest key: ${key}`);
  assert.ok(object(manifest.extensions?.['com.openai']));
  const extension = manifest.extensions['com.openai'];
  assert.equal(extension.auth?.type, 'oauth', 'OpenAI plugin extension must declare OAuth authentication.');
  assert.ok(object(extension.interface));
  assert.ok(extension.interface.displayName && extension.interface.shortDescription);
  assert.ok(extension.interface.shortDescription.length <= 30, 'OpenAI listing short description must be at most 30 characters.');
  assert.ok(extension.interface.defaultPrompt.length <= 3, 'OpenAI listing supports at most three starter prompts.');
  for (const path of [extension.interface.composerIcon, extension.interface.logo, ...(extension.interface.screenshots ?? [])]) {
    if (path) await containedFile(root, path);
  }
  if (extension.apps) {
    const apps = await readJson(await containedFile(root, extension.apps));
    assert.ok(object(apps.apps) && Object.keys(apps.apps).length > 0, 'Registered apps mapping cannot be empty.');
  }

  const config = await readJson(resolve(root, 'mcp.json'));
  assert.deepEqual(Object.keys(config).sort(), ['$schema', 'mcpServers']);
  assert.equal(config.$schema, MCP_SCHEMA);
  assert.deepEqual(Object.keys(config.mcpServers), ['somedaycart']);
  const server = config.mcpServers.somedaycart;
  assert.deepEqual(Object.keys(server).sort(), ['type', 'url']);
  assert.equal(server.type, 'streamable-http');
  assert.equal(normalizeEndpoint(server.url), server.url);
  assert.deepEqual(await readJson(resolve(root, '.mcp.json')), compatibilityMcp(config), 'Run configure.mjs --sync to synchronize compatibility MCP.');
  assert.deepEqual(await readJson(resolve(root, '.codex-plugin/plugin.json')), compatibilityManifest(manifest), 'Run configure.mjs --sync to synchronize compatibility manifest.');

  const skills = [];
  for (const directory of await readdir(resolve(root, 'skills'), { withFileTypes: true })) {
    if (!directory.isDirectory()) continue;
    const source = await readFile(resolve(root, 'skills', directory.name, 'SKILL.md'), 'utf8');
    assert.ok(source.startsWith('---\n'), `Missing skill frontmatter: ${directory.name}`);
    assert.ok(source.match(new RegExp(`^name: ${directory.name}$`, 'm')), `Skill name must match directory: ${directory.name}`);
    assert.ok(/^description: .+$/m.test(source), `Missing skill description: ${directory.name}`);
    for (const match of source.matchAll(/\]\(([^)]+)\)/g)) {
      if (/^(https?:|#)/.test(match[1])) continue;
      const path = `./${relative(root, resolve(root, 'skills', directory.name, match[1]))}`;
      await containedFile(root, path);
    }
    skills.push(directory.name);
  }
  assert.deepEqual(skills.sort(), ['export-cart', 'organize-cart', 'review-cart', 'save-item', 'somedaycart']);

  if (marketplaceRoot) {
    const marketplace = await readJson(resolve(marketplaceRoot, '.agents/plugins/marketplace.json'));
    assert.equal(marketplace.name, 'somedaycart-local');
    const entry = marketplace.plugins.find((plugin) => plugin.name === manifest.name);
    assert.ok(entry, 'Marketplace has no HolyWants entry.');
    assert.equal(entry.source.source, 'local');
    assert.equal(entry.source.path, './plugins/somedaycart');
    assert.equal(await realpath(await containedFile(marketplaceRoot, entry.source.path)), await realpath(root));
    assert.equal(entry.policy.installation, 'AVAILABLE');
    assert.equal(entry.policy.authentication, 'ON_INSTALL');
    assert.equal(entry.category, 'Shopping');
  }
  return { name: manifest.name, version: manifest.version, endpoint: server.url, skills: skills.length };
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  try {
    const args = process.argv.slice(2);
    assert.ok(args.length === 0 || (args.length === 1 && args[0] === '--marketplace'), 'Usage: node scripts/validate.mjs [--marketplace]');
    const result = await validate(pluginRoot, { marketplaceRoot: args.length ? resolve(pluginRoot, '../..') : undefined });
    console.log(`Validated ${result.name} ${result.version}: ${result.skills} skills, MCP endpoint, assets, references, and synchronized compatibility manifests${args.length ? ', plus marketplace' : ''}.`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
