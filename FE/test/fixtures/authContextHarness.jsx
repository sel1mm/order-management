import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { randomLabel } from 'auth-test-label';
import AuthProvider, { useAuth } from '../../src/contexts/AuthContext.jsx';
import * as authApi from '../../src/api/authApi.js';
import axiosClient, { getAuthSession } from '../../src/api/axiosClient.js';

function Probe() {
  const auth = useAuth();
  window.authState = auth;
  return <p id="auth-state">{auth.status}</p>;
}

function Harness() {
  useEffect(() => {
    const waitFor = async (check) => {
      for (let attempt = 0; attempt < 200; attempt += 1) {
        if (await check()) return;
        await new Promise((resolve) => setTimeout(resolve, 20));
      }
      throw new Error('Auth context fixture timed out');
    };
    async function run() {
      const result = {};
      await waitFor(() => window.authState?.status === 'anonymous');
      result.initialAnonymous = window.authState.user === null;
      const password = '  valid fixture password  ';
      const email = `client-${randomLabel}@example.test`;
      const user = await authApi.register({ name: 'Client User', email, password });
      result.registerUser = Boolean(user.id) && user.role === 'USER' && !user.passwordHash;
      const first = await authApi.login({ email, password });
      window.authState.login(first);
      await waitFor(() => window.authState.status === 'authenticated');
      result.loginAndHeader = window.authState.user.id === user.id && Boolean(axiosClient.defaults.headers.common.Authorization)
        && sessionStorage.getItem('orderManagement.authToken') === first.token;
      const me = await authApi.getMe();
      result.realMe = me.id === user.id;
      await axiosClient.get('/test/forbidden').catch(() => null);
      result.forbiddenKeepsSession = window.authState.status === 'authenticated' && Boolean(getAuthSession().token);
      await axiosClient.get('/test/mode/503');
      window.authState.retry();
      await waitFor(() => window.authState.status === 'error');
      result.serverRetryKeepsToken = window.authState.user === null && sessionStorage.getItem('orderManagement.authToken') === first.token;
      await axiosClient.get('/test/mode/network');
      window.authState.retry();
      await waitFor(() => window.authState.status === 'error');
      result.networkKeepsToken = window.authState.user === null && Boolean(getAuthSession().token);
      await axiosClient.get('/test/mode/normal');
      window.authState.retry();
      await waitFor(() => window.authState.status === 'authenticated');
      result.retryRecovers = window.authState.user.id === user.id;
      const late = axiosClient.get('/test/late401').catch(() => null);
      await waitFor(async () => (await axiosClient.get('/test/late-ready')).data.ready);
      const secondEmail = `client2-${randomLabel}@example.test`;
      const secondUser = await authApi.register({ name: 'Second User', email: secondEmail, password });
      const second = await authApi.login({ email: secondEmail, password });
      window.authState.login(second);
      await waitFor(() => window.authState.user?.id === secondUser.id);
      await axiosClient.get('/test/release');
      await late;
      result.old401DoesNotLogout = window.authState.status === 'authenticated' && window.authState.user.id === secondUser.id
        && sessionStorage.getItem('orderManagement.authToken') === second.token;
      await axiosClient.get('/test/mode/401');
      window.authState.retry();
      await waitFor(() => window.authState.status === 'anonymous');
      result.current401Clears = window.authState.user === null && !getAuthSession().token
        && !sessionStorage.getItem('orderManagement.authToken') && !axiosClient.defaults.headers.common.Authorization;
      await axiosClient.get('/test/mode/normal');
      window.authState.login(second);
      await waitFor(() => window.authState.status === 'authenticated');
      window.authState.logout();
      await waitFor(() => window.authState.status === 'anonymous');
      result.logoutClears = !getAuthSession().token && !sessionStorage.getItem('orderManagement.authToken');
      document.body.dataset.testResult = btoa(JSON.stringify(result));
      document.body.dataset.result = 'pass';
    }
    run().catch((error) => { document.body.dataset.result = 'fail'; document.body.dataset.testError = error.message; });
  }, []);
  return <StrictMode><AuthProvider><Probe /></AuthProvider></StrictMode>;
}

createRoot(document.getElementById('root')).render(<Harness />);
