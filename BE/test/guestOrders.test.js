import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config/env.js';
import { getAdminOrder, getAdminOrders, updateOrderStatus, getMyOrder, getMyOrderStatistics } from '../src/services/orderService.js';
import Product from '../src/models/productModel.js';
import Order from '../src/models/orderModel.js';
import { connectTestDatabase, assertConnectedTestDatabase, deleteOwnedTestRecords, disconnectTestDatabase } from '../src/utils/testDatabase.js';

// No demo writes: connection and every deletion are guarded by explicit identity/IDs.
test('Guest HTTP: notes, capability privacy, concurrent replay, unique codes and input isolation', async () => {
  await connectTestDatabase();
  const db = assertConnectedTestDatabase();
  const ids = []; let product; let server;
  try {
    await Order.init();
    product = await Product.create({ name: 'Guest Acceptance Product', category: 'FOOD', price: 12000 });
    server = createApp(loadConfig()).listen(0, '127.0.0.1'); await once(server, 'listening');
    const base = `http://127.0.0.1:${server.address().port}/api/orders`;
    const token = randomBytes(32).toString('hex'); const key = randomUUID();
    const payload = { items: [{ productId: product.id, quantity: 2, note: '  Không hành  ' }], expectedTotalAmount: 24000 };
    const post = (body = payload, attemptKey = key, capability = token) => fetch(`${base}/guest`, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Idempotency-Key': attemptKey, 'Guest-Order-Token': capability }, body: JSON.stringify(body),
    });
    const results = await Promise.all(Array.from({ length: 8 }, () => post()));
    const orders = await Promise.all(results.map((response) => response.json()));
    for (const result of orders) if (result.data?.id && !ids.includes(result.data.id)) ids.push(result.data.id);
    assert.equal(results.filter((response) => response.status === 201).length, 1);
    assert.equal(results.filter((response) => response.status === 200).length, 7);
    assert.equal(ids.length, 1);
    const order = orders[0].data;
    assert.match(order.orderCode, /^DH-[A-F\d]{12}$/);
    assert.equal(order.userId, null); assert.equal(order.customerType, 'GUEST');
    assert.equal(order.items[0].note, 'Không hành');
    assert.equal(order.guestTokenHash, undefined); assert.equal(order.guestIdempotencyKey, undefined);
    assert.equal(order.requestFingerprint, undefined);
    assert.ok(orders.every((result) => result.data.orderCode === order.orderCode));
    assert.equal((await post({ ...payload, items: [{ ...payload.items[0], note: 'Ít hành' }] })).status, 409);
    assert.equal((await post({ ...payload, userId: 'a'.repeat(24) }, randomUUID())).status, 400);
    assert.equal((await post({ ...payload, items: [{ ...payload.items[0], note: 'x'.repeat(201) }] }, randomUUID())).status, 400);
    assert.equal((await fetch(`${base}/guest/${order.id}`, { headers: { 'Guest-Order-Token': token } })).status, 200);
    for (const wrong of ['', order.orderCode, randomBytes(32).toString('hex')]) {
      assert.equal((await fetch(`${base}/guest/${order.id}`, { headers: { 'Guest-Order-Token': wrong } })).status, 404);
    }
    assert.equal((await fetch(`${base}/my-orders`)).status, 401);
    const admin = { id: 'b'.repeat(24), role: 'ADMIN' };
    const user = { id: 'c'.repeat(24), role: 'USER' };
    assert.equal((await getAdminOrder(admin, order.id)).customer, null);
    assert.ok((await getAdminOrders(admin, { search: order.orderCode })).data.some((row) => row.id === order.id));
    await assert.rejects(() => getMyOrder(user, order.id), (error) => error.status === 404 || error.statusCode === 404);
    const stats = await getMyOrderStatistics(user);
    assert.equal(stats.summary.totalOrders, 0);
    const confirmed = await updateOrderStatus(admin, order.id, { status: 'CONFIRMED', version: 0 });
    assert.equal(confirmed.status, 'CONFIRMED');
    assert.equal(confirmed.items[0].note, 'Không hành');
    assert.equal((await (await fetch(`${base}/guest/${order.id}`, { headers: { 'Guest-Order-Token': token } })).json()).data.status, 'CONFIRMED');
    assert.equal((await post()).status, 200);
    const distinct = await Promise.all(Array.from({ length: 12 }, () => post(payload, randomUUID())));
    const codes = [];
    for (const response of distinct) {
      const result = await response.json(); if (result.data?.id) ids.push(result.data.id);
      assert.equal(response.status, 201); codes.push(result.data.orderCode);
    }
    assert.equal(new Set(codes).size, 12);
    assert.equal(await Order.countDocuments({ _id: { $in: ids }, userId: { $exists: true } }), 0);
  } finally {
    if (server) await new Promise((resolve) => server.close(resolve));
    if (ids.length) await deleteOwnedTestRecords(Order, ids, db);
    if (product) await deleteOwnedTestRecords(Product, [product._id], db);
    await disconnectTestDatabase();
  }
});
