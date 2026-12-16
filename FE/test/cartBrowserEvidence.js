import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

// Optional evidence uses installed Chrome and Node's built-in WebSocket, not a new dependency.
export async function checkKeyboardAndScreenshots(chrome, directory, html, evidenceDirectory) {
  await mkdir(evidenceDirectory, { recursive: true });
  const child = spawn(chrome, ['--headless', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0',
    '--remote-allow-origins=*', `--user-data-dir=${join(directory, 'cdp-profile')}`, 'about:blank']);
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
    let sequence = 0;
    const pending = new Map();
    socket.onmessage = ({ data }) => {
      const message = JSON.parse(data);
      if (pending.has(message.id)) {
        const { resolve, reject, timer } = pending.get(message.id);
        pending.delete(message.id);
        clearTimeout(timer);
        if (message.error) reject(new Error(message.error.message)); else resolve(message.result);
      }
    };
    const send = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++sequence;
      const timer = setTimeout(() => { pending.delete(id); reject(new Error(`CDP timeout: ${method}`)); }, 10000);
      pending.set(id, { resolve, reject, timer });
      socket.send(JSON.stringify({ id, method, params }));
    });
    const evaluate = async (expression) => {
      const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      assert.ok(!response.exceptionDetails, JSON.stringify(response.exceptionDetails));
      return response.result.value;
    };
    const key = async (key, code, virtualKey) => {
      await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: virtualKey,
        ...(key === 'Enter' ? { text: '\r' } : {}) });
      await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: virtualKey });
    };
    await send('Page.enable');
    const results = [];
    for (const width of [360, 390, 1440]) {
      await send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: false });
      await send('Page.navigate', { url: pathToFileURL(html).href });
      // Bounded condition checks, not dependency polling.
      let ready = false;
      for (let attempt = 0; attempt < 100; attempt += 1) {
        if (await evaluate('document.body?.dataset.result === "pass"')) { ready = true; break; }
      }
      assert.ok(ready, 'fixture must finish before evidence capture');
      assert.equal(await evaluate('window.innerWidth'), width);
      assert.ok(await evaluate('document.documentElement.scrollWidth <= window.innerWidth'), 'no body overflow');
      await evaluate('document.activeElement?.blur()');
      await key('Tab', 'Tab', 9);
      assert.ok(await evaluate('document.activeElement.matches("[role=region]")'), 'Tab reaches table scroll region');
      assert.equal(await evaluate('getComputedStyle(document.activeElement).outlineStyle'), 'solid');
      if (width < 600) {
        assert.ok(await evaluate('document.activeElement.scrollWidth <= document.activeElement.clientWidth'), 'mobile cart rows fit without horizontal scrolling');
      }
      await key('Tab', 'Tab', 9);
      assert.ok(await evaluate('document.activeElement.matches("summary")'), 'Tab reaches optional item note disclosure');
      await key('Tab', 'Tab', 9);
      assert.ok(await evaluate('document.activeElement.matches("input")'), 'Tab reaches quantity');
      await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'a', code: 'KeyA', windowsVirtualKeyCode: 65, modifiers: 2 });
      await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'a', code: 'KeyA', windowsVirtualKeyCode: 65, modifiers: 2 });
      await send('Input.insertText', { text: '4' });
      await key('Tab', 'Tab', 9);
      assert.ok(await evaluate('document.activeElement.getAttribute("aria-label").startsWith("Tăng")'), 'Tab reaches increase quantity');
      await key('Tab', 'Tab', 9);
      assert.ok(await evaluate('document.activeElement.matches("button[aria-label]")'), 'Tab reaches remove');
      await key('Tab', 'Tab', 9);
      assert.ok(await evaluate('document.activeElement.matches("textarea")'), 'Tab reaches note');
      await send('Input.insertText', { text: 'Ghi chú bàn phím' });
      await key('Tab', 'Tab', 9);
      assert.equal(await evaluate('document.activeElement.textContent'), 'Cập nhật giỏ');
      await key('Enter', 'Enter', 13);
      assert.ok(await evaluate('document.querySelector("[role=status]")?.textContent.includes("Đã cập nhật")'), 'keyboard submits quantity');
      await key('Tab', 'Tab', 9);
      assert.ok(await evaluate('document.activeElement.matches("a")'), 'Tab skips disabled submit and reaches menu link');
      await evaluate('document.querySelector("[role=region]").scrollLeft = 0');
      const screenshot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
      await writeFile(join(evidenceDirectory, `cart-${width}.png`), Buffer.from(screenshot.data, 'base64'));
      results.push({ width, keyboard: 'pass', overflow: false, screenshot: `cart-${width}.png` });
    }
    await writeFile(join(evidenceDirectory, 'results.json'), `${JSON.stringify(results, null, 2)}\n`);
  } finally {
    socket?.close();
    child.kill();
  }
}
