import { createRoot } from 'react-dom/client';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import App from '../../src/App.jsx';
import AuthProvider from '../../src/contexts/AuthContext.jsx';
import CartProvider from '../../src/contexts/CartContext.jsx';
import settings from 'e2e-settings';
import '../../src/styles/variables.css';
import '../../src/styles/global.css';
import '../../src/styles/common.css';

let navigate;
function Navigation() { navigate = useNavigate(); return null; }
createRoot(document.getElementById('root')).render(<MemoryRouter><AuthProvider><CartProvider><Navigation /><App /></CartProvider></AuthProvider></MemoryRouter>);
const delay = () => new Promise((resolve) => setTimeout(resolve, 30));
const text = () => document.getElementById('root').textContent;
async function wait(predicate, label) {
  const start = Date.now();
  while (!predicate()) { if (Date.now() - start > 6000) throw new Error(`${label}: ${text()}`); await delay(); }
}
async function go(path, heading) { navigate(path); await wait(() => text().includes(heading), path); await delay(); }
function button(label) { return [...document.querySelectorAll('button')].find((entry) => entry.textContent.trim() === label); }
async function click(label) { await wait(() => button(label) && !button(label).disabled, label); button(label).click(); await delay(); }
function input(element, value) {
  if (!element) throw new Error('Missing input');
  const prototype = element instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : element instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(prototype, 'value').set.call(element, value);
  element.dispatchEvent(new Event(element instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true }));
}
async function fill(selector, value) { await wait(() => document.querySelector(selector), `input ${selector}`); input(document.querySelector(selector), value); await delay(); }
async function login(email) {
  await go('/login', 'Đăng nhập');
  await fill('input[type="email"]', email); await fill('input[type="password"]', settings.password);
  await click('Đăng nhập'); await wait(() => text().includes('Đăng xuất'), 'login');
}
async function logout() { await go('/', 'Thực đơn');
  const toggle = document.querySelector('.auth-navbar__toggle');
  if (toggle && getComputedStyle(toggle).display !== 'none' && toggle.getAttribute('aria-expanded') === 'false') toggle.click();
  await click('Đăng xuất'); await wait(() => text().includes('Đăng nhập'), 'logout'); }
