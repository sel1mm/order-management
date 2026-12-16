import { useEffect, useState } from 'react';
import { getMyOrder } from '../../api/orderApi.js';
import { getProduct } from '../../api/productApi.js';
import { useCart } from '../../contexts/CartContext.jsx';
import { formatCurrency } from '../../utils/formatCurrency.js';

export default function ReorderPreview({ orderId, onClose }) {
  const { mergeItems } = useCart();
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    getMyOrder(orderId, { signal: controller.signal }).then(async (order) => {
      const result = await Promise.all(order.items.map(async (item) => {
        try {
          const product = await getProduct(item.productId, { signal: controller.signal });
          return { ...item, product, reason: product.isActive && product.isAvailable ? '' : 'Hiện không thể đặt' };
        } catch (failure) {
          if (failure.response?.status === 404) return { ...item, reason: 'Không còn được cung cấp' };
          throw failure;
        }
      }));
      if (!controller.signal.aborted) setRows(result);
    }).catch(() => { if (!controller.signal.aborted) setError('Không thể đối chiếu đơn và giá hiện tại. Hãy đóng và thử lại.'); });
    return () => controller.abort();
  }, [orderId]);
  const valid = rows?.filter((row) => !row.reason) ?? [];
  return <section className="ui-card" aria-label="Xem trước mua lại">
    <h2>Mua lại — kiểm tra trước khi thêm</h2>
    {error && <p role="alert">{error}</p>}
    {!rows && !error && <p role="status">Đang đối chiếu...</p>}
    {rows && <ul>{rows.map((row) => <li key={row.productId}>
      {row.product?.name ?? row.productName} · Số lượng cũ: {row.quantity} · Giá cũ: {formatCurrency(row.unitPrice)}
      {row.product && <> · Hiện tại: {formatCurrency(row.product.price)} · Chênh lệch: {row.product.price < row.unitPrice ? '−' : '+'}{formatCurrency(Math.abs(row.product.price - row.unitPrice))}</>}
      {' · '}{row.reason || 'Có thể đặt'}{row.note && <p>Ghi chú món: {row.note}</p>}
    </li>)}</ul>}
    <p>Tổng mua lại dự kiến: {formatCurrency(valid.reduce((sum, row) => sum + row.product.price * row.quantity, 0))}</p>
    <p>Gộp vào giỏ hiện tại; tối đa 20 món khác nhau và 99 mỗi món. Không tạo đơn mới.</p>
    <button type="button" className="ui-button ui-button--primary" disabled={!valid.length} onClick={() => {
      try { mergeItems(valid.map((row) => ({ product: row.product, quantity: row.quantity, note: row.note ?? '' }))); onClose(); }
      catch (failure) { setError(failure.message); }
    }}>Xác nhận thêm vào giỏ</button>
    <button type="button" className="ui-button" onClick={onClose}>Đóng xem trước</button>
  </section>;
}
