import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import { build } from 'vite';
import { browserResult } from './authBrowser.js';

test('Auth layouts real HTTP/Mongo: role guard, login navigation, Cart identity, loading/error/retry and logout', { skip: !process.env.MONGODB_TEST_URI }, async () => {
  const chrome = process.env.CART_TEST_CHROME;
  assert.ok(chrome, 'Set CART_TEST_CHROME');
  const directory = await mkdtemp(join(tmpdir(), 'auth-layouts-'));
  const child = spawn(process.execPath, [fileURLToPath(new URL('../../BE/test-support/authClientServer.js', import.meta.url))], { env: process.env, stdio: ['ignore', 'pipe', 'pipe'] });
  let base;
  try {
    const port = await new Promise((resolve, reject) => {
      let text = '';
      const timer = setTimeout(() => reject(new Error('Auth test server startup timeout')), 15000);
      child.stdout.on('data', (chunk) => { text += chunk; const match = text.match(/\{"port":(\d+)\}/); if (match) { clearTimeout(timer); resolve(Number(match[1])); } });
      child.once('exit', () => { clearTimeout(timer); reject(new Error('Auth test server exited early')); });
    });
    base = `http://127.0.0.1:${port}/api`;
    const result = await build({ root: fileURLToPath(new URL('../', import.meta.url)), configFile: false, logLevel: 'silent',
      define: { 'process.env.NODE_ENV': JSON.stringify('production'), 'import.meta.env.VITE_API_BASE_URL': JSON.stringify(base) },
      plugins: [{ name: 'auth-test-label', resolveId(id) { if (id === 'auth-test-label') return '\0auth-test-label'; }, load(id) { if (id === '\0auth-test-label') return `export const randomLabel=${JSON.stringify(randomUUID())};`; } }],
      esbuild: { jsx: 'automatic' }, build: { write: false, lib: { entry: fileURLToPath(new URL('./fixtures/authLayoutsHarness.jsx', import.meta.url)), formats: ['iife'], name: 'AuthContextFixture' } } });
    const bundle = Array.isArray(result) ? result[0] : result;
    const html = join(directory, 'index.html');
    const css = bundle.output.filter((entry) => entry.type === 'asset' && entry.fileName.endsWith('.css')).map((entry) => entry.source).join('\n');
    await writeFile(html, `<html lang="vi"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body><div id="root"></div><script>${bundle.output.find((entry) => entry.type === 'chunk').code}</script></body></html>`);
    for (const width of [360, 390, 1440]) {
    const state = await browserResult(chrome, directory, html, { width, label: `auth-layouts-${width}` });
    assert.equal(state.result, 'pass', state.error);
    assert.equal(state.width, width);
    assert.equal(state.overflow, false);
    assert.equal(state.focusVisible, true);
    const encoded = state.encoded;
    assert.ok(encoded, 'Missing browser result');
    const checks = JSON.parse(Buffer.from(encoded, 'base64').toString('utf8'));
    assert.equal(Object.keys(checks).length, 12);
    for (const [name, passed] of Object.entries(checks)) assert.equal(passed, true, name);
    }
  } finally {
    if (base) {
      const cleanup = await (await fetch(`${base}/test/finish`, { method: 'POST' })).json();
      assert.equal(cleanup.remaining, 0, 'Test-owned users must be cleaned');
    }
    child.kill();
    await rm(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
});
