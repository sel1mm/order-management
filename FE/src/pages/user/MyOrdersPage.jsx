import { useRef, useState } from 'react';
import useOrderList from '../../hooks/useOrderList.js';
// PARKED BY VU: restore reorder only on explicit uncomment request.
// import ReorderPreview from '../../components/orders/ReorderPreview.jsx';
import OrderListFilters from '../../components/common/OrderListFilters.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import ActionDialog from '../../components/common/ActionDialog.jsx';
import { Link } from 'react-router-dom';
import { getMyOrders, cancelMyOrder } from '../../api/orderApi.js';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';
import { formatCurrency } from '../../utils/formatCurrency.js';
import './MyOrdersPage.css';

export default function MyOrdersPage() {
  const list = useOrderList(getMyOrders);
  const { orders, loading, error, setError, reload } = list;
  const [busy, setBusy] = useState(false);
  const [cancelTarget, setCancelTarget] = useState(null);
  // PARKED BY VU: const [reorderId, setReorderId] = useState(null);
  const lock = useRef(false);
  async function cancel(order) {
    if (lock.current) return;
    lock.current = true; setBusy(true); setError('');
    try { await cancelMyOrder(order.id, { version: order.version }); setCancelTarget(null); reload(); }
    catch (failure) { setError(failure.response?.data?.message || 'Không thể hủy đơn.'); if (failure.response?.status === 409) reload(); }
    finally { lock.current = false; setBusy(false); }
  }
  return <main className="my-orders"><h1>Đơn của tôi</h1>
    <button className="ui-button" disabled={busy || loading} onClick={() => { setError(''); reload(); }}>Làm mới</button>
    {/* PARKED BY VU: {reorderId && <ReorderPreview key={reorderId} orderId={reorderId} onClose={() => setReorderId(null)} />} */}
    {cancelTarget && <ActionDialog title="Hủy đơn hàng" busy={busy} onClose={() => setCancelTarget(null)}>
      <p>Bạn muốn hủy đơn {cancelTarget.orderCode}? Thao tác này không thể khôi phục.</p>
      {error && <p role="alert">{error}</p>}
      <div className="action-dialog__actions"><button type="button" className="ui-button" disabled={busy} onClick={() => setCancelTarget(null)}>Giữ đơn</button>
        <button type="button" className="ui-button ui-button--danger" disabled={busy} onClick={() => void cancel(cancelTarget)}>Xác nhận hủy</button></div>
    </ActionDialog>}
    <OrderListFilters id="my-orders" {...list} />
    {error && <ErrorMessage message={error} onRetry={reload} />}
    {loading ? <p role="status">Đang tải...</p> : error ? null : !orders.length ? <p>Không có đơn phù hợp. <Link to="/">Chọn món</Link></p>
      : <div className="ui-table-scroll" tabIndex={0} role="region" aria-label="Đơn của tôi"><table className="ui-table"><thead><tr>{['Mã đơn', 'Ngày tạo', 'Tổng', 'Trạng thái', 'Thao tác'].map((name) => <th key={name} scope="col">{name}</th>)}</tr></thead>
        <tbody>{orders.map((order) => <tr key={order.id}><td>{order.orderCode ?? `CU-${order.id.toUpperCase()}`}</td><td>{new Date(order.createdAt).toLocaleString('vi-VN')}</td><td>{formatCurrency(order.totalAmount)}</td><td><StatusBadge status={order.status} /></td>
          <td><Link className="ui-button ui-button--secondary" to={`/orders/${order.id}`}>Chi tiết</Link>{/* PARKED BY VU: <button className="ui-button" onClick={() => setReorderId(order.id)}>Mua lại</button> */}{order.status === 'PENDING' && <button className="ui-button ui-button--danger" disabled={busy} onClick={() => { setError(''); setCancelTarget(order); }}>Hủy đơn</button>}</td></tr>)}</tbody></table></div>}
    {!loading && !error && list.pagination && <Pagination pagination={list.pagination} onPageChange={list.setPage} />}
  </main>;
}
