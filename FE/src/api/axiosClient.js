import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL;

if (!baseURL) {
  throw new Error('Thiếu VITE_API_BASE_URL. Hãy sao chép .env.example thành .env và khởi động lại FE.');
}

const axiosClient = axios.create({
  baseURL,
  timeout: 10000,
});

let token = null;
let generation = 0;
let unauthorizedHandler = null;

export function setAuthToken(value) {
  token = value || null;
  generation += 1;
  if (token) axiosClient.defaults.headers.common.Authorization = `Bearer ${token}`;
  else delete axiosClient.defaults.headers.common.Authorization;
  return getAuthSession();
}

export function getAuthSession() {
  return { token, generation };
}

export function isCurrentAuthSession(session) {
  return session?.token === token && session?.generation === generation;
}

export function onUnauthorized(handler) {
  unauthorizedHandler = handler;
  return () => { if (unauthorizedHandler === handler) unauthorizedHandler = null; };
}

axiosClient.interceptors.request.use((config) => {
  config.authSession = getAuthSession();
  if (token) config.headers.set('Authorization', `Bearer ${token}`);
  else config.headers.delete('Authorization');
  return config;
});

// One response interceptor for all modules. No automatic retries or data unwrap.
axiosClient.interceptors.response.use((response) => response, (error) => {
  const session = error.config?.authSession;
  if (error.response?.status === 401 && session?.token && isCurrentAuthSession(session)) {
    unauthorizedHandler?.(session);
  }
  return Promise.reject(error);
});

export default axiosClient;
