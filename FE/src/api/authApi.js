import axiosClient from './axiosClient.js';

export async function register(input) {
  const response = await axiosClient.post('/auth/register', input);
  return response.data.data;
}

export async function login(input) {
  const response = await axiosClient.post('/auth/login', input);
  return response.data.data;
}

export async function getMe({ signal } = {}) {
  const response = await axiosClient.get('/auth/me', { signal });
  return response.data.data;
}
