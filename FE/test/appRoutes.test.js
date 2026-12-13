import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';

test('App mounts AppRoutes: home and not-found routes render', async () => {
  const chrome = process.env.CART_TEST_CHROME;
  assert.ok(chrome, 'Set CART_TEST_CHROME to an installed Chromium browser.');
  const directory = await mkdtemp(join(tmpdir(), 'app-routes-'));
  const run = promisify(execFile);

  try {
    const result = await build({
      root: fileURLToPath(new URL('../', import.meta.url)),
      configFile: false,
      logLevel: 'silent',
      define: { 'process.env.NODE_ENV': JSON.stringify('production'), 'import.meta.env.VITE_API_BASE_URL': JSON.stringify('http://localhost:5000/api') },
      esbuild: { jsx: 'automatic' },
      build: {
        write: false,
        lib: {
          entry: fileURLToPath(new URL('./fixtures/appRoutesHarness.jsx', import.meta.url)),
          formats: ['iife'],
          name: 'AppRoutesFixture',
        },
      },
    });
    const bundle = Array.isArray(result) ? result[0] : result;
    const css = bundle.output
      .filter((entry) => entry.type === 'asset' && entry.fileName.endsWith('.css'))
      .map((entry) => entry.source)
      .join('\n');
    const script = bundle.output.find((entry) => entry.type === 'chunk').code;
    const html = join(directory, 'index.html');
    await writeFile(html, `<html lang="vi"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body><div id="root"></div><script>${script}</script></body></html>`);

    const { stdout } = await run(chrome, [
      '--headless', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
      `--user-data-dir=${join(directory, 'profile')}`, '--window-size=1280,900',
      '--virtual-time-budget=10000', '--dump-dom', `${pathToFileURL(html).href}?autorun=1`,
    ], { timeout: 30000, maxBuffer: 4 * 1024 * 1024 });

    assert.match(stdout, /data-result="pass"/, stdout.slice(-1500));
    const encoded = stdout.match(/data-test-result="([^"]+)"/)?.[1];
    assert.ok(encoded, 'Missing app route fixture result');
    const checks = JSON.parse(Buffer.from(encoded, 'base64').toString('utf8'));
    assert.deepEqual(checks, { homeRoute: true, notFoundRoute: true });
  } finally {
    await rm(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  }
});
