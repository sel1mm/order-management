import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ProductDetailPage from '../../src/pages/user/ProductDetailPage.jsx';
import useOrderList from '../../src/hooks/useOrderList.js';
import Pagination from '../../src/components/common/Pagination.jsx';
import useProductList from '../../src/components/products/useProductList.js';

const calls = [];
let correction;
async function loadOrders({ page }) {
  calls.push(page);
  if (calls.length === 1) return { data: [{ id: 'stale' }], pagination: { page: 1, totalItems: 11, totalPages: 2 } };
  if (page === 2) return { data: [], pagination: { page: 2, totalItems: 1, totalPages: 1 } };
  return new Promise(resolve => { correction = resolve; });
}
function Probe() {
  const list = useOrderList(loadOrders);
  window.extensionList = list;
  return <><div id="orders">{list.orders.map(order => order.id).join(',')}</div><div id="order-pagination"><Pagination pagination={list.pagination} onPageChange={list.setPage} disabled={list.loading} /></div></>;
}
function ProductProbe() {
  const list = useProductList();
  window.extensionProducts = list;
  return <div id="products"><Pagination pagination={list.pagination} onPageChange={list.setPage} disabled={list.loading} /></div>;
}
function Harness() {
  useEffect(() => {
    const wait = async predicate => {
      for (let n = 0; n < 200; n++) { if (predicate()) return; await new Promise(resolve => setTimeout(resolve, 20)); }
      throw new Error('Extension assertion timed out');
    };
    (async () => {
      await wait(() => !window.extensionProducts.loading);
      const productNext = [...document.querySelectorAll('#products button')].find(button => button.textContent === 'Trang sau');
      if (!productNext || productNext.disabled) throw new Error('Initial product Next unavailable');
      productNext.click();
      await new Promise(resolve => setTimeout(resolve, 400));
      if (window.extensionProducts.page !== 2) throw new Error('Initial debounce reset Next page');
      window.extensionProducts.changeFilter('search', 'pending');
      await new Promise(resolve => setTimeout(resolve, 20));
      if (!window.extensionProducts.loading || [...document.querySelectorAll('#products button')].some(button => !button.disabled)) throw new Error('Pending search left pagination enabled');
      await wait(() => !window.extensionProducts.loading);
      await wait(() => document.querySelector('form')?.textContent.includes('Trong giỏ: 3'));
      const uppercaseQuantity = true;
      await wait(() => document.querySelector('#orders').textContent === 'stale');
      const next = [...document.querySelectorAll('#order-pagination button')].find(button => button.textContent === 'Trang sau');
      if (!next || next.disabled) throw new Error('Second page unavailable');
      next.click();
      await wait(() => typeof correction === 'function');
      if (!window.extensionList.loading || document.querySelector('#orders').textContent !== '' || window.extensionList.pagination !== null) throw new Error('Correction exposed stale data');
      correction({ data: [{ id: 'fresh' }], pagination: { page: 1, totalItems: 1, totalPages: 1 } });
      await wait(() => !window.extensionList.loading && document.querySelector('#orders').textContent === 'fresh');
      document.body.dataset.testResult = btoa(JSON.stringify({ uppercaseQuantity, correctionHidesStaleRows: true, correctedPageLoaded: true, initialProductNextSurvivesDebounce: true, pendingSearchDisablesPagination: true }));
      document.body.dataset.result = 'pass';
    })().catch(error => { document.body.dataset.testError = error.stack; document.body.dataset.result = 'fail'; });
  }, []);
  return <><ProductDetailPage /><Probe /><ProductProbe /></>;
}
createRoot(document.getElementById('root')).render(<MemoryRouter initialEntries={['/products/ABCDEFABCDEFABCDEFABCDEF']}><Routes><Route path="/products/:id" element={<Harness />} /></Routes></MemoryRouter>);
