import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdir, writeFile } from 'node:fs/promises';
export async function browserResult(chrome, directory, html, { width = 390, label } = {}) {
  const browser = spawn(chrome, ['--headless', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0',
    '--remote-allow-origins=*', `--user-data-dir=${join(directory, `profile-${width}`)}`, 'about:blank']);
  let socket;
  try {
    const endpoint = await new Promise((resolve, reject) => {
      let output = '';
      const timer = setTimeout(() => reject(new Error('Chrome startup timeout')), 15000);
      browser.stderr.on('data', (chunk) => {
        output += chunk;
        const match = output.match(/DevTools listening on (ws:\/\/[^\s]+)/);
        if (match) { clearTimeout(timer); resolve(match[1]); }
      });
      browser.once('error', reject);
    });
    const origin = endpoint.replace(/^ws:/, 'http:').split('/devtools/')[0];
    const target = await (await fetch(`${origin}/json/new?about:blank`, { method: 'PUT' })).json();
    socket = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
    let sequence = 0;
    const pending = new Map();
    socket.onmessage = ({ data }) => {
      const message = JSON.parse(data);
      const item = pending.get(message.id);
      if (!item) return;
      clearTimeout(item.timer); pending.delete(message.id);
      if (message.error) item.reject(new Error(message.error.message)); else item.resolve(message.result);
    };
    const send = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++sequence;
      const timer = setTimeout(() => { pending.delete(id); reject(new Error(`CDP timeout ${method}`)); }, 100000);
      pending.set(id, { resolve, reject, timer }); socket.send(JSON.stringify({ id, method, params }));
    });
    await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width, height: 844, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: pathToFileURL(html).href });
    const response = await send('Runtime.evaluate', { expression: `new Promise((resolve,reject)=>{const start=Date.now();const timer=setInterval(()=>{if(document.body?.dataset.result){clearInterval(timer);resolve({result:document.body.dataset.result,error:document.body.dataset.testError,encoded:document.body.dataset.testResult});}else if(Date.now()-start>90000){clearInterval(timer);reject(new Error('Harness result timeout'));}},25);})`, returnByValue: true, awaitPromise: true });
    assert.ok(!response.exceptionDetails, JSON.stringify(response.exceptionDetails));
    if (label && process.env.AUTH_TEST_EVIDENCE_DIR) {
      await mkdir(process.env.AUTH_TEST_EVIDENCE_DIR, { recursive: true });
      const screenshot = await send('Page.captureScreenshot', { format: 'png' });
      await writeFile(join(process.env.AUTH_TEST_EVIDENCE_DIR, `${label}.png`), Buffer.from(screenshot.data, 'base64'));
    }
    await send('Runtime.evaluate', { expression: 'document.activeElement.blur()' });
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    const metrics = await send('Runtime.evaluate', { expression: '({width:innerWidth,overflow:document.documentElement.scrollWidth>innerWidth,focusVisible:getComputedStyle(document.activeElement).outlineStyle==="solid"})', returnByValue: true });
    return { ...response.result.value, ...metrics.result.value };
  } finally {
    socket?.close();
    if (browser.exitCode === null) {
      await new Promise((resolve) => { browser.once('exit', resolve); browser.kill(); });
    }
  }
}
