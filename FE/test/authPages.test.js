import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdtemp, writeFile, rm, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';

test('Auth pages callback fixture: validation, draft, submission, navigation and responsive layout', async () => {
  const chrome = process.env.CART_TEST_CHROME;
  assert.ok(chrome, 'Set CART_TEST_CHROME to an installed Chromium browser.');
  const directory = await mkdtemp(join(tmpdir(), 'auth-pages-'));
  const run = promisify(execFile);
  try {
    const result = await build({
      root: fileURLToPath(new URL('../', import.meta.url)), configFile: false, logLevel: 'silent',
      define: { 'process.env.NODE_ENV': JSON.stringify('production') }, esbuild: { jsx: 'automatic' },
      build: { write: false, lib: { entry: fileURLToPath(new URL('./fixtures/authPagesHarness.jsx', import.meta.url)), formats: ['iife'], name: 'AuthPagesFixture' } },
    });
    const bundle = Array.isArray(result) ? result[0] : result;
    const css = bundle.output.filter((entry) => entry.type === 'asset' && entry.fileName.endsWith('.css')).map((entry) => entry.source).join('\n');
    const content = `<html lang="vi"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body><div id="root"></div><script>${bundle.output.find((entry) => entry.type === 'chunk').code}</script></body></html>`;
    const html = join(directory, 'index.html');
    await writeFile(html, content);
    if (process.env.AUTH_TEST_EVIDENCE_DIR) {
      await mkdir(process.env.AUTH_TEST_EVIDENCE_DIR, { recursive: true });
      await writeFile(join(process.env.AUTH_TEST_EVIDENCE_DIR, 'auth-pages-fixture.html'), content);
    }
    for (const width of [360, 390, 1440]) {
      const { stdout } = await run(chrome, ['--headless', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
        `--window-size=${width},1000`, `--user-data-dir=${join(directory, `profile-${width}`)}`,
        '--virtual-time-budget=12000', '--dump-dom', `${pathToFileURL(html).href}?autorun=1`], { timeout: 30000, maxBuffer: 4 * 1024 * 1024 });
      assert.match(stdout, /data-result="pass"/, stdout.slice(-1500));
      const encoded = stdout.match(/data-test-result="([^"]+)"/)?.[1];
      assert.ok(encoded, 'Missing fixture result');
      const checks = JSON.parse(Buffer.from(encoded, 'base64').toString('utf8'));
      assert.equal(Object.keys(checks).length, 16);
      for (const [name, passed] of Object.entries(checks)) assert.equal(passed, true, `${name} at ${width}px`);
    }
  } finally {
    await rm(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
});