async function place() {
  await go('/', 'Thực đơn');
  await wait(() => [...document.querySelectorAll('article')].some((entry) => entry.textContent.includes(settings.label)), 'menu product');
  const card = [...document.querySelectorAll('article')].find((entry) => entry.textContent.includes(settings.label));
  const add = [...card.querySelectorAll('button')].find((entry) => !entry.disabled); add.click(); await delay();
  await go('/cart', 'Giỏ hàng'); await wait(() => button('Gửi đơn') && !button('Gửi đơn').disabled, 'cart ready');
  if (!window.checkedUnknownCreate) {
    await fetch(`${settings.base.replace('/api', '')}/test/fault/create`, { method: 'POST' });
    await click('Gửi đơn'); await wait(() => text().includes('Chưa xác định được kết quả đặt hàng'), 'unknown create');
    if (!document.querySelector('.order-items-form input')) throw new Error('Cart lost on network error');
    window.checkedUnknownCreate = true;
  }
  await click(button('Thử lại cùng yêu cầu') ? 'Thử lại cùng yêu cầu' : 'Gửi đơn'); await wait(() => text().includes('Chi tiết đơn') && !!button('Sửa đơn'), 'create');
  return document.querySelector('.order-detail__id').dataset.orderId;
}
window.confirm = () => true;
async function run() {
  const checks = {};
  await wait(() => text().includes('Thực đơn'), 'boot'); checks.publicMenu = true;
  await go('/register', 'Đăng ký');
  await fill('input[name="name"]', 'Khách E2E'); await fill('input[type="email"]', settings.userEmail);
  const passwords = document.querySelectorAll('input[type="password"]');
  input(passwords[0], settings.password); await delay(); input(passwords[1], settings.password); await delay();
  await click('Đăng ký'); await wait(() => text().includes('Đăng nhập') && !text().includes('Xác nhận mật khẩu'), 'register'); checks.register = true;
  await login(settings.adminEmail);
  await fetch(`${settings.base.replace('/api', '')}/test/fault/products`, { method: 'POST' });
  await go('/admin/products', 'Quản lý món');
  await wait(() => text().includes('Dịch vụ tạm thời không khả dụng.'), 'error state'); await click('Thử lại'); checks.errorRetry = true;
  await wait(() => !text().includes('Đang tải...'), 'products');
  await fill('input[name="name"]', settings.label);
  await fill('select[name="category"]', 'FOOD'); await fill('input[name="price"]', '30000');
  await click('Thêm món'); await wait(() => text().includes('Đã lưu món.'), 'product create'); checks.productCreate = true;
  await wait(() => [...document.querySelectorAll('tbody tr')].some((row) => row.textContent.includes(settings.label)), 'created row');
  const productRow = [...document.querySelectorAll('tbody tr')].find((row) => row.textContent.includes(settings.label));
  [...productRow.querySelectorAll('button')].find((entry) => entry.textContent === 'Sửa').click();
  await wait(() => document.querySelector('input[name="name"]')?.value === settings.label, 'fresh detail edit');
  await fill('textarea[name="description"]', 'Mô tả đã sửa bằng browser'); await click('Lưu thay đổi');
  await wait(() => button('Thêm món') && !button('Thêm món').disabled, 'edit saved'); checks.productEdit = true;
  await logout();
  await go('/', 'Thực đơn');
  await wait(() => [...document.querySelectorAll('article')].some((card) => card.textContent.includes(settings.label)), 'guest menu');
  const guestCard = [...document.querySelectorAll('article')].find((card) => card.textContent.includes(settings.label));
  guestCard.querySelector('button').click(); await delay();
  await go('/cart', 'Giỏ hàng');
  await wait(() => button('Gửi đơn') && !button('Gửi đơn').disabled, 'guest cart');
  document.querySelector('.order-items-form__note summary').click();
  await fill('input[placeholder="Ví dụ: ít đá, không hành"]', 'Không hành');
  document.querySelector('input[placeholder="Ví dụ: ít đá, không hành"]').dispatchEvent(new FocusEvent('blur', { bubbles: true }));
  await fill('.order-items-form__quantity', '2');
  await wait(() => !button('Cập nhật giỏ') && !button('Tải lại giá') && !button('Áp dụng giá hiện tại'), 'direct-edit cart without technical actions');
  await go('/', 'Thực đơn'); await go('/cart', 'Giỏ hàng');
  await wait(() => document.querySelector('input[placeholder="Ví dụ: ít đá, không hành"]')?.value === 'Không hành', 'guest note restored');
  if (document.querySelector('.order-items-form__quantity').value !== '2') throw new Error('Quantity did not persist without update button');
  await login(settings.userEmail); await go('/cart', 'Giỏ hàng');
  if (!text().includes('Giỏ hàng đang trống')) throw new Error('Guest cart leaked into USER');
  await logout(); await go('/cart', 'Giỏ hàng');
  await wait(() => button('Gửi đơn') && !button('Gửi đơn').disabled, 'guest cart restored');
  const beforePrice = await (await fetch(settings.base.replace('/api', '') + '/test/fault/price', { method: 'POST' })).json();
  await click('Gửi đơn');
  await wait(() => text().includes('Giá đã thay đổi:') && text().includes('35.000'), 'named changed-price confirmation');
  const afterPrice = await (await fetch(settings.base.replace('/api', '') + '/test/order-posts')).json();
  if (afterPrice.orderPosts !== beforePrice.orderPosts || !text().includes(settings.label)) throw new Error('Price review must name product and never POST or auto-retry');
  checks.priceReview = true;
  await fetch(settings.base.replace('/api', '') + '/test/fault/price-network', { method: 'POST' });
  await click('Gửi đơn');
  await wait(() => text().includes('Không thể kiểm tra giá hiện tại'), 'preflight network failure keeps cart');
  const afterNetwork = await (await fetch(settings.base.replace('/api', '') + '/test/order-posts')).json();
  if (afterNetwork.orderPosts !== beforePrice.orderPosts) throw new Error('Failed price check must not POST');
  checks.priceNetwork = true;
  await fetch(settings.base.replace('/api', '') + '/test/fault/price-race', { method: 'POST' });
  await click('Gửi đơn');
  await wait(() => text().includes('Giá đã thay đổi:') && text().includes('40.000'), 'server409 price race review');
  if (button('Thử lại cùng yêu cầu')) throw new Error('Definitive price conflict must release attempt');
  checks.priceRace = true;
  await click('Gửi đơn');
  await wait(() => text().includes('Đơn hàng của bạn') && text().includes('Không hành'), 'guest checkout');
  const guestId = [...Array(localStorage.length)].map((_, index) => localStorage.key(index)).find((key) => key.startsWith('order-management:guest-order:v1:'))?.split(':').at(-1);
  if (!guestId) throw new Error('Guest tracking credential not persisted');
  await login(settings.adminEmail); await go(`/admin/orders/${guestId}`, 'Chi tiết đơn');
  await wait(() => text().includes('Khách vãng lai') && text().includes('Không hành'), 'admin guest notes');
  await click('Xác nhận'); await wait(() => !button('Xác nhận') && text().includes('Đã xác nhận'), 'admin guest confirmation');
  await logout(); await go(`/guest/orders/${guestId}`, 'Đơn hàng của bạn');
  await wait(() => text().includes('Đã xác nhận'), 'guest sees confirmed');
  checks.guestCheckoutNotesAndAdmin = true; checks.guestUserIsolation = true;
  await login(settings.userEmail);
  const first = await place(); checks.createAndClear = true;
  await click('Sửa đơn');
  await wait(() => document.querySelector('dialog[open]'), 'edit modal');
  if (!document.querySelector('dialog').contains(document.activeElement)) throw new Error('Focus not inside edit modal');
  await wait(() => document.querySelector('.order-items-form input') && button('Lưu đơn') && !button('Lưu đơn').disabled, 'edit ready');
  await fill('.order-items-form__quantity', '2'); await fill('#detail-note', 'Ít cay');
  await fetch(`${settings.base.replace('/api', '')}/test/fault/conflict`, { method: 'POST' });
  await click('Lưu đơn'); await wait(() => text().includes('Đơn đã thay đổi.'), 'conflict');
  await wait(() => document.querySelector('#detail-note'), 'draft after refetch');
  if (document.querySelector('#detail-note')?.value !== 'Ít cay') throw new Error('Draft lost on409');
  checks.conflictDraft = true;
  await click('Lưu đơn'); await wait(() => text().includes('Chi tiết đơn') && !text().includes('Chỉnh sửa toàn bộ đơn'), 'edit saved'); checks.edit = true;
  await click('Hủy đơn');
  await wait(() => document.querySelector('dialog[open]') && button('Xác nhận hủy'), 'cancel modal');
  await click('Giữ đơn');
  if (document.querySelector('dialog[open]')) throw new Error('Cancel dismissal failed');
  await click('Hủy đơn'); await click('Xác nhận hủy'); await wait(() => !button('Sửa đơn') && text().includes('Khách đã hủy'), 'cancel'); checks.cancel = true;
  const second = await place();
  await go('/orders', 'Đơn của tôi');
  await wait(() => !!document.querySelector(`a[href="/orders/${second}"]`), 'own list'); checks.myOrders = true;
  await logout();
  await go('/register', 'Đăng ký');
  await fill('input[name="name"]', 'Khách khác E2E'); await fill('input[type="email"]', `other-${settings.userEmail}`);
  const otherPasswords = document.querySelectorAll('input[type="password"]');
  input(otherPasswords[0], settings.password); await delay(); input(otherPasswords[1], settings.password); await delay();
  await click('Đăng ký'); await wait(() => !document.querySelector('input[name="name"]'), 'second register');
  await login(`other-${settings.userEmail}`); await go(`/orders/${second}`, 'Chi tiết đơn');
  await wait(() => text().includes('Không tìm thấy đơn hàng.'), 'other owner404'); checks.ownership = true;
  await logout(); await login(settings.adminEmail); await go(`/admin/orders/${second}`, 'Chi tiết đơn');
  await click('Xác nhận'); await wait(() => text().includes('Chi tiết đơn') && !button('Xác nhận'), 'confirm'); checks.confirm = true;
  await logout(); await login(settings.userEmail); await go(`/orders/${second}`, 'Chi tiết đơn');
  await wait(() => text().includes('Chi tiết đơn'), 'confirmed user'); if (button('Sửa đơn')) throw new Error('terminal editable'); checks.terminalReadonly = true;
  const third = await place();
  await go('/admin/products', 'Bạn không có quyền'); checks.roleGuard = true;
  await logout(); await login(settings.adminEmail); await go(`/admin/orders/${third}`, 'Chi tiết đơn');
  await click('Từ chối'); await wait(() => text().includes('Chi tiết đơn') && !button('Từ chối'), 'reject'); checks.reject = true;
  await go('/admin/products', 'Quản lý món');
  await wait(() => [...document.querySelectorAll('tbody tr')].some((row) => row.textContent.includes(settings.label)), 'product row');
  const row = () => [...document.querySelectorAll('tbody tr')].find((entry) => entry.textContent.includes(settings.label));
  [...row().querySelectorAll('button')].find((entry) => entry.textContent === 'Tạm ngừng bán').click();
  await wait(() => row()?.textContent.includes('Mở bán'), 'toggle'); checks.productToggle = true;
  [...row().querySelectorAll('button')].find((entry) => entry.textContent === 'Xóa khỏi menu').click();
  await wait(() => row()?.textContent.includes('Đã xóa khỏi menu'), 'soft delete'); checks.softDelete = true;
  await go(`/admin/orders/${first}`, 'Chi tiết đơn');
  await wait(() => text().includes(settings.label) && text().includes('Ít cay'), 'history'); checks.history = true;
  checks.noOverflow = document.documentElement.scrollWidth <= innerWidth;
  document.body.dataset.testResult = btoa(unescape(encodeURIComponent(JSON.stringify(checks)))); document.body.dataset.result = 'pass';
}
run().catch((error) => { document.body.dataset.testError = error.stack; document.body.dataset.result = 'fail'; });
