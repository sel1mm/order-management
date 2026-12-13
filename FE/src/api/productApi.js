import axiosClient from './axiosClient.js';

export async function listProducts({ category, includeInactive, signal } = {}) {
  return (await axiosClient.get('/products', { params: { category, includeInactive }, signal })).data.data;
}
export async function getProduct(id, { signal } = {}) {
  return (await axiosClient.get(`/products/${id}`, { signal })).data.data;
}
export async function createProduct(input) {
  return (await axiosClient.post('/products', input)).data.data;
}
export async function updateProduct(id, input) {
  return (await axiosClient.patch(`/products/${id}`, input)).data.data;
}
export async function deleteProduct(id) {
  await axiosClient.delete(`/products/${id}`);
}
