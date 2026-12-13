import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import App from '../../src/App.jsx';
import AuthProvider from '../../src/contexts/AuthContext.jsx';
import CartProvider from '../../src/contexts/CartContext.jsx';
import '../../src/styles/variables.css';
import '../../src/styles/global.css';
import '../../src/styles/common.css';

const root = createRoot(document.getElementById('root'));

function render(path) {
  root.render(
    <MemoryRouter key={path} initialEntries={[path]}>
      <AuthProvider><CartProvider><App /></CartProvider></AuthProvider>
    </MemoryRouter>,
  );
}

render('/');

if (new URLSearchParams(location.search).has('autorun')) {
  async function run() {
    const waitForHeading = async (expected) => {
      for (let attempt = 0; attempt < 100; attempt += 1) {
        const heading = document.querySelector('main h1');
        if (heading?.textContent.includes(expected)) return true;
        await new Promise((resolve) => setTimeout(resolve, 20));
      }
      return false;
    };

    const checks = {};
    checks.homeRoute = await waitForHeading('Thực đơn');
    render('/unknown-route');
    checks.notFoundRoute = await waitForHeading('404 — Không tìm thấy trang');
    document.body.dataset.testResult = btoa(unescape(encodeURIComponent(JSON.stringify(checks))));
    document.body.dataset.result = Object.values(checks).every(Boolean) ? 'pass' : 'fail';
  }

  run().catch(() => { document.body.dataset.result = 'fail'; });
}
