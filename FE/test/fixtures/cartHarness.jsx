import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import CartProvider, { useCart } from '../../src/contexts/CartContext.jsx';
import { AuthFixtureProvider } from 'cart-auth-fixture';

const product = {
  id: '222222222222222222222222', name: 'Trà đào', price: 30000,
  isActive: true, isAvailable: true,
};
let cart;
let setAuth;
const observations = [];

function Probe() {
  cart = useCart();
  observations.push(cart.items.length);
  return <output>{cart.itemCount}</output>;
}

function Harness() {
  const [auth, updateAuth] = useState({ user: { id: 'a', role: 'USER' }, status: 'authenticated' });
  setAuth = updateAuth;
  return (
    <AuthFixtureProvider value={auth}>
      <CartProvider><Probe /></CartProvider>
    </AuthFixtureProvider>
  );
}

function check(condition, message) {
  if (!condition) throw new Error(message);
}

try {
  const root = createRoot(document.getElementById('root'));
  flushSync(() => root.render(<Harness />));
  check(cart.items.length === 0, 'new cart empty');
  flushSync(() => { cart.addItem(product); cart.addItem(product); });
  check(cart.items.length === 1 && cart.itemCount === 2 && cart.totalAmount === 60000, 'consecutive adds');
  flushSync(() => cart.setQuantity(product.id, 99));
  check(cart.itemCount === 99, 'quantity update');
  let rejected = false;
  try { cart.addItem(product); } catch { rejected = true; }
  check(rejected && cart.itemCount === 99, 'limit error synchronous, draft retained');
  flushSync(() => cart.removeItem(product.id));
  check(cart.items.length === 0, 'remove');
  flushSync(() => cart.addItem(product));
  flushSync(() => cart.clearCart());
  check(cart.items.length === 0, 'clear');

  const states = [
    { user: { id: 'b', role: 'USER' }, status: 'authenticated' },
    { user: null, status: 'anonymous' },
    { user: { id: 'a', role: 'USER' }, status: 'loading' },
    { user: { id: 'a', role: 'USER' }, status: 'error' },
    { user: { id: 'admin', role: 'ADMIN' }, status: 'authenticated' },
  ];
  for (const state of states) {
    flushSync(() => setAuth({ user: { id: 'a', role: 'USER' }, status: 'authenticated' }));
    flushSync(() => cart.addItem(product));
    observations.length = 0;
    flushSync(() => setAuth(state));
    check(cart.items.length === 0 && observations.every((count) => count === 0), 'identity has no stale render');
    if (state.status !== 'authenticated' || state.user.role !== 'USER') {
      rejected = false;
      try { cart.addItem(product); } catch { rejected = true; }
      check(rejected, 'unverified/non-USER mutation blocked');
    }
  }
  flushSync(() => setAuth({ user: { id: 'a', role: 'USER' }, status: 'authenticated' }));
  check(cart.items.length === 0, 'returning account has no old cart');
  flushSync(() => cart.addItem(product));
  check(localStorage.length === 0 && sessionStorage.length === 0, 'cart never persists');
  flushSync(() => root.unmount());
  const nextRoot = createRoot(document.getElementById('root'));
  flushSync(() => nextRoot.render(<Harness />));
  check(cart.items.length === 0, 'fresh application mount has no cart');
  document.body.dataset.result = 'pass';
} catch (error) {
  document.body.dataset.result = 'fail';
  document.getElementById('root').textContent = error.message;
}
