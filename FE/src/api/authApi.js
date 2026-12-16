import axiosClient from './axiosClient.js';

export async function updateProfile(input) {
  const response = await axiosClient.patch('/auth/me', input);
  return response.data.data;
}

export async function changePassword(input) {
  await axiosClient.patch('/auth/password', input);
}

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
