import './OrderTimeline.css';

const terminalLabels = { CONFIRMED: 'Cửa hàng đã xác nhận', CANCELLED: 'Đơn hàng đã bị hủy', REJECTED: 'Cửa hàng đã từ chối' };
export default function OrderTimeline({ order }) {
  return <section className="order-timeline" aria-label="Tiến trình đơn hàng">
    <h2>Tiến trình đơn hàng</h2>
    <ol>
      <li>Đơn hàng đã được tạo{order.createdAt && <time dateTime={order.createdAt}> — {new Date(order.createdAt).toLocaleString('vi-VN')}</time>}</li>
      <li aria-current={order.status === 'PENDING' ? 'step' : undefined}>{order.status === 'PENDING' ? 'Đang chờ cửa hàng xác nhận' : 'Chờ xác nhận'}</li>
      {terminalLabels[order.status] && <li aria-current="step">{terminalLabels[order.status]}</li>}
    </ol>
    {order.updatedAt && <p>Cập nhật lần cuối: {new Date(order.updatedAt).toLocaleString('vi-VN')}</p>}
    <small>Trạng thái đơn không thay thế xác nhận thanh toán.</small>
  </section>;
}
