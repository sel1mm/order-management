import { createRoot } from 'react-dom/client';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import LoginPage from '../../src/pages/auth/LoginPage.jsx';
import RegisterPage from '../../src/pages/auth/RegisterPage.jsx';
import '../../src/styles/variables.css';
import '../../src/styles/global.css';
import '../../src/styles/common.css';

// Explicit callback fixture. No HTTP, session or account is created by this harness.
window.authFixture = { calls: [], mode: 'reject', status: 401, role: 'USER', user: null };
const fixture = window.authFixture;
async function submit(input) {
  fixture.calls.push(input);
  if (fixture.mode === 'pending') await new Promise((resolve) => { fixture.release = resolve; });
  if (fixture.mode === 'reject') throw { response: { status: fixture.status }, message: 'private server details' };
  return { user: { role: fixture.role } };
}
function Location() {
  const location = useLocation();
  return <output id="fixture-location" hidden>{JSON.stringify(location)}</output>;
}
const root = createRoot(document.getElementById('root'));
fixture.render = (path = '/login', returnTo = '/') => root.render(
  <MemoryRouter key={`${path}-${Date.now()}`} initialEntries={[{ pathname: path, state: { returnTo } }]}>
    <div className="app-container">
      <Routes>
        <Route path="/login" element={<LoginPage onSubmit={submit} user={fixture.user} />} />
        <Route path="/register" element={<RegisterPage onSubmit={submit} user={fixture.user} />} />
        <Route path="*" element={<h1>Fixture destination</h1>} />
      </Routes>
      <Location />
    </div>
  </MemoryRouter>,
);
fixture.render();

if (new URLSearchParams(location.search).has('autorun')) {
  async function run() {
    const waitFor = async (check) => {
      for (let attempt = 0; attempt < 100; attempt += 1) {
        if (check()) return;
        await new Promise((resolve) => setTimeout(resolve, 15));
      }
      throw new Error('Fixture condition timed out');
    };
    const set = async (name, value) => {
      const input = document.querySelector(`input[name="${name}"]`);
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise((resolve) => setTimeout(resolve, 10));
    };
    const submitForm = () => document.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    const render = async (path, returnTo) => {
      fixture.render(path, returnTo);
      await new Promise((resolve) => setTimeout(resolve, 30));
      await waitFor(() => document.querySelector('form'));
    };
    const path = () => JSON.parse(document.getElementById('fixture-location').textContent).pathname;
    const result = {};
    await waitFor(() => document.querySelector('form'));
    submitForm();
    await waitFor(() => document.querySelectorAll('[aria-invalid="true"]').length === 2);
    result.loginRequired = fixture.calls.length === 0 && document.activeElement.name === 'email';
    await set('email', ' AN@Example.test ');
    await set('password', '漢'.repeat(25));
    submitForm();
    await waitFor(() => document.getElementById('login-password-error'));
    result.byteLimit = fixture.calls.length === 0;
    await set('password', 'Abcdef123!');
    fixture.mode = 'pending';
    submitForm();
    submitForm();
    await waitFor(() => document.querySelector('button').disabled);
    result.singleSubmit = fixture.calls.length === 1 && document.querySelectorAll('input:disabled').length === 2;
    result.normalizedLogin = JSON.stringify(fixture.calls[0]) === JSON.stringify({ email: 'an@example.test', password: 'Abcdef123!' });
    fixture.mode = 'reject';
    fixture.release();
    await waitFor(() => document.querySelector('[role="alert"]'));
    result.loginError = document.querySelector('[role="alert"]').textContent === 'Email hoặc mật khẩu không đúng.'
      && document.querySelector('[name="password"]').value === 'Abcdef123!'
      && !document.getElementById('root').textContent.includes('private server details');
    await render('/register');
    submitForm();
    await waitFor(() => document.getElementById('register-name-error'));
    result.registerRequired = document.querySelectorAll('[aria-invalid="true"]').length === 4;
    await set('name', ' Nguyễn An ');
    await set('email', ' AN@Example.test ');
    await set('password', 'é'.repeat(36));
    await set('confirmPassword', 'wrong');
    const before = fixture.calls.length;
    submitForm();
    await waitFor(() => document.getElementById('register-confirmPassword-error'));
    result.confirmMismatch = fixture.calls.length === before;
    await set('confirmPassword', 'é'.repeat(36));
    fixture.status = 409;
    submitForm();
    await waitFor(() => document.querySelector('[role="alert"]'));
    result.registerConflict = document.querySelector('[role="alert"]').textContent === 'Email đã được sử dụng.'
      && document.querySelector('[name="name"]').value === ' Nguyễn An ';
    result.normalizedRegister = JSON.stringify(fixture.calls.at(-1)) === JSON.stringify({ name: 'Nguyễn An', email: 'an@example.test', password: 'é'.repeat(36) });
    fixture.mode = 'success';
    submitForm();
    await waitFor(() => path() === '/login');
    result.registrationSuccess = document.querySelector('[role="status"]').textContent.includes('Đăng ký thành công')
      && document.querySelector('[name="password"]').value === '';
    await render('/login', 'https://untrusted.example');
    await set('email', 'a@example.test');
    await set('password', 'ValidPassword123!');
    submitForm();
    await waitFor(() => path() === '/');
    result.safeReturnTo = path() === '/';
    await render('/login', '/orders');
    await set('email', 'a@example.test');
    await set('password', 'ValidPassword123!');
    submitForm();
    await waitFor(() => path() === '/orders');
    result.userReturnTo = path() === '/orders';
    fixture.role = 'ADMIN';
    await render('/login', '/cart');
    await set('email', 'a@example.test');
    await set('password', 'ValidPassword123!');
    submitForm();
    await waitFor(() => path() === '/admin/orders');
    result.adminDestination = path() === '/admin/orders';
    await render('/register');
    result.labels = [...document.querySelectorAll('input')].every((input) => input.labels.length === 1);
    result.passwordHidden = [...document.querySelectorAll('[autocomplete="new-password"]')].every((input) => input.type === 'password');
    result.noOverflow = document.documentElement.scrollWidth <= innerWidth;
    document.body.dataset.testResult = btoa(unescape(encodeURIComponent(JSON.stringify(result))));
    document.body.dataset.result = 'pass';
  }
  run().catch((error) => {
    document.body.dataset.testError = error.message;
    document.body.dataset.result = 'fail';
  });
}
