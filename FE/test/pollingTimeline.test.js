import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { build } from 'vite';
import { browserResult } from './authBrowser.js';

test('Polling browser lifecycle: sequential requests, hidden/foreground, errors, terminal/unmount; all timeline states', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'advanced-poll-'));
  try {
    const result = await build({ configFile: false, logLevel: 'silent', define: { 'process.env.NODE_ENV': JSON.stringify('production') }, esbuild: { jsx: 'automatic' }, plugins: [{ name: 'poll-test-api', enforce: 'pre', resolveId(source) { if (source.endsWith('/api/orderApi.js')) return '\0poll-api'; }, load(id) { if (id === '\0poll-api') return `export async function getMyOrder(id,{signal}){return window.pollRequest(id,signal);}`; } }], build: { write: false, lib: { entry: path.resolve('test/fixtures/pollingTimelineHarness.jsx'), formats: ['iife'], name: 'PollingHarness' } } });
    const bundle = Array.isArray(result) ? result[0] : result;
    const file = path.join(directory, 'index.html');
    await fs.writeFile(file, `<html><body><div id="root"></div><script>${bundle.output.find((entry) => entry.type === 'chunk').code}</script></body></html>`);
    const state = await browserResult(process.env.CART_TEST_CHROME, directory, file, { width: 390 });
    assert.equal(state.result, 'pass', JSON.stringify(state));
  } finally { await fs.rm(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
});
