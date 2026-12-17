import { useCallback, useEffect, useState } from 'react';
import useOrderPolling from '../../hooks/useOrderPolling.js';
import { Link, useParams } from 'react-router-dom';
import { getGuestOrder } from '../../api/orderApi.js';
import { readGuestToken } from '../../contexts/guestOrderStorage.js';
import OrderCode from '../../components/common/OrderCode.jsx';
import AddMoreButton from '../../components/orders/AddMoreButton.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import OrderSummary from '../../components/orders/OrderSummary.jsx';
import OrderTimeline from '../../components/orders/OrderTimeline.jsx';

export default function GuestOrderPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const loadOrder = useCallback((orderId, options) => getGuestOrder(orderId, readGuestToken(orderId), options), []);
  const tracking = useOrderPolling({ enabled: order?.id === id && order.status === 'PENDING', id, identity: 'guest', onOrder: setOrder, loadOrder });
  useEffect(() => {
    const controller = new AbortController();
    setOrder(null); setError('');
    async function refresh() {
      try {
        const next = await getGuestOrder(id, readGuestToken(id), { signal: controller.signal });
        if (controller.signal.aborted) return;
        setOrder(next); setError('');
      } catch (failure) {
        if (!controller.signal.aborted) setError(failure.response?.status === 404
          ? 'Không thể mở đơn này. Hãy dùng trình duyệt đã đặt món và giữ lại dữ liệu duyệt web.'
          : 'Chưa thể cập nhật đơn. Vui lòng thử lại.');
      }
    }
    refresh();
    return () => controller.abort();
  }, [id, revision]);
  return <main className="app-container">
    <h1>Đơn hàng của bạn</h1>
    <p>Đơn của bạn đã được gửi đến cửa hàng. Giữ trang này để theo dõi xác nhận.</p>
    {error && <p role="alert">{error}</p>}
    {tracking.error && <p role="status">{tracking.error}</p>}
    {!order && !error && <p role="status">Đang tải đơn...</p>}
    <button type="button" className="ui-button" onClick={() => setRevision((value) => value + 1)}>Cập nhật trạng thái</button>
    {order && <><OrderCode code={order.orderCode} /><StatusBadge status={order.status} />
      <p>Ngày đặt: {new Date(order.createdAt).toLocaleString('vi-VN')}</p>
      <OrderSummary items={order.items} totalAmount={order.totalAmount} note={order.note} />
      <OrderTimeline order={order} />
    </>}
    {order?.tableId ? <AddMoreButton order={order} /> : <Link className="ui-button" to="/">Thêm món</Link>}
  </main>;
}
