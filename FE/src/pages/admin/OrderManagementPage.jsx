import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import EmptyState from '../../components/common/EmptyState.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import {
  ORDER_STATUSES,
  ORDER_STATUS_PRESENTATION,
} from '../../constants/orderStatus.js';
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

/**
 * `loadOrders` follows getAdminOrders({ status, signal }) and returns AO[].
 * Injecting it keeps this UI testable with fixtures without pretending an API
 * exists before ADM-03 supplies the real client.
 */
export default function OrderManagementPage({ loadOrders }) {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    if (typeof loadOrders !== 'function') {
      setLoading(false);
      setError(true);
      return () => {
        active = false;
        controller.abort();
      };
    }

    setLoading(true);
    setError(false);

    Promise.resolve()
      .then(() => loadOrders({
        ...(statusFilter ? { status: statusFilter } : {}),
        signal: controller.signal,
      }))
      .then((result) => {
        if (!Array.isArray(result)) {
          throw new TypeError('Order list response must be an array.');
        }

        if (active) {
          setOrders(result);
        }
      })
      .catch(() => {
        if (active && !controller.signal.aborted) {
          setOrders([]);
          setError(true);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [loadOrders, statusFilter, refreshKey]);

  function handleStatusChange(event) {
    const nextStatus = event.target.value;
    setStatusFilter(ORDER_STATUSES.includes(nextStatus) ? nextStatus : '');
  }

  function reloadOrders() {
    setRefreshKey((current) => current + 1);
  }

  const emptyMessage = statusFilter
    ? `Không có đơn hàng ở trạng thái ${ORDER_STATUS_PRESENTATION[statusFilter].label}.`
    : 'Chưa có đơn hàng.';

  return (
    <section className="admin-orders" aria-labelledby="admin-orders-title">
      <header className="admin-orders__header">
        <div>
          <h1 id="admin-orders-title">Quản lý đơn hàng</h1>
          <p>Xem đơn mới nhất và lọc theo trạng thái.</p>
        </div>

        <div className="admin-orders__controls">
          <div className="admin-orders__field">
            <label htmlFor="admin-orders-status">Trạng thái</label>
            <select
              id="admin-orders-status"
              value={statusFilter}
              onChange={handleStatusChange}
              disabled={loading || typeof loadOrders !== 'function'}
            >
              <option value="">Tất cả trạng thái</option>
              {ORDER_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {ORDER_STATUS_PRESENTATION[status].label}
                </option>
              ))}
            </select>
          </div>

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

      {error ? (
        <ErrorMessage
          message={
            typeof loadOrders === 'function'
              ? 'Không thể tải danh sách đơn hàng. Vui lòng thử lại.'
              : 'Danh sách đơn hàng chưa được kết nối với API.'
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
                  <td className="admin-orders__id">{order.id}</td>
                  <td>{formatOrderDate(order.createdAt)}</td>
                  <td>
                    <span className="admin-orders__customer-name">
                      {order.customer?.name || '—'}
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
    </section>
  );
}
