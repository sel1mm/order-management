import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyOrders, cancelMyOrder } from '../../api/orderApi.js';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';
import { formatCurrency } from '../../utils/formatCurrency.js';
import './MyOrdersPage.css';

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [revision, setRevision] = useState(0);
  const lock = useRef(false);
  useEffect(() => {
    const controller = new AbortController(); setLoading(true);
    getMyOrders({ signal: controller.signal }).then(setOrders)
      .catch(() => { if (!controller.signal.aborted) setError('Không thể tải đơn của tôi.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [revision]);
  async function cancel(order) {
    if (lock.current || !window.confirm(`Hủy đơn ${order.id}? Không thể khôi phục.`)) return;
    lock.current = true; setBusy(true); setError('');
    try { await cancelMyOrder(order.id, { version: order.version }); setRevision((value) => value + 1); }
    catch (failure) { setError(failure.response?.data?.message || 'Không thể hủy đơn.'); if (failure.response?.status === 409) setRevision((value) => value + 1); }
    finally { lock.current = false; setBusy(false); }
  }
  return <main className="my-orders"><h1>Đơn của tôi</h1>
    <button className="ui-button" disabled={busy || loading} onClick={() => { setError(''); setRevision((value) => value + 1); }}>Làm mới</button>
    {error && <ErrorMessage message={error} />}
    {loading ? <p role="status">Đang tải...</p> : !orders.length && !error ? <p>Chưa có đơn. <Link to="/">Chọn món</Link></p>
      : <div className="ui-table-scroll" tabIndex={0} role="region" aria-label="Đơn của tôi"><table className="ui-table"><thead><tr>{['ID đơn', 'Ngày tạo', 'Tổng', 'Trạng thái', 'Thao tác'].map((name) => <th key={name} scope="col">{name}</th>)}</tr></thead>
        <tbody>{orders.map((order) => <tr key={order.id}><td>{order.id}</td><td>{new Date(order.createdAt).toLocaleString('vi-VN')}</td><td>{formatCurrency(order.totalAmount)}</td><td><StatusBadge status={order.status} /></td>
          <td><Link to={`/orders/${order.id}`}>Chi tiết</Link>{order.status === 'PENDING' && <button className="ui-button ui-button--danger" disabled={busy} onClick={() => cancel(order)}>Hủy đơn</button>}</td></tr>)}</tbody></table></div>}
  </main>;
}
