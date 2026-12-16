import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { getMe } from '../api/authApi.js';
import { isCurrentAuthSession, onUnauthorized, setAuthToken } from '../api/axiosClient.js';

const AuthContext = createContext(null);
const tokenKey = 'orderManagement.authToken';

function readToken() {
  try { return sessionStorage.getItem(tokenKey); } catch { return null; }
}

function persistToken(token) {
  try {
    if (token) sessionStorage.setItem(tokenKey, token);
    else sessionStorage.removeItem(tokenKey);
  } catch {
    // Browsers can deny storage; identity remains verified only in memory.
  }
}

export default function AuthProvider({ children }) {
  const [identity, setIdentity] = useState({ user: null, status: 'loading', error: '' });
  const [attempt, setAttempt] = useState(0);
  const activeRequest = useRef(null);

  const logout = useCallback(() => {
    activeRequest.current?.abort();
    setAuthToken(null);
    persistToken(null);
    setIdentity({ user: null, status: 'anonymous', error: '' });
  }, []);

  const login = useCallback((result) => {
    if (!result?.user?.id || !['USER', 'ADMIN'].includes(result.user.role)
      || typeof result.token !== 'string' || !result.token || result.expiresIn !== 7200) {
      throw new Error('Kết quả đăng nhập không hợp lệ.');
    }
    activeRequest.current?.abort();
    setAuthToken(result.token);
    persistToken(result.token);
    setIdentity({ user: result.user, status: 'authenticated', error: '' });
  }, []);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);
  const updateUser = useCallback((user) => {
    setIdentity(current => current.status === 'authenticated' && current.user?.id === user.id
      ? { ...current, user } : current);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    activeRequest.current = controller;
    const session = setAuthToken(readToken());
    const unsubscribe = onUnauthorized((requestSession) => {
      if (isCurrentAuthSession(requestSession)) logout();
    });
    if (!session.token) {
      setIdentity({ user: null, status: 'anonymous', error: '' });
    } else {
      setIdentity({ user: null, status: 'loading', error: '' });
      getMe({ signal: controller.signal }).then((user) => {
        if (!controller.signal.aborted && isCurrentAuthSession(session)) {
          setIdentity({ user, status: 'authenticated', error: '' });
        }
      }).catch((error) => {
        if (controller.signal.aborted || !isCurrentAuthSession(session)) return;
        if (error.response?.status === 401) logout();
        else setIdentity({ user: null, status: 'error', error: 'Không thể xác minh phiên đăng nhập. Vui lòng thử lại.' });
      });
    }
    return () => { controller.abort(); unsubscribe(); };
  }, [attempt, logout]);

  return <AuthContext.Provider value={{ ...identity, login, logout, retry, updateUser }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth phải nằm trong AuthProvider.');
  return auth;
}
