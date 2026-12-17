import useOrderList from '../../hooks/useOrderList.js';
import OrderListFilters from '../../components/common/OrderListFilters.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import { Link, useSearchParams } from 'react-router-dom';
import { useCallback } from 'react';
import EmptyState from '../../components/common/EmptyState.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import { formatCurrency } from '../../utils/formatCurrency.js';
import './OrderManagementPage.css';

function formatOrderDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '—';
  }

  return new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(date);
}

// The injected loader returns the API's { data, pagination } envelope.
export default function OrderManagementPage({ loadOrders }) {
  const [searchParams] = useSearchParams();
  const tableId = searchParams.get('tableId');
  const scopedLoader = useCallback((query) => loadOrders({ ...query, ...(tableId ? { tableId } : {}) }), [loadOrders, tableId]);
  const list = useOrderList(scopedLoader);
  const { orders, loading, error, reload: reloadOrders } = list;
  const emptyMessage = Object.values(list.filters).some(Boolean)
    ? 'Không có đơn hàng phù hợp với bộ lọc.'
    : 'Chưa có đơn hàng.';

  return (
    <section className="admin-orders" aria-labelledby="admin-orders-title">
      <header className="admin-orders__header">
        <div>
          <h1 id="admin-orders-title">Quản lý đơn hàng</h1>
          <p>Tìm đơn theo mã, tên món, khách hàng, trạng thái và ngày tạo.</p>
        </div>

        <div className="admin-orders__controls">
          <button
            type="button"
            className="admin-orders__refresh"
            onClick={reloadOrders}
            disabled={loading || typeof loadOrders !== 'function'}
          >
            Làm mới
          </button>
        </div>
      </header>

      <OrderListFilters id="admin-orders" {...list} admin />
      {error ? (
        <ErrorMessage
          message={
            typeof loadOrders === 'function'
              ? error
              : 'Chưa thể tải danh sách đơn hàng. Vui lòng thử lại.'
          }
          onRetry={typeof loadOrders === 'function' ? reloadOrders : undefined}
        />
      ) : loading ? (
        <p className="admin-orders__loading" role="status" aria-live="polite">
          Đang tải đơn hàng...
        </p>
      ) : orders.length === 0 ? (
        <EmptyState message={emptyMessage} />
      ) : (
        <div
          className="admin-orders__table-scroll"
          tabIndex={0}
          aria-label="Bảng danh sách đơn hàng, có thể cuộn ngang"
        >
          <table className="admin-orders__table">
            <caption>Đơn hàng được sắp xếp từ mới nhất</caption>
            <thead>
              <tr>
                <th scope="col">Mã đơn</th>
                <th scope="col">Thời gian</th>
                <th scope="col">Khách hàng</th>
                <th scope="col">Số dòng món</th>
                <th scope="col">Tổng tiền</th>
                <th scope="col">Trạng thái</th>
                <th scope="col">Chi tiết</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="admin-orders__id">{order.orderCode ?? `CU-${order.id.toUpperCase()}`}</td>
                  <td>{formatOrderDate(order.createdAt)}</td>
                  <td>
                    <small className="ui-eyebrow">{order.customerType === 'GUEST' ? 'Khách vãng lai' : 'Có tài khoản'}</small>
                    <span className="admin-orders__customer-name">
                      {order.customerType === 'GUEST' ? 'Khách vãng lai' : order.customer?.name || '—'}
                    </span>
                    {order.customer?.email && (
                      <span className="admin-orders__customer-email">
                        {order.customer.email}
                      </span>
                    )}
                  </td>
                  <td>{Array.isArray(order.items) ? order.items.length : 0}</td>
                  <td>{formatCurrency(order.totalAmount)}</td>
                  <td><StatusBadge status={order.status} /></td>
                  <td>
                    <Link
                      className="admin-orders__detail-link"
                      to={`/admin/orders/${encodeURIComponent(order.id)}`}
                    >
                      Xem chi tiết
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!loading && !error && list.pagination && <Pagination pagination={list.pagination} onPageChange={list.setPage} />}
    </section>
  );
}
