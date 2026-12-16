import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';

const feRoot = fileURLToPath(new URL('../', import.meta.url));

async function runBrowserFixture(chrome, directory, html, width) {
  const child = spawn(chrome, [
    '--headless', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0',
    '--remote-allow-origins=*', `--user-data-dir=${join(directory, `profile-${width}`)}`, 'about:blank',
  ]);
  let socket;
  let send;

  try {
    const endpoint = await new Promise((resolve, reject) => {
      let output = '';
      const timer = setTimeout(() => reject(new Error('Chrome DevTools startup timeout')), 15000);
      child.stderr.on('data', (chunk) => {
        output += chunk;
        const match = output.match(/DevTools listening on (ws:\/\/[^\s]+)/);
        if (match) {
          clearTimeout(timer);
          resolve(match[1]);
        }
      });
      child.once('error', (error) => {
        clearTimeout(timer);
        reject(error);
      });
    });
    const origin = endpoint.replace(/^ws:/, 'http:').split('/devtools/')[0];
    const target = await (await fetch(`${origin}/json/new?about:blank`, { method: 'PUT' })).json();
    socket = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      socket.onopen = resolve;
      socket.onerror = reject;
    });

    let nextId = 0;
    const pending = new Map();
    socket.onmessage = ({ data }) => {
      const message = JSON.parse(data);
      if (!pending.has(message.id)) return;
      const { resolve, reject, timer } = pending.get(message.id);
      clearTimeout(timer);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
    };
    send = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++nextId;
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`Chrome DevTools timeout: ${method}`));
      }, 15000);
      pending.set(id, { resolve, reject, timer });
      socket.send(JSON.stringify({ id, method, params }));
    });

    await send('Page.enable');
    await send('Runtime.enable');
    await send('Emulation.setDeviceMetricsOverride', {
      width, height: 1000, deviceScaleFactor: 1, mobile: false,
    });
    await send('Page.navigate', { url: pathToFileURL(html).href });
    const response = await send('Runtime.evaluate', {
      expression: `new Promise((resolve) => { const timer = setInterval(() => { if (document.body?.dataset.result) { clearInterval(timer); resolve({ result: document.body.dataset.result, width: innerWidth, encoded: document.body.dataset.testResult, error: document.body.dataset.testError }); } }, 25); })`,
      returnByValue: true,
      awaitPromise: true,
    });
    await send('Runtime.evaluate', { expression: 'document.activeElement?.blur()' });
    // Filters add focusable controls; verify keyboard reachability rather than a fixed Tab count.
    for (let index = 0; index < 20; index += 1) {
      await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
      await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
      const focus = await send('Runtime.evaluate', { expression: "document.activeElement.matches('.admin-orders__table-scroll')", returnByValue: true });
      if (focus.result.value) break;
    }
    const keyboard = await send('Runtime.evaluate', {
      expression: `({ focusedTable: document.activeElement.matches('.admin-orders__table-scroll'), focusVisible: getComputedStyle(document.activeElement).outlineStyle === 'solid' })`,
      returnByValue: true,
    });
    return { ...response.result.value, keyboard: keyboard.result.value };
  } finally {
    if (socket?.readyState === WebSocket.OPEN && send) {
      try {
        await send('Browser.close');
      } catch {
        // Chrome may close the CDP socket before acknowledging Browser.close.
      }
    }
    socket?.close();
    if (child.exitCode === null) {
      const exited = new Promise((resolve) => child.once('exit', resolve));
      if (child.exitCode === null) await new Promise((resolve) => { child.once('exit', resolve); child.kill(); });
      await Promise.race([exited, new Promise((resolve) => setTimeout(resolve, 2000))]);
    }
  }
}

test('OrderManagementPage browser fixture: filtering, states, details and responsive table', async () => {
  const chrome = process.env.CART_TEST_CHROME;
  assert.ok(chrome, 'Set CART_TEST_CHROME to the installed Chrome/Edge executable.');
  const directory = await mkdtemp(join(tmpdir(), 'admin-orders-'));

  try {
    const result = await build({
      root: feRoot,
      configFile: false,
      logLevel: 'silent',
      define: { 'process.env.NODE_ENV': JSON.stringify('production') },
      esbuild: { jsx: 'automatic' },
      build: {
        write: false,
        lib: {
          entry: resolve(feRoot, 'test/fixtures/adminOrdersHarness.jsx'),
          formats: ['iife'],
          name: 'AdminOrdersHarness',
        },
      },
    });
    const bundle = Array.isArray(result) ? result[0] : result;
    const css = bundle.output
      .filter((entry) => entry.type === 'asset' && entry.fileName.endsWith('.css'))
      .map((entry) => entry.source)
      .join('\n');
    const html = join(directory, 'index.html');
    await writeFile(html, `<html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>${css}</style></head><body><div id="root"></div><script>${bundle.output[0].code}</script></body></html>`);

    for (const width of [360, 390, 1440]) {
      const browserState = await runBrowserFixture(chrome, directory, html, width);
      assert.equal(browserState.result, 'pass', `ADM-02 fixture failed at ${width}px: ${browserState.error}`);
      assert.equal(browserState.width, width);
      const browserResult = JSON.parse(Buffer.from(browserState.encoded, 'base64').toString('utf8'));
      browserResult.keyboardFocusedTable = browserState.keyboard.focusedTable;
      browserResult.keyboardFocusVisible = browserState.keyboard.focusVisible;
      for (const [check, passed] of Object.entries(browserResult)) {
        assert.equal(passed, true, `${check} failed at ${width}px`);
      }
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
