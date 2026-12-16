import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cartReducer, getCartIdentity, getCartTotals } from '../src/contexts/cartState.js';
import { formatCurrency } from '../src/utils/formatCurrency.js';

const product = {
  id: '222222222222222222222222', name: 'Trà đào', price: 30000,
  isActive: true, isAvailable: true,
};
const add = (items, input = product) => cartReducer(items, { type: 'add', product: input });

test('new cart is empty; add copies preview fields without mutating Product', () => {
  assert.deepEqual(getCartTotals([]), { totalAmount: 0, itemCount: 0 });
  const input = { ...product };
  const items = add([], input);
  input.price = 1;
  assert.deepEqual(items, [{ productId: product.id, productName: 'Trà đào', unitPrice: 30000, quantity: 1 }]);
  assert.equal(product.price, 30000);
});

test('duplicate add increments one line and keeps its existing price preview', () => {
  const first = add([]);
  const second = add(first, { ...product, price: 35000 });
  assert.equal(second.length, 1);
  assert.equal(second[0].quantity, 2);
  assert.equal(second[0].unitPrice, 30000);
  assert.equal(first[0].quantity, 1);
  assert.deepEqual(getCartTotals(second), { totalAmount: 60000, itemCount: 2 });
});

test('quantity accepts 1 and 99; rejects invalid numeric types/limits without clearing draft', () => {
  const items = add([]);
  for (const quantity of [1, 99]) {
    const next = cartReducer(items, { type: 'setQuantity', productId: product.id, quantity });
    assert.equal(next[0].quantity, quantity);
  }
  for (const quantity of [0, -1, 100, 1.5, '2', '', null, undefined, NaN, Infinity, true]) {
    assert.throws(() => cartReducer(items, { type: 'setQuantity', productId: product.id, quantity }));
    assert.equal(items[0].quantity, 1);
  }
  const full = cartReducer(items, { type: 'setQuantity', productId: product.id, quantity: 99 });
  assert.throws(() => add(full));
  assert.equal(full[0].quantity, 99);
});

test('at most 20 distinct products, duplicate add still allowed at 20 lines', () => {
  let items = [];
  for (let i = 1; i <= 20; i += 1) {
    items = add(items, { ...product, id: i.toString(16).padStart(24, '0') });
  }
  assert.equal(items.length, 20);
  assert.throws(() => add(items));
  const next = add(items, { ...product, id: items[0].productId });
  assert.equal(next.length, 20);
  assert.equal(next[0].quantity, 2);
});

test('invalid or unavailable Product DTO cannot enter cart', () => {
  for (const input of [null, undefined, {}, { ...product, id: 'bad' },
    { ...product, name: '' }, { ...product, name: ' ' }, { ...product, isActive: false },
    { ...product, isAvailable: false }, { ...product, isActive: 'true' },
    ...[0, -1, 10000001, 1.5, NaN, Infinity, '30000', true].map((price) => ({ ...product, price }))]) {
    assert.throws(() => cartReducer([], { type: 'add', product: input }));
  }
});

test('remove/clear are immutable; missing product edits do not add a line', () => {
  const items = add([]);
  assert.deepEqual(cartReducer(items, { type: 'remove', productId: product.id }), []);
  assert.deepEqual(cartReducer(items, { type: 'clear' }), []);
  assert.deepEqual(cartReducer(items, { type: 'setQuantity', productId: 'missing', quantity: 2 }), items);
  assert.equal(items.length, 1);
  assert.throws(() => cartReducer(items, { type: 'unknown' }));
});

test('totals use safe integers including the maximum designed cart value', () => {
  const items = Array.from({ length: 20 }, () => ({ unitPrice: 10000000, quantity: 99 }));
  assert.deepEqual(getCartTotals(items), { totalAmount: 19800000000, itemCount: 1980 });
  assert.throws(() => getCartTotals([{ unitPrice: Number.MAX_SAFE_INTEGER, quantity: 2 }]));
});

test('cart identity requires verified USER and changes when account changes', () => {
  const user = { id: 'user-a', role: 'USER' };
  assert.equal(getCartIdentity(user, 'authenticated'), 'user-a');
  assert.equal(getCartIdentity({ ...user, id: 'user-b' }, 'authenticated'), 'user-b');
  for (const status of ['loading', 'error', 'anonymous', undefined]) {
    assert.equal(getCartIdentity(user, status), null);
  }
  for (const input of [null, {}, { ...user, id: '' }, { ...user, role: 'ADMIN' }]) {
    assert.equal(getCartIdentity(input, 'authenticated'), null);
  }
});

test('VND formatter is shared, exact and rejects implicit coercion/unsafe values', () => {
  assert.match(formatCurrency(30000), /^30\.000\s₫$/u);
  assert.match(formatCurrency(0), /^0\s₫$/u);
  for (const amount of [-1, 1.5, '30000', NaN, Infinity, undefined, Number.MAX_SAFE_INTEGER + 1]) {
    assert.throws(() => formatCurrency(amount));
  }
});
