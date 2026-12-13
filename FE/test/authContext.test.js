import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { randomUUID } from 'node:crypto';
import { build } from 'vite';

async function browserResult(chrome, directory, html) {
  const browser = spawn(chrome, ['--headless', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0',
    '--remote-allow-origins=*', `--user-data-dir=${join(directory, 'profile')}`, 'about:blank']);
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
      const timer = setTimeout(() => { pending.delete(id); reject(new Error(`CDP timeout ${method}`)); }, 20000);
      pending.set(id, { resolve, reject, timer }); socket.send(JSON.stringify({ id, method, params }));
    });
    await send('Page.enable');
    await send('Page.navigate', { url: pathToFileURL(html).href });
    const response = await send('Runtime.evaluate', { expression: `new Promise((resolve,reject)=>{const start=Date.now();const timer=setInterval(()=>{if(document.body?.dataset.result){clearInterval(timer);resolve({result:document.body.dataset.result,error:document.body.dataset.testError,encoded:document.body.dataset.testResult});}else if(Date.now()-start>15000){clearInterval(timer);reject(new Error('Harness result timeout'));}},25);})`, returnByValue: true, awaitPromise: true });
    assert.ok(!response.exceptionDetails, JSON.stringify(response.exceptionDetails));
    return response.result.value;
  } finally { socket?.close(); browser.kill(); }
}

test('AuthContext real HTTP/Mongo: authApi, bootstrap retry, network and old/current401 lifecycle', { skip: !process.env.MONGODB_TEST_URI }, async () => {
  const chrome = process.env.CART_TEST_CHROME;
  assert.ok(chrome, 'Set CART_TEST_CHROME');
  const directory = await mkdtemp(join(tmpdir(), 'auth-context-'));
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
      esbuild: { jsx: 'automatic' }, build: { write: false, lib: { entry: fileURLToPath(new URL('./fixtures/authContextHarness.jsx', import.meta.url)), formats: ['iife'], name: 'AuthContextFixture' } } });
    const bundle = Array.isArray(result) ? result[0] : result;
    const html = join(directory, 'index.html');
    await writeFile(html, `<html><head><meta charset="UTF-8"></head><body><div id="root"></div><script>${bundle.output.find((entry) => entry.type === 'chunk').code}</script></body></html>`);
    const state = await browserResult(chrome, directory, html);
    assert.equal(state.result, 'pass', state.error);
    const encoded = state.encoded;
    assert.ok(encoded, 'Missing browser result');
    const checks = JSON.parse(Buffer.from(encoded, 'base64').toString('utf8'));
    assert.equal(Object.keys(checks).length, 11);
    for (const [name, passed] of Object.entries(checks)) assert.equal(passed, true, name);
  } finally {
    if (base) {
      const cleanup = await (await fetch(`${base}/test/finish`, { method: 'POST' })).json();
      assert.equal(cleanup.remaining, 0, 'Test-owned users must be cleaned');
    }
    child.kill();
    await rm(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
});
