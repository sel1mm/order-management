import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import CartProvider, { useCart } from '../../src/contexts/CartContext.jsx';
import { AuthFixtureProvider } from 'cart-auth-fixture';
import { MemoryRouter } from 'react-router-dom';
import CartPage from '../../src/pages/user/CartPage.jsx';
import OrderSummary from '../../src/components/orders/OrderSummary.jsx';
import OrderItemsForm from '../../src/components/orders/OrderItemsForm.jsx';
import StatusBadge from '../../src/components/common/StatusBadge.jsx';
import ErrorMessage from '../../src/components/common/ErrorMessage.jsx';
import EmptyState from '../../src/components/common/EmptyState.jsx';
import '../../src/styles/variables.css';
import '../../src/styles/global.css';
import '../../src/styles/common.css';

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
      <CartProvider><Probe /><MemoryRouter><CartPage /></MemoryRouter></CartProvider>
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
    if (state.status !== 'anonymous' && (state.status !== 'authenticated' || state.user.role !== 'USER')) {
      rejected = false;
      try { cart.addItem(product); } catch { rejected = true; }
      check(rejected, 'unverified/non-USER mutation blocked');
    }
  }
  flushSync(() => setAuth({ user: { id: 'a', role: 'USER' }, status: 'authenticated' }));
  check(cart.items.length > 0, 'returning verified account restores its own cart');
  flushSync(() => cart.clearCart());
  flushSync(() => cart.addItem(product));
  check(localStorage.getItem('order-management:cart:v1:a') !== null && sessionStorage.length === 0, 'only cart preview persists, no auth token');
  flushSync(() => root.unmount());
  const nextRoot = createRoot(document.getElementById('root'));
  flushSync(() => nextRoot.render(<Harness />));
  check(cart.items.length === 1, 'fresh application mount restores verified USER cart');
  flushSync(() => cart.clearCart());
  check(document.getElementById('root').textContent.includes('Giỏ hàng đang trống'), 'empty state');
  flushSync(() => cart.addItem(product));
  const input = document.querySelector('.order-items-form__quantity');
  check(document.documentElement.scrollWidth <= window.innerWidth, 'no body horizontal overflow with fixture CSS');
  input?.focus();
  check(document.activeElement === input, 'native quantity control focusable');
  check(input && document.querySelector(`label[for="${input.id}"]`), 'quantity label linked');
  check(document.querySelector('[role="region"]').tabIndex === 0, 'table keyboard scroll');
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  flushSync(() => { setter.call(input, ''); input.dispatchEvent(new Event('input', { bubbles: true })); });
  check(input.value === '' && document.getElementById('root').textContent.includes('Số lượng chưa hợp lệ'), 'blank draft retained with validation');
  flushSync(() => document.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
  check(cart.itemCount === 1 && input.value === '', 'invalid apply never changes cart');
  flushSync(() => { setter.call(input, '3'); input.dispatchEvent(new Event('input', { bubbles: true })); });
  flushSync(() => document.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
  check(cart.itemCount === 3, 'valid draft applies');
  check([...document.querySelectorAll('button')].find((button) => button.textContent.startsWith('Gửi đơn')).disabled, 'no fake submit');
  window.confirm = () => false;
  flushSync(() => document.querySelector('button[aria-label^="Bỏ"]').click());
  check(cart.itemCount === 3, 'cancel removal retains cart');
  window.confirm = () => true;
  flushSync(() => document.querySelector('button[aria-label^="Bỏ"]').click());
  check(cart.items.length === 0, 'confirmed removal empties cart');
  flushSync(() => nextRoot.render(<OrderSummary items={[{ productId: 'x', productName: 'Snapshot', quantity: 2, subtotal: 7 }]} totalAmount={9} note="<script>test</script>" />));
  check(document.getElementById('root').textContent.includes('Tổng đã lưu: 9') && document.getElementById('root').textContent.includes('7'), 'snapshot supplied totals not recalculated');
  check(document.querySelector('.order-summary__note').textContent.includes('<script>test</script>')
    && document.querySelector('.order-summary__note script') === null, 'note escaped');
  const draftItems = [{ productId: product.id, productName: product.name, unitPrice: product.price, quantity: '2' }];
  const renderItems = (products, disabled = false) => flushSync(() => nextRoot.render(
    <OrderItemsForm draftItems={draftItems} products={products} disabled={disabled} onChange={() => {}} onRemove={() => {}} />
  ));
  renderItems([{ ...product, name: 'Tên hiện tại', price: 35000 }]);
  check(document.getElementById('root').textContent.includes('Tên hiện tại') && document.getElementById('root').textContent.includes('35.000'), 'current Product name/price displayed');
  check(document.getElementById('root').textContent.includes('Giá đã thay đổi'), 'reprice warning displayed');
  check(draftItems[0].unitPrice === 30000 && draftItems[0].productName === product.name, 'current Product rendering never mutates draft snapshot');
  for (const products of [[], [{ ...product, isActive: false }], [{ ...product, isAvailable: false }]]) {
    renderItems(products);
    check(document.getElementById('root').textContent.includes('Món hiện không thể đặt'), 'missing/inactive/unavailable Product warning');
  }
  renderItems(null);
  check(!document.getElementById('root').textContent.includes('Món hiện không thể đặt')
    && document.getElementById('root').textContent.includes('30.000'), 'unknown Product data is not treated as unavailable');
  renderItems([product], true);
  check(document.querySelector('input').disabled && document.querySelector('button').disabled, 'submitting disables quantity/remove controls');
  let retries = 0;
  let actions = 0;
  flushSync(() => nextRoot.render(<main className="app-container">
    {['PENDING', 'CONFIRMED', 'CANCELLED', 'REJECTED'].map((status) => <StatusBadge key={status} status={status} />)}
    <ErrorMessage message="Lỗi kiểm tra" onRetry={() => { retries += 1; }} />
    <EmptyState message="Chưa có đơn" actionLabel="Chọn món" onAction={() => { actions += 1; }} />
  </main>));
  check(document.querySelectorAll('.status-badge').length === 4, 'four text status badges');
  check(getComputedStyle(document.querySelector('.status-badge--pending')).color === 'rgb(133, 77, 14)', 'pending computed palette');
  check(getComputedStyle(document.querySelector('.status-badge--confirmed')).backgroundColor === 'rgb(220, 252, 231)', 'confirmed computed palette');
  flushSync(() => document.querySelector('[role=alert] button').click());
  flushSync(() => document.querySelector('[role=status] button').click());
  check(retries === 1 && actions === 1, 'shared error retry and empty action callbacks');
  // Leave an editable page mounted for screenshots and trusted CDP keyboard input.
  flushSync(() => nextRoot.render(<main className="app-container"><Harness /></main>));
  flushSync(() => cart.addItem(product));
  document.body.dataset.result = 'pass';
} catch (error) {
  document.body.dataset.result = 'fail';
  document.body.dataset.error = error.message;
  document.getElementById('root').textContent = error.message;
}
