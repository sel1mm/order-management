import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cartReducer } from '../src/contexts/cartState.js';
import { readCart, writeCart, cartKey, validateCartItems } from '../src/contexts/cartStorage.js';
import { readAttempt, saveAttempt, clearAttempt } from '../src/contexts/checkoutAttemptStorage.js';

const product = { id: 'aaaaaaaaaaaaaaaaaaaaaaaa', name: 'Test product', price: 30000, isActive: true, isAvailable: true };
test('Persistent cart validates corrupt data, identity isolation and denied/quota storage', () => {
  const values = new Map();
  globalThis.localStorage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: (key) => values.delete(key) };
  const items = cartReducer([], { type: 'add', product });
  assert.equal(writeCart('A', items), ''); assert.deepEqual(readCart('A').items, items);
  assert.deepEqual(readCart('B').items, []); assert.deepEqual(readCart(null).items, []);
  for (const raw of ['bad json', '{}', JSON.stringify({ version: 2, items }), JSON.stringify({ version: 1, updatedAt: 1, items: [{ ...items[0], quantity: 100 }] })]) {
    values.set(cartKey('A'), raw); assert.equal(readCart('A').items.length, 0); assert.ok(readCart('A').warning);
  }
  assert.throws(() => validateCartItems([...items, ...items]));
  globalThis.localStorage = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('quota'); } };
  assert.ok(readCart('A').warning); assert.ok(writeCart('A', items));
});
test('Reorder batch is atomic, merges quantities and rejects quantity/distinct/unavailable overflow', () => {
  const items = cartReducer([], { type: 'add', product });
  const merged = cartReducer(items, { type: 'merge', entries: [{ product, quantity: 2 }] });
  assert.equal(merged.length, 1); assert.equal(merged[0].quantity, 3); assert.equal(items[0].quantity, 1);
  assert.throws(() => cartReducer(items, { type: 'merge', entries: [{ product, quantity: 99 }] }));
  assert.throws(() => cartReducer(items, { type: 'merge', entries: [{ product, quantity: 2 }, { product: { ...product, isAvailable: false }, quantity: 1 }] }));
  assert.equal(items[0].quantity, 1);
  const entries = Array.from({ length: 21 }, (_, index) => ({ product: { ...product, id: index.toString(16).padStart(24, '0') }, quantity: 1 }));
  assert.throws(() => cartReducer([], { type: 'merge', entries }));
  const completed = cartReducer(merged, { type: 'complete', snapshot: [{ productId: product.id, quantity: 2 }] });
  assert.equal(completed[0].quantity, 1);
});
test('Checkout recovery is USER scoped and survives read without credentials', () => {
  const values = new Map();
  globalThis.localStorage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: (key) => values.delete(key) };
  const attempt = { version: 1, idempotencyKey: 'a732a209-72e2-4bb7-8496-8a6feecf064e', createdAt: Date.now(), payload: { items: [{ productId: product.id, quantity: 2 }], note: '', expectedTotalAmount: 60000 } };
  assert.equal(saveAttempt('A', attempt), true); assert.deepEqual(readAttempt('A'), attempt); assert.equal(readAttempt('B'), null);
  globalThis.localStorage = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('quota'); }, removeItem() { throw new Error('denied'); } };
  assert.equal(saveAttempt('A', attempt), false); assert.deepEqual(readAttempt('A'), attempt);
  clearAttempt('A'); assert.equal(readAttempt('A'), null);
});
