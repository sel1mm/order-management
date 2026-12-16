import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { browserResult } from './authBrowser.js';
import { createApp } from '../../BE/src/app.js';
import { connectTestDatabase, assertConnectedTestDatabase, deleteOwnedTestRecords, disconnectTestDatabase } from '../../BE/src/utils/testDatabase.js';
import { createAdmin } from '../../BE/src/services/authService.js';
import User from '../../BE/src/models/userModel.js';
import Product from '../../BE/src/models/productModel.js';
import Order from '../../BE/src/models/orderModel.js';

test('Full App browser E2E with production routes/API/Mongo: register, Product CRUD, Cart, edit, cancel, confirm, reject, role and history', { skip: !process.env.MONGODB_TEST_URI }, async () => {
  process.env.JWT_SECRET = randomBytes(48).toString('base64');
  process.env.JWT_ISSUER = 'app-e2e'; process.env.JWT_AUDIENCE = 'app-e2e-web';
  await connectTestDatabase();
  const database = assertConnectedTestDatabase();
  const owned = { users: [], products: [], orders: [] };
  const directory = await mkdtemp(join(tmpdir(), 'project-e2e-'));
  const app = createApp({ clientOrigin: 'null' });
  // Observe only successful test-created IDs, without changing production handlers.
  const tracker = (req, res, next) => {
    const json = res.json.bind(res);
    res.json = (body) => {
      const id = body?.success && body.data?.id;
      if (id && req.method === 'POST') {
        const list = req.originalUrl === '/api/auth/register' ? owned.users : req.originalUrl === '/api/products' ? owned.products : ['/api/orders', '/api/orders/guest'].includes(req.originalUrl) ? owned.orders : null;
        if (list && !list.includes(id)) list.push(id);
      }
      return json(body);
    };
    next();
  };
  // Wrap production app so tracking precedes its routers.
  const { default: express } = await import('../../BE/node_modules/express/index.js');
  const wrapper = express();
  let fault = '';
  let orderPosts = 0;
  wrapper.post('/test/fault/:type', async (req, res) => {
    if (req.params.type === 'price') {
      assertConnectedTestDatabase();
      await Product.updateOne({ _id: owned.products.at(-1) }, { $set: { price: 35000 } });
    } else fault = req.params.type;
    res.set('Access-Control-Allow-Origin', 'null').json({ success: true, orderPosts });
  });
  wrapper.get('/test/order-posts', (req, res) => res.set('Access-Control-Allow-Origin', 'null').json({ orderPosts }));
  wrapper.use((req, res, next) => {
    res.set('Access-Control-Allow-Origin', 'null');
    if (req.method === 'POST' && ['/api/orders', '/api/orders/guest'].includes(req.path)) orderPosts += 1;
    if (fault === 'price-race' && req.path === '/api/orders/guest' && req.method === 'POST') {
      fault = '';
      Product.updateOne({ _id: owned.products.at(-1) }, { $set: { price: 40000 } }).then(() => next(), next);
      return;
    }
    if (fault === 'price-network' && req.path.startsWith('/api/products/') && req.method === 'GET') {
      fault = ''; return res.status(503).json({ success: false, message: 'Dịch vụ tạm thời không khả dụng.' });
    }
    if (fault === 'products' && req.path === '/api/products' && req.method === 'GET') {
      fault = ''; return res.status(503).json({ success: false, message: 'Dịch vụ tạm thời không khả dụng.' });
    }
    if (fault === 'create' && req.path === '/api/orders' && req.method === 'POST') {
      fault = ''; res.writeHead(200, { 'Content-Type': 'application/json', 'Content-Length': '1000' });
      res.write('{'); setTimeout(() => res.destroy(), 50); return;
    }
    if (fault === 'conflict' && req.path.startsWith('/api/orders/my-orders/') && req.method === 'PATCH') {
      fault = ''; return res.status(409).json({ success: false, message: 'Đơn đã thay đổi. Vui lòng tải lại.' });
    }
    next();
  });
  wrapper.use(tracker); wrapper.use(app);
  const server = wrapper.listen(0, '127.0.0.1'); await once(server, 'listening');
  try {
    const base = `http://127.0.0.1:${server.address().port}/api`;
    const password = randomBytes(16).toString('hex');
    const adminEmail = `e2e-admin-${randomUUID()}@example.test`;
    const admin = await createAdmin({ name: 'E2E Admin', email: adminEmail, password }); owned.users.push(admin.id);
    for (const width of [360, 390, 1440]) {
      const settings = { base, password, adminEmail, userEmail: `e2e-${randomUUID()}@example.test`, label: `Món E2E ${width}` };
      const output = await build({ root: fileURLToPath(new URL('../', import.meta.url)), configFile: false, logLevel: 'silent',
        define: { 'process.env.NODE_ENV': JSON.stringify('production'), 'import.meta.env.VITE_API_BASE_URL': JSON.stringify(base) },
        plugins: [{ name: 'e2e-settings', resolveId(id) { if (id === 'e2e-settings') return '\0e2e-settings'; }, load(id) { if (id === '\0e2e-settings') return `export default ${JSON.stringify(settings)};`; } }],
        esbuild: { jsx: 'automatic' }, build: { write: false, lib: { entry: fileURLToPath(new URL('./fixtures/projectE2eHarness.jsx', import.meta.url)), formats: ['iife'], name: 'ProjectE2e' } } });
      const bundle = Array.isArray(output) ? output[0] : output;
      const css = bundle.output.filter((entry) => entry.type === 'asset' && entry.fileName.endsWith('.css')).map((entry) => entry.source).join('\n');
      const html = join(directory, `app-${width}.html`);
      await writeFile(html, `<html lang="vi"><head><meta charset="UTF-8"><style>${css}</style></head><body><div id="root"></div><script>${bundle.output.find((entry) => entry.type === 'chunk').code}</script></body></html>`);
      const state = await browserResult(process.env.CART_TEST_CHROME, directory, html, { width, label: `project-e2e-${width}` });
      assert.equal(state.result, 'pass', state.error);
      assert.equal(state.overflow, false);
      assert.equal(state.focusVisible, true);
      const checks = JSON.parse(Buffer.from(state.encoded, 'base64').toString('utf8'));
      assert.ok(Object.keys(checks).length >= 12);
      for (const [name, value] of Object.entries(checks)) assert.equal(value, true, name);
    }
    assert.equal(owned.orders.length, 12);
    assert.equal(await Order.countDocuments({ _id: { $in: owned.orders }, status: 'CONFIRMED' }), 6);
    assert.equal(await Order.countDocuments({ _id: { $in: owned.orders }, status: 'CANCELLED' }), 3);
    assert.equal(await Order.countDocuments({ _id: { $in: owned.orders }, status: 'REJECTED' }), 3);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    for (const [Model, ids] of [[Order, owned.orders], [Product, owned.products], [User, owned.users]]) {
      if (ids.length) await deleteOwnedTestRecords(Model, ids, database);
    }
    await disconnectTestDatabase();
    await rm(directory, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
});
