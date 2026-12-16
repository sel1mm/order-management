import axiosClient from './axiosClient.js';

export async function createOrder(input, idempotencyKey) {
  return (await axiosClient.post('/orders', input, { headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {} })).data.data;
}
export async function createGuestOrder(input, idempotencyKey, token) {
  return (await axiosClient.post('/orders/guest', input, { headers: { 'Idempotency-Key': idempotencyKey, 'Guest-Order-Token': token } })).data.data;
}
export async function getGuestOrder(id, token, { signal } = {}) {
  return (await axiosClient.get(`/orders/guest/${id}`, { signal, headers: { 'Guest-Order-Token': token } })).data.data;
}
export async function getMyOrderStatistics({ signal, ...params } = {}) {
  return (await axiosClient.get('/orders/my-orders/statistics', { params, signal })).data.data;
}
export async function getMyOrders({ signal, ...params } = {}) {
  return (await axiosClient.get('/orders/my-orders', { params, signal })).data;
}
export async function getMyOrder(id, { signal } = {}) {
  return (await axiosClient.get(`/orders/my-orders/${id}`, { signal })).data.data;
}
export async function updateMyOrder(id, input) {
  return (await axiosClient.patch(`/orders/my-orders/${id}`, input)).data.data;
}
export async function cancelMyOrder(id, input) {
  return (await axiosClient.patch(`/orders/my-orders/${id}/cancel`, input)).data.data;
}
export async function getAdminOrders({ signal, ...params } = {}) {
  return (await axiosClient.get('/admin/orders', { params, signal })).data;
}
export async function getAdminOrder(id, { signal } = {}) {
  return (await axiosClient.get(`/admin/orders/${id}`, { signal })).data.data;
}
export async function updateOrderStatus(id, input) {
  return (await axiosClient.patch(`/admin/orders/${id}/status`, input)).data.data;
}
