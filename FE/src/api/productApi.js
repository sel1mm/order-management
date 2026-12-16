import axiosClient from './axiosClient.js';

// Paginated callers retain server metadata; legacy cart/order callers receive all products.
export async function listProductsPage({ signal, ...params } = {}) {
  const { data } = await axiosClient.get('/products', { params, signal });
  return { data: data.data, pagination: data.pagination };
}

export async function listProducts(options = {}) {
  const products = [];
  const limit = 50;
  // A finite safety bound prevents a broken endpoint from looping indefinitely.
  for (let page = 1; page <= 200; page += 1) {
    const result = await listProductsPage({ ...options, page, limit });
    products.push(...result.data);
    const pages = result.pagination?.totalPages;
    if ((Number.isFinite(pages) && page >= pages) || result.data.length < limit) return products;
  }
  throw new Error('Danh sách món quá lớn để tải đầy đủ.');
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
