import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';
import { checkKeyboardAndScreenshots } from './cartBrowserEvidence.js';

const executeFile = promisify(execFile);
const feRoot = fileURLToPath(new URL('../', import.meta.url));

// Explicit fixture-only resolution: production keeps its real AuthContext import.
const authFixture = {
  name: 'cart-test-auth-fixture',
  enforce: 'pre',
  resolveId(source, importer) {
    if (source === 'cart-auth-fixture'
      || (source === './AuthContext.jsx' && importer?.endsWith('/CartContext.jsx'))) {
      return '\0cart-auth-fixture';
    }
  },
  load(id) {
    if (id === '\0cart-auth-fixture') {
      return `import { createContext, useContext } from 'react';
const Auth = createContext(null);
export const AuthFixtureProvider = Auth.Provider;
export function useAuth() { return useContext(Auth); }`;
    }
  },
};

test('CartProvider browser fixture: actions, identity isolation and memory-only remount', async () => {
  // Set CART_TEST_CHROME to an installed Chromium browser; no dependency is downloaded.
  const chrome = process.env.CART_TEST_CHROME;
  assert.ok(chrome, 'Set CART_TEST_CHROME to the installed Chrome/Edge executable.');
  const directory = await mkdtemp(join(tmpdir(), 'cart-provider-'));
  try {
    const result = await build({
      root: feRoot,
      configFile: false,
      logLevel: 'silent',
      define: { 'process.env.NODE_ENV': JSON.stringify('production'), 'import.meta.env.VITE_API_BASE_URL': JSON.stringify('http://localhost:5000/api') },
      plugins: [authFixture],
      esbuild: { jsx: 'automatic' },
      build: {
        write: false,
        lib: { entry: resolve(feRoot, 'test/fixtures/cartHarness.jsx'), formats: ['iife'], name: 'CartHarness' },
      },
    });
    const html = join(directory, 'index.html');
    const bundle = Array.isArray(result) ? result[0] : result;
    const css = bundle.output.filter((entry) => entry.type === 'asset' && entry.fileName.endsWith('.css'))
      .map((entry) => entry.source).join('\n');
    await writeFile(html, `<html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>${css}</style></head><body><div id="root"></div><script>${bundle.output[0].code}</script></body></html>`);
    if (process.env.CART_TEST_EVIDENCE_DIR) {
      await checkKeyboardAndScreenshots(chrome, directory, html, process.env.CART_TEST_EVIDENCE_DIR);
    }
    for (const width of [360, 390, 1440]) {
      const { stdout } = await executeFile(chrome, [
        '--headless', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
        `--window-size=${width},1000`, `--user-data-dir=${join(directory, `profile-${width}`)}`,
        '--dump-dom', pathToFileURL(html).href,
      ], { timeout: 30000, maxBuffer: 4 * 1024 * 1024 });
      assert.match(stdout, /data-result="pass"/, stdout.slice(-2000));
    }
  } finally {
    await rm(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
});
