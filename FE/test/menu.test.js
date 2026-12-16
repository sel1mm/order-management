import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';

const feRoot = fileURLToPath(new URL('../', import.meta.url));

async function runBrowserFixture(chrome, directory, html, width) {
  const child = spawn(chrome, ['--headless', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0',
    '--remote-allow-origins=*', `--user-data-dir=${join(directory, `profile-${width}`)}`, 'about:blank']);
  let socket;
  try {
    const endpoint = await new Promise((resolve, reject) => {
      let output = '';
      const timer = setTimeout(() => reject(new Error('Chrome DevTools startup timeout')), 15000);
      child.stderr.on('data', (chunk) => {
        output += chunk;
        const match = output.match(/DevTools listening on (ws:\/\/[^\s]+)/);
        if (match) { clearTimeout(timer); resolve(match[1]); }
      });
      child.once('error', (error) => { clearTimeout(timer); reject(error); });
    });
    const origin = endpoint.replace(/^ws:/, 'http:').split('/devtools/')[0];
    const target = await (await fetch(`${origin}/json/new?about:blank`, { method: 'PUT' })).json();
    socket = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });

    let nextId = 0;
    const pending = new Map();
    socket.onmessage = ({ data }) => {
      const message = JSON.parse(data);
      if (!pending.has(message.id)) return;
      const { resolve, reject, timer } = pending.get(message.id);
      clearTimeout(timer);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message)); else resolve(message.result);
    };
    const send = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++nextId;
      const timer = setTimeout(() => { pending.delete(id); reject(new Error(`Chrome DevTools timeout: ${method}`)); }, 15000);
      pending.set(id, { resolve, reject, timer });
      socket.send(JSON.stringify({ id, method, params }));
    });

    await send('Page.enable');
    await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: pathToFileURL(html).href });
    const response = await send('Runtime.evaluate', {
      expression: `new Promise((resolve) => { const timer = setInterval(() => { if (document.body?.dataset.result) { clearInterval(timer); resolve({ result: document.body.dataset.result, width: innerWidth, encoded: document.body.dataset.testResult, error: document.body.dataset.testError }); } }, 25); })`,
      returnByValue: true,
      awaitPromise: true,
    });
    await send('Runtime.evaluate', { expression: 'document.activeElement.blur()' });
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    const focus = await send('Runtime.evaluate', {
      expression: '({ id: document.activeElement.id, outline: getComputedStyle(document.activeElement).outlineStyle })',
      returnByValue: true,
    });
    return { ...response.result.value, keyboardFocusVisible: focus.result.value.id.endsWith('-search')
      && focus.result.value.outline === 'solid' };
  } finally {
    socket?.close();
    if (child.exitCode === null) await new Promise((resolve) => { child.once('exit', resolve); child.kill(); });
  }
}

test('MenuPage/ProductCard browser fixture: filtering, roles, image fallback and view states', async () => {
  const chrome = process.env.CART_TEST_CHROME;
  assert.ok(chrome, 'Set CART_TEST_CHROME to the installed Chrome/Edge executable.');
  const directory = await mkdtemp(join(tmpdir(), 'menu-page-'));
  try {
    const result = await build({
      root: feRoot,
      configFile: false,
      logLevel: 'silent',
      define: { 'process.env.NODE_ENV': JSON.stringify('production') },
      plugins: [{ name: 'menu-paginated-api-fixture', enforce: 'pre', resolveId(source, importer) {
        if (source.endsWith('/api/productApi.js') && importer?.endsWith('/useProductList.js')) return '\0menu-api';
      }, load(id) { if (id === '\0menu-api') return `export async function listProductsPage(params) {
        window.menuRequests = [...(window.menuRequests || []), params];
        await new Promise(resolve => setTimeout(resolve, window.menuDelay || 20));
        if (window.menuFailure) throw new Error('fixture unavailable');
        const data = (window.menuProducts || []).filter(item => item.isActive && (!params.category || item.category === params.category));
        return { data, pagination: { page: params.page, limit: params.limit, totalItems: data.length, totalPages: 1 } };
      }`; } }],
      esbuild: { jsx: 'automatic' },
      build: {
        write: false,
        minify: false,
        lib: { entry: resolve(feRoot, 'test/fixtures/menuHarness.jsx'), formats: ['iife'], name: 'MenuHarness' },
      },
    });
    const bundle = Array.isArray(result) ? result[0] : result;
    const css = bundle.output.filter((entry) => entry.type === 'asset' && entry.fileName.endsWith('.css'))
      .map((entry) => entry.source).join('\n');
    const html = join(directory, 'index.html');
    await writeFile(html, `<html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>${css}</style></head><body><div id="root"></div><script>${bundle.output[0].code}</script></body></html>`);

    for (const width of [360, 390, 1440]) {
      const browserState = await runBrowserFixture(chrome, directory, html, width);
      assert.equal(browserState.result, 'pass', `Menu fixture failed at ${width}px: ${browserState.error}`);
      const browserResult = JSON.parse(Buffer.from(browserState.encoded, 'base64').toString('utf8'));
      assert.equal(browserState.width, width);
      assert.equal(browserResult.columns, width <= 640 ? 1 : 4);
      assert.equal(browserResult.overflow, false);
      assert.equal(browserState.keyboardFocusVisible, true);
      assert.equal(browserResult.publicCards, 2);
      assert.equal(browserResult.inactiveHidden, true);
      assert.equal(browserResult.guestAction, true);
      assert.equal(browserResult.guestAddCallback, true);
      assert.equal(browserResult.imageFallback, true);
      assert.equal(browserResult.fallbackAspect, '4 / 3');
      assert.equal(browserResult.filtered, true);
      assert.equal(browserResult.unavailableStatus, true);
      assert.equal(browserResult.unavailableHasNoLoginAction, true);
      assert.equal(browserResult.userCardsReady, true);
      assert.equal(browserResult.unavailableAddDisabled, true);
      assert.equal(browserResult.quantityShown, true);
      assert.equal(browserResult.addCallback, true);
      assert.equal(browserResult.adminCardsReady, true);
      assert.equal(browserResult.manageCallback, true);
      assert.equal(browserResult.loadingShown, true);
      assert.equal(browserResult.loadingHidesProducts, true);
      assert.equal(browserResult.errorShown, true);
      assert.equal(browserResult.retryCallback, true);
      assert.equal(browserResult.emptyShown, true);
    }
  } finally {
    await rm(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
});
