import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import Order from '../src/models/orderModel.js';
import Product from '../src/models/productModel.js';
import { createOrder, getMyOrderStatistics, updateOrderStatus, cancelMyOrder } from '../src/services/orderService.js';
import { validateOrderInput } from '../src/validators/orderValidator.js';
import { validateStatisticsQuery } from '../src/validators/orderStatisticsValidator.js';
import { orderFingerprint, validateIdempotencyKey } from '../src/utils/orderIdempotency.js';
import { connectTestDatabase, assertConnectedTestDatabase, deleteOwnedTestRecords, disconnectTestDatabase } from '../src/utils/testDatabase.js';

test('Canonical checkout fingerprint, UUID validation and Vietnam date boundaries', () => {
  const a = 'abcdefabcdefabcdefabcdef'; const b = '111111111111111111111111';
  const payload = { items: [{ productId: a, quantity: 2 }, { productId: b, quantity: 1 }], note: ' hi ', expectedTotalAmount: 90 };
  assert.equal(orderFingerprint(validateOrderInput(payload)), orderFingerprint(validateOrderInput({ ...payload, items: [...payload.items].reverse().map((item) => ({ ...item, productId: item.productId.toUpperCase() })) })));
  assert.notEqual(orderFingerprint(validateOrderInput(payload)), orderFingerprint(validateOrderInput({ ...payload, note: 'different' })));
  assert.equal(validateIdempotencyKey(undefined), undefined);
  assert.equal(validateIdempotencyKey(randomUUID()).length, 36);
  for (const key of ['', '123', [], 'a'.repeat(500)]) assert.throws(() => validateIdempotencyKey(key));
  const range = validateStatisticsQuery({ period: 'custom', fromDate: '2026-12-31', toDate: '2027-01-01' });
  assert.equal(range.start.toISOString(), '2026-12-30T17:00:00.000Z');
  assert.equal(range.end.toISOString(), '2027-01-01T17:00:00.000Z');
  const monthly = validateStatisticsQuery({ period: '12m' }, new Date('2027-01-01T00:00:00Z'));
  assert.equal(monthly.start.toISOString(), '2026-01-31T17:00:00.000Z');
  assert.equal(monthly.end.toISOString(), '2027-01-01T17:00:00.000Z');
  const leap = validateStatisticsQuery({ period: 'custom', fromDate: '2024-02-29', toDate: '2024-02-29' });
  assert.equal(leap.end.getTime() - leap.start.getTime(), 86400000);
  for (const query of [{ userId: a }, { period: 'custom', fromDate: '2026-02-30', toDate: '2026-03-01' }, { period: '7d', fromDate: '2026-01-01' }, { period: ['7d'] }, { period: 'custom', fromDate: '2025-01-01', toDate: '2026-12-01' }]) assert.throws(() => validateStatisticsQuery(query));
});

