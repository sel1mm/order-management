import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { browserResult } from './authBrowser.js';

test('Extension browser regression: canonical detail cart ID, order page correction, product debounce and pending search', async () => {
  assert.ok(process.env.CART_TEST_CHROME, 'Set CART_TEST_CHROME');
  const directory = await mkdtemp(join(tmpdir(), 'extensions-'));
  try {
    const result = await build({ root: fileURLToPath(new URL('../', import.meta.url)), configFile: false, logLevel: 'silent',
      define: { 'process.env.NODE_ENV': JSON.stringify('production') },
      plugins: [{ name: 'extension-fixtures', enforce: 'pre', resolveId(source, importer) {
        if (source.endsWith('/productApi.js') && importer?.endsWith('/useProductList.js')) return '\0extension-list';
        if (!importer?.endsWith('/ProductDetailPage.jsx')) return;
        if (source.endsWith('/productApi.js')) return '\0extension-product';
        if (source.endsWith('/AuthContext.jsx')) return '\0extension-auth';
        if (source.endsWith('/CartContext.jsx')) return '\0extension-cart';
      }, load(id) {
        if (id === '\0extension-list') return `export async function listProductsPage(params){return {data:[{id:'p'+params.page}],pagination:{page:params.page,totalItems:11,totalPages:2,limit:10}}}`;
        if (id === '\0extension-product') return `export async function getProduct(){return {id:'abcdefabcdefabcdefabcdef',name:'Canonical detail',category:'FOOD',price:10000,isActive:true,isAvailable:true,imageUrl:''}}`;
        if (id === '\0extension-auth') return `export function useAuth(){return {user:{role:'USER'}}}`;
        if (id === '\0extension-cart') return `export function useCart(){return {items:[{productId:'abcdefabcdefabcdefabcdef',quantity:3}],addItem(){}}}`;
      } }], esbuild: { jsx: 'automatic' }, build: { write: false, lib: { entry: fileURLToPath(new URL('./fixtures/extensionsHarness.jsx', import.meta.url)), formats: ['iife'], name: 'Extensions' } } });
    const bundle = Array.isArray(result) ? result[0] : result;
    const html = join(directory, 'index.html');
    await writeFile(html, `<html><body><div id="root"></div><script>${bundle.output.find(item => item.type === 'chunk').code}</script></body></html>`);
    const state = await browserResult(process.env.CART_TEST_CHROME, directory, html);
    assert.equal(state.result, 'pass', state.error);
    const checks = JSON.parse(Buffer.from(state.encoded, 'base64').toString());
    for (const [name, value] of Object.entries(checks)) assert.equal(value, true, name);
  } finally { await rm(directory, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); }
});
