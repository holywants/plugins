import test from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { configure, normalizeEndpoint } from './configure.mjs';
import { validate } from './validate.mjs';

const pluginRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

test('remote endpoints require HTTPS and authentication stays out of package URLs', () => {
  assert.equal(normalizeEndpoint('https://cart.example.com/mcp'), 'https://cart.example.com/mcp');
  assert.equal(normalizeEndpoint('http://127.0.0.1:3000/mcp'), 'http://127.0.0.1:3000/mcp');
  assert.equal(normalizeEndpoint('http://localhost:3000/mcp'), 'http://localhost:3000/mcp');
  assert.equal(normalizeEndpoint('http://[::1]:3000/mcp'), 'http://[::1]:3000/mcp');
  for (const url of [
    'http://cart.example.com/mcp', 'http://localhost.example.com/mcp',
    'https://user:secret@cart.example.com/mcp', 'https://@cart.example.com/mcp',
    'https://cart.example.com/mcp?token=secret', 'https://cart.example.com/mcp?',
    'https://cart.example.com/mcp#token', 'file:///tmp/mcp', '/mcp',
    'https://cart.example.com/\\mcp', ' https://cart.example.com/mcp',
    'https://cart.example.com/mcp\n',
  ]) assert.throws(() => normalizeEndpoint(url));
});

test('configure updates portable and compatibility files and rejects invalid endpoints without writing', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'somedaycart-plugin-'));
  const root = join(directory, 'somedaycart');
  try {
    await cp(pluginRoot, root, { recursive: true });
    await configure({ root, endpoint: 'https://cart.example.com/mcp' });
    const result = await validate(root);
    assert.equal(result.endpoint, 'https://cart.example.com/mcp');
    const before = await readFile(join(root, 'mcp.json'), 'utf8');
    await assert.rejects(configure({ root, endpoint: 'https://secret@cart.example.com/mcp' }));
    assert.equal(await readFile(join(root, 'mcp.json'), 'utf8'), before);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
