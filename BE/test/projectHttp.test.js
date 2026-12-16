import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { createOrder as createOrderService } from '../src/services/orderService.js';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config/env.js';
import { connectTestDatabase, assertConnectedTestDatabase, deleteOwnedTestRecords, disconnectTestDatabase } from '../src/utils/testDatabase.js';
import { createAdmin } from '../src/services/authService.js';
import User from '../src/models/userModel.js';
import Product from '../src/models/productModel.js';
import Order from '../src/models/orderModel.js';

test('Production mounts: Product and USER Orders HTTP/Mongo contracts, ownership and CAS', {
  skip: !process.env.MONGODB_TEST_URI,
}, async () => {
  process.env.JWT_SECRET = randomBytes(48).toString('base64');
  process.env.JWT_ISSUER = 'project-tests';
  process.env.JWT_AUDIENCE = 'project-web';
  const ids = { users: [], products: [], orders: [] };
  await connectTestDatabase();
  const database = assertConnectedTestDatabase();
  await Promise.all([User.init(), Product.init(), Order.init()]);
  const server = createApp(loadConfig()).listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}/api`;
  const password = randomBytes(16).toString('hex');
  async function request(path, { method = 'GET', body, token, expected = 200 } = {}) {
    const response = await fetch(`${base}${path}`, {
      method, headers: { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
    const text = await response.text();
    const result = text ? JSON.parse(text) : null;
    if (response.status < 300 && result?.data?.id) {
      const list = path.startsWith('/products') ? ids.products : path === '/orders' ? ids.orders : path === '/auth/register' ? ids.users : null;
      if (list && !list.includes(result.data.id)) list.push(result.data.id);
    }
    assert.equal(response.status, expected, `${method} ${path}: ${text}`);
    if (expected === 204) assert.equal(text, '');
    else {
      const isList = method === 'GET' && ['/products', '/orders/my-orders', '/admin/orders'].includes(path.split('?')[0]);
      assert.deepEqual(Object.keys(result), expected < 300 ? (isList ? ['success', 'data', 'pagination'] : ['success', 'data']) : ['success', 'message']);
      if (expected < 300 && isList) {
        assert.ok(Array.isArray(result.data));
        assert.deepEqual(Object.keys(result.pagination), ['page', 'limit', 'totalItems', 'totalPages']);
      }
    }
    return result?.data ?? result;
  }
  try {
    const adminEmail = `admin-${randomUUID()}@example.test`;
    const admin = await createAdmin({ name: 'Project Admin', email: adminEmail, password });
    ids.users.push(admin.id);
    const adminToken = (await request('/auth/login', { method: 'POST', body: { email: adminEmail, password } })).token;
    const userTokens = [];
    for (let i = 0; i < 2; i += 1) {
      const email = `project-${randomUUID()}@example.test`;
      await request('/auth/register', { method: 'POST', body: { name: 'Project User', email, password }, expected: 201 });
      userTokens.push((await request('/auth/login', { method: 'POST', body: { email, password } })).token);
    }
    const [token, other] = userTokens;
    for (const [path, bearer] of [['/products', undefined], ['/orders/my-orders', token], ['/admin/orders', adminToken]]) {
      for (const query of ['page=0', 'page=01', 'page=1.5', 'limit=51', 'limit=0', 'page=1&page=2', 'search=a&search=b', 'search[$ne]=x', 'unknown=1']) {
        await request(`${path}?${query}`, { token: bearer, expected: 400 });
      }
      await request(`${path}?page=999999&limit=1`, { token: bearer });
    }
    for (const query of ['isAvailable=1', 'isActive=False', 'minPrice=-1', 'minPrice=20&maxPrice=10']) {
      await request(`/products?${query}`, { expected: 400 });
    }
    await request('/products?isActive=false', { expected: 401 });
    await request('/products?isActive=false', { token, expected: 403 });
    for (const path of ['/orders/my-orders', '/admin/orders']) {
      for (const query of ['fromDate=2026-02-30', 'fromDate=2026-05-02&toDate=2026-05-01', 'status=pending']) {
        await request(`${path}?${query}`, { token: path.startsWith('/admin') ? adminToken : token, expected: 400 });
      }
    }
    const productBody = { name: 'Trà kiểm thử', category: 'DRINK', price: 30000 };
    await request('/products', { method: 'POST', body: productBody, expected: 401 });
    await request('/products', { method: 'POST', body: productBody, token, expected: 403 });
    await request('/products', { token: 'invalid', expected: 401 });
    await request('/products?includeInactive=true', { expected: 401 });
    await request('/products?includeInactive=true', { token, expected: 403 });
    await request('/products?unknown=1', { expected: 400 });
    await request('/products?category[$ne]=FOOD', { expected: 400 });
    for (const price of [0, -1, 1.5, '30000', true, 10000001]) {
      await request('/products', { method: 'POST', body: { ...productBody, price }, token: adminToken, expected: 400 });
    }
    const product = await request('/products', { method: 'POST', body: productBody, token: adminToken, expected: 201 });
    assert.equal(product._id, undefined);
    const input = { items: [{ productId: product.id, quantity: 2 }], note: 'Ít đá', expectedTotalAmount: 60000 };
    await request('/orders', { method: 'POST', body: input, token: adminToken, expected: 403 });
    for (const body of [
      { ...input, items: [] }, { ...input, items: [...input.items, ...input.items] },
      ...[0, -1, 1.5, '2', true].map((quantity) => ({ ...input, items: [{ productId: product.id, quantity }] })),
      ...['userId', 'status', 'unitPrice', 'totalAmount'].map((key) => ({ ...input, [key]: 1 })),
    ]) await request('/orders', { method: 'POST', body, token, expected: 400 });
    await request('/orders', { method: 'POST', body: { ...input, expectedTotalAmount: 1 }, token, expected: 409 });
    const order = await request('/orders', { method: 'POST', body: input, token, expected: 201 });
    assert.equal(order.version, 0);
    assert.equal(order.status, 'PENDING');
    assert.equal(order.totalAmount, 60000);
    assert.equal(order.items[0].subtotal, 60000);
    assert.equal(order.__v, undefined);
    assert.equal(order.customer, undefined);
    assert.ok((await request('/orders/my-orders', { token })).some((item) => item.id === order.id));
    assert.ok(!(await request('/orders/my-orders', { token: other })).some((item) => item.id === order.id));
    await request(`/orders/my-orders/${order.id}`, { token: other, expected: 404 });
    await request(`/products/${product.id}`, { method: 'PATCH', body: { price: 35000, isAvailable: false }, token: adminToken });
    const edit = { ...input, version: 0 };
    await request(`/orders/my-orders/${order.id}`, { method: 'PATCH', body: edit, token: other, expected: 404 });
    await request(`/orders/my-orders/${order.id}/cancel`, { method: 'PATCH', body: { version: 0 }, token: other, expected: 404 });
    await request(`/orders/my-orders/${order.id}`, { method: 'PATCH', body: edit, token, expected: 409 });
    assert.equal((await request(`/orders/my-orders/${order.id}`, { token })).items[0].unitPrice, 30000);
    await request(`/products/${product.id}`, { method: 'PATCH', body: { isAvailable: true }, token: adminToken });
    await request(`/orders/my-orders/${order.id}`, { method: 'PATCH', body: edit, token, expected: 409 });
    const next = { ...edit, expectedTotalAmount: 70000, note: 'Mới' };
    const responses = await Promise.all([1, 2].map(async () => {
      const response = await fetch(`${base}/orders/my-orders/${order.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(next) });
      return response.status;
    }));
    assert.deepEqual(responses.sort(), [200, 409]);
    const updated = await request(`/orders/my-orders/${order.id}`, { token });
    assert.equal(updated.version, 1);
    assert.equal(updated.items[0].unitPrice, 35000);
    assert.equal(updated.createdAt, order.createdAt);
    for (const version of [undefined, '1', -1, 1.5, null]) {
      await request(`/orders/my-orders/${order.id}/cancel`, { method: 'PATCH', body: { version }, token, expected: 400 });
    }
    const cancelled = await request(`/orders/my-orders/${order.id}/cancel`, { method: 'PATCH', body: { version: 1 }, token });
    assert.equal(cancelled.version, 2);
    assert.equal(cancelled.status, 'CANCELLED');
    await request(`/orders/my-orders/${order.id}/cancel`, { method: 'PATCH', body: { version: 1 }, token, expected: 409 });
    await request(`/products/${product.id}`, { method: 'DELETE', token: adminToken, expected: 204 });
    await request(`/products/${product.id}`, { method: 'DELETE', token: adminToken, expected: 204 });
    await request(`/products/${product.id}`, { expected: 404 });
    await request(`/products/${product.id}`, { token: adminToken });
    await request(`/products/${product.id}`, { method: 'PATCH', body: { price: 1 }, token: adminToken, expected: 409 });
    await request(`/orders/my-orders/${order.id}`, { method: 'PATCH', body: next, token, expected: 409 });
    assert.equal((await request(`/orders/my-orders/${order.id}`, { token })).items[0].unitPrice, 35000);
    await request('/orders', { method: 'POST', body: input, token, expected: 409 });
    assert.ok(await Order.exists({ _id: order.id }));
    await request('/admin/orders', { expected: 401 });
    await request('/admin/orders', { token, expected: 403 });
    await request('/admin/orders?status=UNKNOWN', { token: adminToken, expected: 400 });
    await request('/admin/orders?status[$ne]=PENDING', { token: adminToken, expected: 400 });
    const adminOrder = await request(`/admin/orders/${order.id}`, { token: adminToken });
    assert.deepEqual(Object.keys(adminOrder.customer).sort(), ['email', 'id', 'name']);
    assert.equal(adminOrder.items[0].unitPrice, 35000);
    assert.ok((await request('/admin/orders?status=CANCELLED', { token: adminToken })).some((entry) => entry.id === order.id));
    for (const status of ['PENDING', 'CANCELLED', null, true]) {
      await request(`/admin/orders/${order.id}/status`, { method: 'PATCH', token: adminToken, body: { status, version: 2 }, expected: 400 });
    }
    await request(`/admin/orders/${order.id}/status`, { method: 'PATCH', token: adminToken, body: { status: 'CONFIRMED', version: 2 }, expected: 409 });
    const raceProduct = await request('/products', { method: 'POST', body: productBody, token: adminToken, expected: 201 });
    const raceInput = { items: [{ productId: raceProduct.id, quantity: 1 }], expectedTotalAmount: 30000 };
    // Controlled real Mongo batch-read boundary: pause only after DB returned Products.
    const originalFind = Product.find;
    const owner = await User.findOne({ email: { $regex: '^project-' }, _id: { $in: ids.users } });
    for (const change of [{ price: 31000 }, { isAvailable: false }]) {
      await Product.updateOne({ _id: raceProduct.id }, { $set: { price: 30000, isAvailable: true } });
      let signalRead;
      let release;
      const didRead = new Promise((resolve) => { signalRead = resolve; });
      const proceed = new Promise((resolve) => { release = resolve; });
      Product.find = async (...args) => {
        const data = await originalFind.apply(Product, args);
        signalRead(); await proceed; return data;
      };
      try {
        const pending = createOrderService({ id: String(owner._id), role: 'USER' }, raceInput);
        await didRead;
        await Product.updateOne({ _id: raceProduct.id }, { $set: change });
        release();
        const saved = await pending; ids.orders.push(String(saved._id));
        assert.equal(saved.items[0].unitPrice, 30000);
      } finally { release(); Product.find = originalFind; }
      await request('/orders', { method: 'POST', body: raceInput, token, expected: 409 });
    }
    await Product.updateOne({ _id: raceProduct.id }, { $set: { price: 30000, isAvailable: true } });
    for (const contender of ['edit', 'cancel', 'admin']) {
      const pending = await request('/orders', { method: 'POST', body: raceInput, token, expected: 201 });
      const tasks = [
        { path: `/admin/orders/${pending.id}/status`, bearer: adminToken, body: { status: 'CONFIRMED', version: 0 } },
        contender === 'edit' ? { path: `/orders/my-orders/${pending.id}`, bearer: token, body: { ...raceInput, note: 'Race', version: 0 } }
          : contender === 'cancel' ? { path: `/orders/my-orders/${pending.id}/cancel`, bearer: token, body: { version: 0 } }
            : { path: `/admin/orders/${pending.id}/status`, bearer: adminToken, body: { status: 'REJECTED', version: 0 } },
      ];
      const outcomes = await Promise.all(tasks.map(async ({ path, bearer, body }) => {
        const response = await fetch(`${base}${path}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${bearer}` }, body: JSON.stringify(body) });
        return response.status;
      }));
      assert.deepEqual(outcomes.sort(), [200, 409], contender);
      assert.equal((await request(`/admin/orders/${pending.id}`, { token: adminToken })).version, 1);
    }
    const rejected = await request('/orders', { method: 'POST', body: raceInput, token, expected: 201 });
    await request(`/admin/orders/${rejected.id}/status`, { method: 'PATCH', token: adminToken, body: { status: 'REJECTED', version: 0 } });
    await request(`/orders/my-orders/${rejected.id}`, { method: 'PATCH', token, body: { ...raceInput, note: '', version: 1 }, expected: 409 });
  } finally {
    await new Promise((resolve) => server.close(resolve));
    for (const [Model, list] of [[Order, ids.orders], [Product, ids.products], [User, ids.users]]) {
      if (list.length) await deleteOwnedTestRecords(Model, list, database);
    }
    await disconnectTestDatabase();
  }
});