test('Real Mongo unique idempotency concurrency, replay, legacy and ownership-first analytics', async () => {
  await connectTestDatabase();
  const db = assertConnectedTestDatabase();
  const owner = new mongoose.Types.ObjectId(); const other = new mongoose.Types.ObjectId();
  const ids = []; const products = [];
  try {
    await Order.init();
    const indexes = await Order.collection.indexes();
    const index = indexes.find((row) => row.name === 'user_idempotency_unique');
    assert.equal(index.unique, true); assert.deepEqual(index.key, { userId: 1, idempotencyKey: 1 });
    assert.deepEqual(index.partialFilterExpression, { idempotencyKey: { $type: 'string' } });
    const product = await Product.create({ name: 'Advanced test drink', category: 'DRINK', price: 30000 }); products.push(product._id);
    const actor = { id: String(owner), role: 'USER' }; const second = { id: String(other), role: 'USER' };
    const body = { items: [{ productId: String(product._id), quantity: 2 }], note: ' hi ', expectedTotalAmount: 60000 };
    const key = randomUUID();
    const results = await Promise.all(Array.from({ length: 8 }, () => createOrder(actor, body, key)));
    ids.push(results[0]._id);
    assert.equal(new Set(results.map((row) => String(row._id))).size, 1);
    assert.equal(await Order.countDocuments({ userId: owner, idempotencyKey: key }), 1);
    assert.equal(results.filter((row) => !row.$locals.replayed).length, 1);
    assert.equal(results[0].toJSON().idempotencyKey, undefined); assert.equal(results[0].toJSON().requestFingerprint, undefined);
    await assert.rejects(() => createOrder(actor, { ...body, note: 'different' }, key), { status: 409 });
    const independent = await createOrder(second, body, key); ids.push(independent._id);
    await Product.updateOne({ _id: product._id }, { $set: { price: 99999, isAvailable: false } });
    const replay = await createOrder(actor, body, key); assert.equal(String(replay._id), String(results[0]._id));
    await updateOrderStatus({ id: String(other), role: 'ADMIN' }, String(replay._id), { status: 'CONFIRMED', version: 0 });
    assert.equal((await createOrder(actor, body, key)).status, 'CONFIRMED');
    const snapshot = { userId: owner, items: [{ productId: product._id, productName: 'Old snapshot name', unitPrice: 10000, quantity: 3, subtotal: 30000 }], totalAmount: 30000 };
    for (const status of ['PENDING', 'CANCELLED', 'REJECTED', 'CONFIRMED']) {
      const row = await Order.create({ ...snapshot, status }); ids.push(row._id);
    }
    const legacy = await Order.create(snapshot); ids.push(legacy._id);
    assert.equal((await cancelMyOrder(actor, String(legacy._id), { version: 0 })).status, 'CANCELLED');
    const stats = await getMyOrderStatistics(actor, { period: '7d' });
    assert.equal(stats.summary.totalOrders, 6); assert.equal(stats.summary.confirmedOrders, 2);
    assert.equal(stats.summary.confirmedTotalAmount, 90000); assert.equal(stats.summary.averageConfirmedOrderAmount, 45000);
    assert.equal(stats.summary.confirmedItemQuantity, 5); assert.equal(stats.topProducts[0].quantity, 5);
    assert.equal(stats.series.reduce((sum, row) => sum + row.confirmedTotalAmount, 0), 90000);
    assert.equal((await getMyOrderStatistics({ id: String(new mongoose.Types.ObjectId()), role: 'USER' })).summary.averageConfirmedOrderAmount, 0);
    await assert.rejects(() => getMyOrderStatistics({ id: String(owner), role: 'ADMIN' }), { status: 403 });
    await assert.rejects(() => createOrder(actor, { ...body, expectedTotalAmount: 1 }, randomUUID()), { status: 409 });
    assert.equal(await Order.countDocuments({ userId: owner }), 6);
    // Exact Vietnam midnight boundaries across year/month, with end exclusive.
    for (const createdAt of ['2026-12-30T16:59:59.999Z', '2026-12-30T17:00:00.000Z', '2026-12-31T16:59:59.999Z', '2026-12-31T17:00:00.000Z']) {
      const row = await Order.create({ ...snapshot, userId: new mongoose.Types.ObjectId('111111111111111111111111'), status: 'CONFIRMED', createdAt: new Date(createdAt) });
      ids.push(row._id);
    }
    const boundary = await getMyOrderStatistics({ id: '111111111111111111111111', role: 'USER' }, { period: 'custom', fromDate: '2026-12-31', toDate: '2026-12-31' });
    assert.equal(boundary.summary.totalOrders, 2); assert.equal(boundary.summary.confirmedTotalAmount, 60000);
    assert.equal(boundary.series[0].period, '2026-12-31');
    const tiedOwner = new mongoose.Types.ObjectId();
    const productIds = Array.from({ length: 6 }, () => new mongoose.Types.ObjectId()).sort((a, b) => String(a).localeCompare(String(b)));
    for (const productId of [...productIds].reverse()) {
      const row = await Order.create({ userId: tiedOwner, status: 'CONFIRMED', items: [{ productId, productName: 'Snapshot tied', quantity: 1, unitPrice: 10001, subtotal: 10001 }], totalAmount: 10001 }); ids.push(row._id);
    }
    const tied = await getMyOrderStatistics({ id: String(tiedOwner), role: 'USER' }, { period: '12m' });
    assert.deepEqual(tied.topProducts.map((row) => row.productId), productIds.slice(0, 5).map(String));
    assert.equal(tied.range.granularity, 'month'); assert.equal(tied.summary.confirmedTotalAmount, 60006);
  } finally {
    if (ids.length) await deleteOwnedTestRecords(Order, ids, db);
    if (products.length) await deleteOwnedTestRecords(Product, products, db);
    await disconnectTestDatabase();
  }
});
