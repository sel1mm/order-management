import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID, randomBytes } from 'node:crypto';
import { once } from 'node:events';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config/env.js';
import { register, login, createAdmin } from '../src/services/authService.js';
import User from '../src/models/userModel.js';
import Product from '../src/models/productModel.js';
import Order from '../src/models/orderModel.js';
import { connectTestDatabase, assertConnectedTestDatabase, deleteOwnedTestRecords, disconnectTestDatabase } from '../src/utils/testDatabase.js';

test('HTTP keyed201/replay200/conflict409, USER statistics authorization, CORS and response-loss retry', async () => {
  Object.assign(process.env, { JWT_SECRET: randomBytes(48).toString('hex'), JWT_ISSUER: 'advanced-http', JWT_AUDIENCE: 'advanced-web' });
  await connectTestDatabase(); const db = assertConnectedTestDatabase();
  const ids = { users: [], products: [], orders: [] }; let server;
  try {
    await Promise.all([Order.init(), User.init()]);
    const password = randomBytes(16).toString('hex'); const email = `advanced-${randomUUID()}@example.test`;
    const user = await register({ name: 'Advanced HTTP User', email, password }); ids.users.push(user.id);
    const adminEmail = `advanced-admin-${randomUUID()}@example.test`;
    const admin = await createAdmin({ name: 'Advanced HTTP Admin', email: adminEmail, password }); ids.users.push(admin.id);
    const token = (await login({ email, password })).token; const adminToken = (await login({ email: adminEmail, password })).token;
    const product = await Product.create({ name: 'Advanced HTTP Product', category: 'FOOD', price: 10000 }); ids.products.push(product._id);
    server = createApp(loadConfig()).listen(0, '127.0.0.1'); await once(server, 'listening');
    const base = `http://127.0.0.1:${server.address().port}/api`;
    const key = randomUUID(); const payload = { items: [{ productId: product.id, quantity: 1 }], expectedTotalAmount: 10000 };
    const post = (body = payload, header = key) => fetch(base + '/orders', { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'Idempotency-Key': header }, body: JSON.stringify(body) });
    const first = await post(); assert.equal(first.status, 201); const data = (await first.json()).data; ids.orders.push(data.id);
    assert.equal(data.idempotencyKey, undefined); assert.equal(data.requestFingerprint, undefined);
    const replay = await post(); assert.equal(replay.status, 200); assert.equal((await replay.json()).data.id, data.id);
    assert.equal((await post({ ...payload, note: 'changed' })).status, 409); assert.equal((await post(payload, 'bad')).status, 400);
    const stats = '/orders/my-orders/statistics';
    assert.equal((await fetch(base + stats)).status, 401);
    assert.equal((await fetch(base + stats, { headers: { Authorization: `Bearer ${adminToken}` } })).status, 403);
    /* PARKED BY VU: restore these active-feature assertions with the statistics route.
    const response = await fetch(base + stats, { headers: { Authorization: `Bearer ${token}` } }); assert.equal(response.status, 200); assert.equal((await response.json()).data.summary.totalOrders, 1);
    assert.equal((await fetch(base + stats + '?userId=' + admin.id, { headers: { Authorization: `Bearer ${token}` } })).status, 400);
    */
    // The parked URL falls through to the existing invalid-order-id validation.
    assert.equal((await fetch(base + stats, { headers: { Authorization: `Bearer ${token}` } })).status, 400);
    const preflight = await fetch(base + '/orders', { method: 'OPTIONS', headers: { Origin: loadConfig().clientOrigin, 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'Authorization,Content-Type,Idempotency-Key' } });
    assert.match(preflight.headers.get('access-control-allow-headers'), /Idempotency-Key/i);
    // Deliberately discard the successful body (unknown outcome to consumer), retry exact intent.
    const unknownKey = randomUUID(); const lost = await post(payload, unknownKey); assert.equal(lost.status, 201); await lost.body.cancel();
    const retry = await post(payload, unknownKey); assert.equal(retry.status, 200); const recovered = (await retry.json()).data; ids.orders.push(recovered.id);
    assert.equal(await Order.countDocuments({ userId: user.id, idempotencyKey: unknownKey }), 1);
  } finally {
    if (server) await new Promise((resolve) => server.close(resolve));
    for (const [name, model] of [['orders', Order], ['products', Product], ['users', User]]) if (ids[name].length) await deleteOwnedTestRecords(model, ids[name], db);
    await disconnectTestDatabase();
  }
});
