import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cartReducer, getCartIdentity } from '../src/contexts/cartState.js';
import { validateCartItems } from '../src/contexts/cartStorage.js';
import { readAttempt, saveAttempt, clearAttempt } from '../src/contexts/checkoutAttemptStorage.js';

const product = { id: 'a'.repeat(24), name: 'Test drink', price: 10000, isActive: true, isAvailable: true };
test('Guest scope distinct from verified USER, ADMIN and bootstrap', () => {
  assert.equal(getCartIdentity(null, 'anonymous'), 'guest');
  assert.equal(getCartIdentity({ id: 'u1', role: 'USER' }, 'authenticated'), 'u1');
  assert.equal(getCartIdentity({ id: 'u2', role: 'USER' }, 'authenticated'), 'u2');
  assert.equal(getCartIdentity({ id: 'admin', role: 'ADMIN' }, 'authenticated'), null);
  assert.equal(getCartIdentity({ id: 'u1', role: 'USER' }, 'loading'), null);
});
test('Item note add/edit/delete, storage validation, atomic conflicting merge and checkout quantity subtraction', () => {
  let items = cartReducer([], { type: 'add', product });
  items = cartReducer(items, { type: 'setNote', productId: product.id, note: 'ít đá' });
  assert.equal(validateCartItems(items)[0].note, 'ít đá');
  assert.equal(cartReducer(items, { type: 'add', product })[0].note, 'ít đá');
  assert.throws(() => cartReducer(items, { type: 'merge', entries: [{ product, quantity: 1, note: 'không đá' }] }), /ghi chú khác/);
  assert.equal(items[0].quantity, 1);
  items = cartReducer(items, { type: 'merge', entries: [{ product, quantity: 2, note: 'ít đá' }] });
  assert.equal(items[0].quantity, 3);
  assert.equal(cartReducer(items, { type: 'complete', snapshot: [{ productId: product.id, quantity: 2 }] })[0].quantity, 1);
  assert.equal(cartReducer(items, { type: 'setNote', productId: product.id, note: '' })[0].note, '');
  assert.throws(() => cartReducer(items, { type: 'setNote', productId: product.id, note: 'x'.repeat(201) }));
});
test('Guest recovery retains capability and exact notes without crossing USER recovery', () => {
  const values = new Map();
  globalThis.localStorage = { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: (key) => values.delete(key) };
  const attempt = { version: 1, idempotencyKey: crypto.randomUUID(), guestToken: 'a'.repeat(64), createdAt: Date.now(), payload: { items: [{ productId: product.id, quantity: 1, note: 'ít đá' }], note: '', expectedTotalAmount: 10000 } };
  try {
    saveAttempt('guest', attempt);
    assert.equal(readAttempt('guest').guestToken, attempt.guestToken);
    assert.equal(readAttempt('guest').payload.items[0].note, 'ít đá');
    assert.equal(readAttempt('u1'), null);
  } finally { clearAttempt('guest'); delete globalThis.localStorage; }
});
