import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { browserResult } from './authBrowser.js';

test('Table browser fixture: five-width context switch preserves carts without mixing', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'table-cart-'));
  try {
    const root = fileURLToPath(new URL('../', import.meta.url));
    const result = await build({ root, configFile: false, logLevel: 'silent', esbuild: { jsx: 'automatic' },
      define: { 'process.env.NODE_ENV': JSON.stringify('production') },
      plugins: [{ name: 'table-auth-fixture', enforce: 'pre', resolveId(source, importer) { if (source.endsWith('/AuthContext.jsx') && importer?.endsWith('/CartContext.jsx')) return '\0table-auth'; }, load(id) { if (id === '\0table-auth') return 'export function useAuth() { return {status:"anonymous",user:null}; }'; } }],
      build: { write: false, lib: { entry: resolve(root, 'test/fixtures/tableHarness.jsx'), formats: ['iife'], name: 'TableHarness' } } });
    const bundle = Array.isArray(result) ? result[0] : result;
    const css = bundle.output.filter((entry) => entry.type === 'asset').map((entry) => entry.source).join('\n');
    const html = join(directory, 'index.html');
    await writeFile(html, `<html><head><meta charset="utf-8"><style>${css}</style></head><body><div id="root"></div><script>${bundle.output[0].code}</script></body></html>`);
    for (const width of [360, 390, 768, 1024, 1440]) {
      const state = await browserResult(process.env.CART_TEST_CHROME, directory, html, { width });
      assert.equal(state.result, 'pass', state.error);
      assert.equal(state.overflow, false, `overflow at ${width}`);
    }
  } finally { await rm(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
});
