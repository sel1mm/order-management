import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { randomLabel } from 'auth-test-label';
import AuthProvider, { useAuth } from '../../src/contexts/AuthContext.jsx';
import CartProvider, { useCart } from '../../src/contexts/CartContext.jsx';
import * as authApi from '../../src/api/authApi.js';
import axiosClient from '../../src/api/axiosClient.js';
import LoginPage from '../../src/pages/auth/LoginPage.jsx';
import ProtectedRoute from '../../src/routes/ProtectedRoute.jsx';
import UserLayout from '../../src/layouts/UserLayout.jsx';
import AdminLayout from '../../src/layouts/AdminLayout.jsx';
import '../../src/styles/variables.css';
import '../../src/styles/global.css';
import '../../src/styles/common.css';

function Probe() {
  const auth = useAuth(); const cart = useCart(); const navigate = useNavigate(); const location = useLocation();
  window.authLayoutState = { auth, cart, navigate, location };
  return null;
}

function Login() {
  const auth = useAuth();
  return <LoginPage user={auth.user} onSubmit={async (input) => { const result = await authApi.login(input); auth.login(result); return result; }} />;
}

function Harness() {
  useEffect(() => {
    const waitFor = async (check) => {
      for (let count = 0; count < 250; count += 1) {
        if (await check()) return;
        await new Promise((resolve) => setTimeout(resolve, 20));
      }
      throw new Error(`Auth layout fixture timeout: ${window.authLayoutState?.location.pathname}, ${window.authLayoutState?.auth.status}, ${window.authLayoutState?.auth.user?.role}`);
    };
    const set = async (name, value) => {
      const input = document.querySelector(`[name="${name}"]`);
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise((resolve) => setTimeout(resolve, 15));
    };
    async function run() {
      const result = {};
      const state = () => window.authLayoutState;
      await waitFor(() => state()?.location.pathname === '/login');
      result.guestRedirect = !document.getElementById('private-user') && state().location.state.returnTo === '/orders';
      const email = `layout-${randomLabel}-${innerWidth}@example.test`;
      const password = 'ValidLayoutPassword123!';
      await authApi.register({ name: 'Layout Test User', email, password });
      await set('email', email); await set('password', password);
      document.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      await waitFor(() => state().location.pathname === '/orders' && document.getElementById('private-user'));
      result.realLoginFlow = state().auth.status === 'authenticated';
      result.userNavigation = Boolean(document.querySelector('a[href="/cart"]')) && !document.querySelector('a[href="/admin/products"]');
      state().cart.addItem({ id: '111111111111111111111111', name: 'Fixture Tea', price: 10000, isActive: true, isAvailable: true });
      await waitFor(() => document.querySelector('a[href="/cart"]').textContent.includes('(1)'));
      result.realCartCount = state().cart.itemCount === 1;
      state().navigate('/admin/orders');
      await waitFor(() => document.querySelector('[role="alert"]'));
      result.userCannotSeeAdmin = !document.getElementById('private-admin') && document.querySelector('[role="alert"]').textContent.includes('không có quyền');
      await axiosClient.post('/test/admin');
      state().auth.retry();
      await waitFor(() => state().auth.user?.role === 'ADMIN' && document.getElementById('private-admin'));
      result.adminNavigation = Boolean(document.querySelector('a[href="/admin/products"]')) && !document.querySelector('a[href="/cart"]');
      result.activeLink = document.querySelector('a[href="/admin/orders"]').getAttribute('aria-current') === 'page';
      await axiosClient.get('/test/mode/slow');
      state().auth.retry();
      await waitFor(() => state().auth.status === 'loading');
      result.noProtectedFlash = !document.getElementById('private-admin');
      await waitFor(() => state().auth.status === 'authenticated');
      await axiosClient.get('/test/mode/503');
      state().auth.retry();
      await waitFor(() => state().auth.status === 'error');
      result.errorGuard = !document.getElementById('private-admin') && document.querySelector('[role="alert"]').textContent.includes('xác minh');
      await axiosClient.get('/test/mode/normal');
      document.querySelector('[role="alert"] button').click();
      await waitFor(() => document.getElementById('private-admin'));
      result.retryButton = state().auth.status === 'authenticated';
      const menuToggle = document.querySelector('.auth-navbar__toggle');
      if (menuToggle && getComputedStyle(menuToggle).display !== 'none') menuToggle.click();
      await waitFor(() => [...document.querySelectorAll('header button')].some((button) => button.textContent === 'Đăng xuất'));
      [...document.querySelectorAll('header button')].find((button) => button.textContent === 'Đăng xuất').click();
      await waitFor(() => state().location.pathname === '/login' && state().auth.status === 'anonymous');
      result.logoutClearsCart = state().cart.itemCount === 0 && !sessionStorage.getItem('orderManagement.authToken');
      // Leave an ADMIN layout visible for viewport/screenshots evidence.
      state().auth.login(await authApi.login({ email, password }));
      state().navigate('/admin/orders');
      await waitFor(() => document.getElementById('private-admin'));
      result.noOverflow = document.documentElement.scrollWidth <= innerWidth;
      document.body.dataset.testResult = btoa(JSON.stringify(result));
      document.body.dataset.result = 'pass';
    }
    run().catch((error) => { document.body.dataset.result = 'fail'; document.body.dataset.testError = error.message; });
  }, []);

  return <MemoryRouter initialEntries={['/orders']}><AuthProvider><CartProvider>
    <Probe />
    <Routes>
      <Route element={<UserLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/orders" element={<ProtectedRoute role="USER"><p id="private-user">USER private content</p></ProtectedRoute>} />
      </Route>
      <Route element={<ProtectedRoute role="ADMIN"><AdminLayout /></ProtectedRoute>}>
        <Route path="/admin/orders" element={<p id="private-admin">ADMIN private content</p>} />
      </Route>
    </Routes>
  </CartProvider></AuthProvider></MemoryRouter>;
}

createRoot(document.getElementById('root')).render(<Harness />);
