import axiosClient from './axiosClient.js';

export async function previewVoucher(code, subtotal) {
  return (await axiosClient.post('/vouchers/validate', { code, subtotal })).data.data;
}
export async function getVouchers({ signal } = {}) {
  return (await axiosClient.get('/vouchers', { signal })).data.data;
}
export async function createVoucher(input) {
  return (await axiosClient.post('/vouchers', input)).data.data;
}
export async function updateVoucher(id, input) {
  return (await axiosClient.patch(`/vouchers/${id}`, input)).data.data;
}
export async function deleteVoucher(id) {
  await axiosClient.delete(`/vouchers/${id}`);
}
