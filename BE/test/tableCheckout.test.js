import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import { once } from 'node:events';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config/env.js';
import Table from '../src/models/tableModel.js';
import TableSession from '../src/models/tableSessionModel.js';
import Order from '../src/models/orderModel.js';
import Product from '../src/models/productModel.js';
import { createTable, regenerateTableQr, getPublicTable, closeTableSession, changeTableStatus } from '../src/services/tableService.js';
import { createGuestOrder, createOrder, getGuestOrder } from '../src/services/orderService.js';
import { connectTestDatabase, assertConnectedTestDatabase, disconnectTestDatabase } from '../src/utils/testDatabase.js';

test('Table checkout: Guest/USER separate orders, replay after closure, isolation and concurrent first checkout', async () => {
  await connectTestDatabase(); assertConnectedTestDatabase();
  const admin = { role: 'ADMIN', id: String(new mongoose.Types.ObjectId()) };
  const user = { role: 'USER', id: String(new mongoose.Types.ObjectId()) };
  let table; let product; let server;
  try {
    await Promise.all([Table.init(), TableSession.init(), Order.init()]);
    table = await createTable(admin, { code: `TEST-${randomUUID().slice(0, 16)}`, name: 'Checkout test' });
    product = await Product.create({ name: 'Table test product', category: 'FOOD', price: 10000 });
    const token = (await regenerateTableQr(admin, table.id, 'http://localhost:5173')).url.split('/').at(-1);
    server = createApp(loadConfig()).listen(0, '127.0.0.1'); await once(server, 'listening');
    const base = `http://127.0.0.1:${server.address().port}/api`;
    assert.equal((await fetch(base + '/tables')).status, 401);
    const publicResponse = await fetch(base + '/tables/qr/' + token);
    assert.equal(publicResponse.status, 200);
    const publicBody = (await publicResponse.json()).data;
    assert.equal(publicBody.orders, undefined); assert.equal(publicBody.id, undefined);
    const context = await getPublicTable(token);
    const body = { items: [{ productId: product.id, quantity: 1, note: 'No ice' }], expectedTotalAmount: 10000, tableContext: { token, visitKey: context.visitKey } };
    const guestToken = randomBytes(32).toString('hex'); const key = randomUUID();
    const response = await fetch(base + '/orders/guest', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key, 'Guest-Order-Token': guestToken }, body: JSON.stringify(body) });
    assert.equal(response.status, 201);
    const guest = await Order.findById((await response.json()).data.id);
    const registered = await createOrder(user, body, randomUUID());
    assert.notEqual(guest.id, registered.id);
    assert.equal(String(guest.tableSessionId), String(registered.tableSessionId));
    assert.equal(guest.userId, undefined);
    await assert.rejects(getGuestOrder(registered.id, guestToken), { status: 404 });
    await assert.rejects(createGuestOrder({ ...body, tableId: table.id }, randomUUID(), guestToken), { status: 400 });
    await assert.rejects(closeTableSession(admin, table.id), { code: 'TABLE_PENDING_ORDERS' });
    await Order.updateMany({ _id: { $in: [guest._id, registered._id] } }, { $set: { status: 'CONFIRMED' } });
    await closeTableSession(admin, table.id);
    assert.equal((await createGuestOrder(body, key, guestToken)).id, guest.id);
    await assert.rejects(createGuestOrder(body, randomUUID(), guestToken), { code: 'TABLE_UNAVAILABLE' });
    await changeTableStatus(admin, table.id, { status: 'AVAILABLE' });
    await assert.rejects(createGuestOrder(body, randomUUID(), guestToken), { code: 'TABLE_UNAVAILABLE' });
    const next = await getPublicTable(token);
    const newBody = { ...body, tableContext: { token, visitKey: next.visitKey } };
    const results = await Promise.allSettled(Array.from({ length: 5 }, () => createGuestOrder(newBody, randomUUID(), randomBytes(32).toString('hex'))));
    assert.ok(results.some((result) => result.status === 'fulfilled'));
    for (const result of results.filter((entry) => entry.status === 'rejected')) assert.equal(result.reason.code, 'TABLE_BUSY');
    assert.equal(await TableSession.countDocuments({ tableId: table._id, status: 'ACTIVE' }), 1);
    const sessions = await TableSession.find({ tableId: table._id });
    assert.equal(sessions.length, 2);
    await regenerateTableQr(admin, table.id, 'http://localhost:5173');
    await assert.rejects(createGuestOrder(body, key, guestToken), { status: 404 });
  } finally {
    if (server) await new Promise((resolve) => server.close(resolve));
    assertConnectedTestDatabase();
    if (table) { await Order.deleteMany({ tableId: table._id }); const sessions = await TableSession.find({ tableId: table._id }).select('_id'); await TableSession.deleteMany({ _id: { $in: sessions.map((session) => session._id) } }); await Table.deleteOne({ _id: table._id }); }
    if (product) await Product.deleteOne({ _id: product._id });
    await disconnectTestDatabase();
  }
});
