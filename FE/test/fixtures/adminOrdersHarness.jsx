import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import OrderManagementPage from '../../src/pages/admin/OrderManagementPage.jsx';

const orders = [
  {
    id: 'order-newest',
    createdAt: '2026-12-12T10:00:00.000Z',
    customer: { id: 'user-1', name: 'Nguyễn An', email: 'an@example.test' },
    items: [{ productId: 'product-1' }],
    totalAmount: 12000,
    status: 'PENDING',
  },
  {
    id: 'order-older',
    createdAt: '2026-12-12T09:00:00.000Z',
    customer: { id: 'user-2', name: 'Trần Bình', email: 'binh@example.test' },
    items: [{ productId: 'product-2' }, { productId: 'product-3' }],
    totalAmount: 25000,
    status: 'CONFIRMED',
  },
];

function Harness() {
  const [unused, setUnused] = useState(0);

  async function loadOrders({ status, signal }) {
    window.adminOrderCalls.push({ status: status ?? null, signalAborted: signal.aborted });

    if (window.failNextAdminOrderLoad) {
      window.failNextAdminOrderLoad = false;
      throw new Error('private backend detail');
    }

    if (status === 'REJECTED') {
      return new Promise((resolve) => {
        window.resolveAdminOrderLoad = resolve;
      });
    }

    const data = status ? orders.filter((order) => order.status === status) : orders;
    return { data, pagination: { page: 1, limit: 10, totalItems: data.length, totalPages: 1 } };
  }

  return (
    <MemoryRouter>
      <OrderManagementPage loadOrders={loadOrders} />
      <button type="button" onClick={() => setUnused((value) => value + 1)}>
        Refresh harness {unused}
      </button>
    </MemoryRouter>
  );
}

window.adminOrderCalls = [];
createRoot(document.getElementById('root')).render(<Harness />);

async function waitFor(predicate, label) {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (predicate()) return;
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  throw new Error(`Timed out waiting for ${label}`);
}

async function runChecks() {
  await waitFor(() => document.querySelectorAll('.admin-orders tbody tr').length === 2, 'initial order list');
  const initialRows = [...document.querySelectorAll('.admin-orders tbody tr')];
  const initialChecks = {
    newestFirst: initialRows[0].textContent.includes('CU-ORDER-NEWEST'),
    customerProjection: document.querySelector('.admin-orders__customer-email')?.textContent === 'an@example.test',
    statusBadge: initialRows[0].textContent.includes('Chờ xác nhận'),
    amount: initialRows[0].textContent.includes('12.000'),
    detailLink: initialRows[0].querySelector('a')?.getAttribute('href') === '/admin/orders/order-newest',
    unfilteredCall: window.adminOrderCalls[0]?.status === null,
  };

  const filter = document.querySelector('#admin-orders-status');
  const setFilter = (value) => {
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(filter, value);
    filter.dispatchEvent(new Event('change', { bubbles: true }));
  };

  setFilter('PENDING');
  await waitFor(() => document.querySelectorAll('.admin-orders tbody tr').length === 1
    && document.querySelector('.admin-orders tbody tr')?.textContent.includes('CU-ORDER-NEWEST'), 'status filter');
  const filterCall = window.adminOrderCalls.at(-1)?.status === 'PENDING';

  setFilter('REJECTED');
  await waitFor(() => document.querySelector('[role="status"]')?.textContent.includes('Đang tải'), 'loading state');
  const controlsDisabledDuringLoad = document.querySelector('.admin-orders__refresh').disabled
    && document.querySelector('.admin-orders tbody tr') === null;
  await waitFor(() => typeof window.resolveAdminOrderLoad === 'function', 'debounced request');
  window.resolveAdminOrderLoad({ data: [], pagination: { page: 1, limit: 10, totalItems: 0, totalPages: 0 } });
  await waitFor(() => document.querySelector('.ui-empty-state')?.textContent.includes('phù hợp với bộ lọc'), 'filtered empty state');
  const filteredEmptyState = document.querySelector('.admin-orders tbody tr') === null;

  setFilter('');
  await waitFor(() => document.querySelectorAll('.admin-orders tbody tr').length === 2, 'unfiltered list');
  window.failNextAdminOrderLoad = true;
  document.querySelector('.admin-orders__refresh').click();
  await waitFor(() => document.querySelector('[role="alert"]') !== null, 'error state');
  const errorIsSanitized = !document.querySelector('[role="alert"]').textContent.includes('private backend detail');
  document.querySelector('.ui-error-message__retry').click();
  await waitFor(() => document.querySelectorAll('.admin-orders tbody tr').length === 2, 'retry recovery');

  const scrollRegion = document.querySelector('.admin-orders__table-scroll');
  const result = {
    ...initialChecks,
    filterCall,
    controlsDisabledDuringLoad,
    filteredEmptyState,
    errorIsSanitized,
    retryRecovery: document.querySelectorAll('.admin-orders tbody tr').length === 2,
    tableRegionFocusable: scrollRegion.tabIndex === 0,
    horizontalTableScroll: window.innerWidth >= 640 || scrollRegion.scrollWidth > scrollRegion.clientWidth,
    noPageOverflow: document.documentElement.scrollWidth <= window.innerWidth,
  };
  document.body.dataset.result = 'pass';
  document.body.dataset.testResult = btoa(unescape(encodeURIComponent(JSON.stringify(result))));
}

runChecks().catch((error) => {
  document.body.dataset.result = 'fail';
  document.body.dataset.testError = String(error.message);
});
