import { formatCurrency } from '../../utils/formatCurrency.js';
import './OrderSummary.css';

// Snapshot totals/subtotals are supplied by the server, never repriced here.
export default function OrderSummary({ items, totalAmount, note = '', priceSource = 'snapshot' }) {
  const preview = priceSource === 'preview';
  return (
    <section className="order-summary" aria-label={preview ? 'Tổng dự kiến' : 'Chi tiết món đã đặt'}>
      <h2>{preview ? 'Tổng dự kiến' : 'Chi tiết món đã đặt'}</h2>
      {preview && <p>Giá được kiểm tra lại khi bạn gửi đơn.</p>}
      <ul>{items.map((item) => <li key={item.productId}>{item.productName} × {item.quantity}: {formatCurrency(item.subtotal)}{item.note && <p>Ghi chú món: {item.note}</p>}</li>)}</ul>
      <p><strong>{preview ? 'Tổng dự kiến' : 'Tổng tiền'}: {formatCurrency(totalAmount)}</strong></p>
      <p className="order-summary__note">Ghi chú: {note || 'Không có'}</p>
    </section>
  );
}
