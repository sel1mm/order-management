import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { readAttempt, saveAttempt, clearAttempt } from '../src/contexts/checkoutAttemptStorage.js';
import { writeCart, readCart } from '../src/contexts/cartStorage.js';

test('Table cart/recovery preserves Guest capability, context and Voucher across reload without mixing scopes', () => {
  const values = new Map();
  globalThis.localStorage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: (key) => values.delete(key) };
  const token = randomBytes(32).toString('hex');
  const identity = `guest:table:${token}:visit-one`;
  const attempt = { version: 1, idempotencyKey: randomUUID(), createdAt: Date.now(), guestToken: randomBytes(32).toString('hex'), payload: { items: [{ productId: 'aaaaaaaaaaaaaaaaaaaaaaaa', quantity: 2, note: 'No ice' }], note: 'Test', voucherCode: 'TEST', expectedTotalAmount: 20000, tableContext: { token, visitKey: 'visit-one' } } };
  assert.equal(saveAttempt(identity, attempt), true);
  assert.deepEqual(readAttempt(identity), attempt);
  assert.equal(readAttempt('guest'), null);
  assert.equal(readAttempt(`guest:table:${token}:visit-two`), null);
  assert.equal(readAttempt(`user-a:table:${token}:visit-one`), null);
  const items = [{ productId: 'aaaaaaaaaaaaaaaaaaaaaaaa', productName: 'Test', unitPrice: 10000, quantity: 2, note: 'No ice' }];
  writeCart(identity, items);
  assert.deepEqual(readCart(identity).items, items);
  assert.deepEqual(readCart('guest').items, []);
  assert.deepEqual(readCart(`guest:table:${token}:visit-two`).items, []);
  saveAttempt(identity, { ...attempt, payload: { ...attempt.payload, tableContext: undefined } });
  assert.equal(readAttempt(identity).invalid, true, 'missing context never silently becomes non-table checkout');
  clearAttempt(identity);
});
