import { useEffect, useId, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { listProducts } from '../../api/productApi.js';
import { createOrder } from '../../api/orderApi.js';
import { useCart } from '../../contexts/CartContext.jsx';
import OrderItemsForm from '../../components/orders/OrderItemsForm.jsx';
import OrderSummary from '../../components/orders/OrderSummary.jsx';
import './CartPage.css';

function CartDraft({ items, setQuantity, removeItem, clearCart }) {
  const navigate = useNavigate();
  const [products, setProducts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [revision, setRevision] = useState(0);
  const lock = useRef(false);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    listProducts({ signal: controller.signal }).then(setProducts)
      .catch(() => { if (!controller.signal.aborted) setError('Không thể đối chiếu thực đơn. Vui lòng tải lại giá.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [revision]);
  const [draftItems, setDraftItems] = useState(() => items.map((item) => ({ ...item, quantity: String(item.quantity) })));
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const noteId = useId();
  const valid = draftItems.length > 0 && draftItems.every((item) => /^[0-9]+$/.test(item.quantity)
    && Number.isSafeInteger(Number(item.quantity)) && Number(item.quantity) >= 1 && Number(item.quantity) <= 99);
  const summaryItems = valid ? draftItems.map((item) => ({ ...item, subtotal: item.unitPrice * Number(item.quantity) })) : [];
  const totalAmount = summaryItems.reduce((sum, item) => sum + item.subtotal, 0);

  function applyDraft(event) {
    event.preventDefault();
    setMessage('');
    if (!valid || note.length > 500) {
      setError('Kiểm tra số lượng từ 1 đến 99 và ghi chú tối đa 500 ký tự.');
      return;
    }
    try {
      draftItems.forEach((item) => setQuantity(item.productId, Number(item.quantity)));
      setError('');
      setMessage('Đã cập nhật số lượng trong giỏ. Chưa gửi đơn hàng.');
    } catch (actionError) {
      setError(actionError.message);
    }
  }

  function remove(productId) {
    if (!window.confirm('Bỏ món này khỏi giỏ?')) return;
    try {
      removeItem(productId);
      setDraftItems((current) => current.filter((item) => item.productId !== productId));
      setMessage('');
    } catch (actionError) {
      setError(actionError.message);
    }
  }

  async function submitOrder() {
    if (lock.current || !valid || !products || loading) return;
    if (note.length > 500) { setError('Ghi chú tối đa 500 ký tự.'); return; }
    const current = draftItems.map((item) => ({ ...item, product: products.find((product) => product.id === item.productId) }));
    if (current.some((item) => !item.product?.isActive || !item.product.isAvailable)) {
      setError('Món không còn khả dụng. Hãy bỏ hoặc thay món trước khi gửi.'); return;
    }
    lock.current = true; setSubmitting(true); setError('');
    try {
      const order = await createOrder({
        items: draftItems.map(({ productId, quantity }) => ({ productId, quantity: Number(quantity) })),
        note, expectedTotalAmount: totalAmount,
      });
      clearCart(); navigate(`/orders/${order.id}`);
    } catch (failure) {
      if (!failure.response) setError('Chưa xác định kết quả, kiểm tra Đơn của tôi trước khi gửi lại.');
      else setError(failure.response.data?.message || 'Không thể gửi đơn. Giỏ hàng được giữ nguyên.');
      if (failure.response?.status === 409) setRevision((value) => value + 1);
    } finally { lock.current = false; setSubmitting(false); }
  }

  return (
    <form onSubmit={applyDraft} noValidate>
      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      {loading && <p role="status">Đang đối chiếu thực đơn...</p>}
      <OrderItemsForm draftItems={draftItems} products={products} disabled={submitting} onChange={(next) => { setDraftItems(next); setMessage(''); }} onRemove={remove} />
      <label className="ui-field" htmlFor={noteId}>Ghi chú (tối đa 500 ký tự)</label>
      <textarea id={noteId} className="ui-input cart-page__note" value={note} maxLength={500} disabled={submitting}
        onChange={(event) => setNote(event.target.value)} />
      {valid ? <OrderSummary items={summaryItems} totalAmount={totalAmount} note={note} priceSource="preview" />
        : <p role="alert">Số lượng chưa hợp lệ. Chưa thể tính tổng dự kiến.</p>}
      <div className="cart-page__actions">
        <button type="submit" className="ui-button ui-button--secondary" disabled={submitting}>Cập nhật giỏ</button>
        <button type="button" className="ui-button ui-button--primary" disabled={submitting || loading || !products || !valid} onClick={submitOrder}>{submitting ? 'Đang gửi...' : 'Gửi đơn'}</button>
        <button type="button" className="ui-button" disabled={loading || submitting} onClick={() => { setProducts(null); setRevision((value) => value + 1); }}>Tải lại giá</button>
        <button type="button" className="ui-button" disabled={loading || submitting || !products} onClick={() => {
          setDraftItems((current) => current.map((item) => ({ ...item, unitPrice: products.find((product) => product.id === item.productId)?.price ?? item.unitPrice })));
          setMessage('Đã cập nhật giá dự kiến. Hãy kiểm tra tổng trước khi gửi.');
        }}>Áp dụng giá hiện tại</button>
      </div>
      <p>Giá dự kiến cần được kiểm tra lại khi thực đơn thay đổi. Không tự động gửi lại đơn.</p>
      <Link to="/orders">Đơn của tôi — kiểm tra trước khi gửi lại nếu mất kết nối</Link>
    </form>
  );
}

export default function CartPage() {
  const cart = useCart();
  return (
    <div className="cart-page">
      <h1>Giỏ hàng</h1>
      <p>Giỏ chỉ lưu trong bộ nhớ; tải lại trang, đăng xuất hoặc đổi tài khoản sẽ mất giỏ.</p>
      {cart.items.length === 0 ? <p>Giỏ hàng đang trống. Hãy chọn món từ thực đơn.</p> : <CartDraft {...cart} />}
      <Link to="/">Quay lại thực đơn</Link>
    </div>
  );
}
