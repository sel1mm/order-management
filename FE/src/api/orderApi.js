import axiosClient from './axiosClient.js';

export async function createOrder(input) {
  return (await axiosClient.post('/orders', input)).data.data;
}
export async function getMyOrders({ signal } = {}) {
  return (await axiosClient.get('/orders/my-orders', { signal })).data.data;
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
export async function getAdminOrders({ status, signal } = {}) {
  return (await axiosClient.get('/admin/orders', { params: { status }, signal })).data.data;
}
export async function getAdminOrder(id, { signal } = {}) {
  return (await axiosClient.get(`/admin/orders/${id}`, { signal })).data.data;
}
export async function updateOrderStatus(id, input) {
  return (await axiosClient.patch(`/admin/orders/${id}/status`, input)).data.data;
}
