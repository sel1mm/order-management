import axiosClient from './axiosClient.js';
export async function validateQr(token, { signal } = {}) { return (await axiosClient.get(`/tables/qr/${token}`, { signal })).data.data; }
export async function listTables({ signal } = {}) { return (await axiosClient.get('/tables', { signal })).data.data; }
export async function getTable(id, { signal } = {}) { return (await axiosClient.get(`/tables/${id}`, { signal })).data.data; }
export async function saveTable(input, id) { return (await (id ? axiosClient.patch(`/tables/${id}`, input) : axiosClient.post('/tables', input))).data.data; }
export async function setTableStatus(id, status) { return (await axiosClient.patch(`/tables/${id}/status`, { status })).data.data; }
export async function regenerateQr(id) { return (await axiosClient.post(`/tables/${id}/qr`)).data.data; }
export async function closeSession(id) { return (await axiosClient.post(`/tables/${id}/close`)).data.data; }
