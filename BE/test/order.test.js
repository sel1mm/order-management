import { test } from 'node:test';
import assert from 'node:assert/strict';
import Order from '../src/models/orderModel.js';
import { validateOrderInput, validateOrderVersion, isOrderId } from '../src/validators/orderValidator.js';

const productId = 'abcdefabcdefabcdefabcdef';
const input = () => ({ items: [{ productId, quantity: 2 }], note: ' Ít đá ', expectedTotalAmount: 60000 });
const snapshot = () => ({ userId: '111111111111111111111111', items: [
  { productId, productName: 'Trà đào', unitPrice: 30000, quantity: 2, subtotal: 60000 },
], totalAmount: 60000 });

test('Order input validates strict shape, normalizes copies and full replacement', () => {
  const body = input();
  const result = validateOrderInput(body);
  assert.equal(result.note, 'Ít đá');
  assert.equal(body.note, ' Ít đá ');
  assert.notEqual(result.items, body.items);
  assert.equal(validateOrderInput({ items: body.items, expectedTotalAmount: 60000 }).note, '');
  assert.deepEqual(validateOrderInput({ ...body, version: 0 }, { editing: true }), { ...result, version: 0 });
  assert.throws(() => validateOrderInput(body, { editing: true }));
  assert.ok(isOrderId(productId));
  assert.equal(isOrderId({ $ne: null }), false);
});

test('Order input rejects injection, duplicate IDs, bad quantities and limits', () => {
  for (const field of ['userId', 'status', 'totalAmount', 'unitPrice', 'version', '$set']) {
    assert.throws(() => validateOrderInput({ ...input(), [field]: 1 }));
  }
  for (const quantity of [0, 100, -1, 1.5, '2', true, NaN, Infinity, null]) {
    assert.throws(() => validateOrderInput({ ...input(), items: [{ productId, quantity }] }));
  }
  for (const items of [[], Array(21).fill(input().items[0]), [input().items[0], { productId: productId.toUpperCase(), quantity: 1 }],
    [{ productId: { $ne: null }, quantity: 1 }], [{ ...input().items[0], unitPrice: 1 }]]) {
    assert.throws(() => validateOrderInput({ ...input(), items }));
  }
  for (const expectedTotalAmount of [0, -1, 1.5, '60000', Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => validateOrderInput({ ...input(), expectedTotalAmount }));
  }
  for (const note of [null, {}, 'x'.repeat(501)]) assert.throws(() => validateOrderInput({ ...input(), note }));
  for (const version of [-1, 1.5, '0', null, Number.MAX_SAFE_INTEGER + 1]) assert.throws(() => validateOrderVersion({ version }));
  assert.throws(() => validateOrderVersion({ version: 0, note: '' }));
});

test('Order schema snapshot, indexes and public version mapping need no database', async () => {
  const order = new Order(snapshot());
  await order.validate();
  assert.equal(order.status, 'PENDING');
  assert.equal(order.note, '');
  assert.equal(order.items[0]._id, undefined);
  const json = order.toJSON();
  assert.equal(json.version, 0);
  assert.equal(json.__v, undefined);
  assert.equal(json._id, undefined);
  assert.equal(json.items[0].productId, productId);
  assert.equal(Order.schema.path('version'), undefined);
  assert.deepEqual(Order.schema.indexes().map(([fields]) => fields), [{ userId: 1, idempotencyKey: 1 }, { orderCode: 1 }, { guestTokenHash: 1, guestIdempotencyKey: 1 }, { userId: 1, createdAt: -1 }, { status: 1, createdAt: -1 }, { tableId: 1, createdAt: -1 }, { tableSessionId: 1, createdAt: -1 }]);
});

test('Order schema rejects duplicate snapshots, inconsistent money and noninteger values', async () => {
  for (const change of [
    { items: [] }, { items: [snapshot().items[0], snapshot().items[0]], totalAmount: 120000 },
    { totalAmount: 1 }, { status: 'COMPLETED' }, { note: 'x'.repeat(501) },
    { items: [{ ...snapshot().items[0], quantity: 1.5 }] },
    { items: [{ ...snapshot().items[0], subtotal: 1 }] },
    { items: [{ ...snapshot().items[0], unitPrice: 10000001 }] },
  ]) await assert.rejects(() => new Order({ ...snapshot(), ...change }).validate());
});
