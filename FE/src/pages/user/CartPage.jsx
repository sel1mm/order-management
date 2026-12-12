import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../contexts/CartContext.jsx';
import OrderItemsForm from '../../components/orders/OrderItemsForm.jsx';
import OrderSummary from '../../components/orders/OrderSummary.jsx';
import './CartPage.css';

// CART-02 edits local drafts only. Product fetch/createOrder are ORD-04 work.
function CartDraft({ items, setQuantity, removeItem }) {
  const [draftItems, setDraftItems] = useState(() => items.map((item) => ({ ...item, quantity: String(item.quantity) })));
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const noteId = useId();
  const valid = draftItems.every((item) => /^[0-9]+$/.test(item.quantity)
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

  return (
    <form onSubmit={applyDraft} noValidate>
      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      <OrderItemsForm draftItems={draftItems} onChange={(next) => { setDraftItems(next); setMessage(''); }} onRemove={remove} />
      <label className="ui-field" htmlFor={noteId}>Ghi chú (tối đa 500 ký tự)</label>
      <textarea id={noteId} className="ui-input cart-page__note" value={note} maxLength={500}
        onChange={(event) => setNote(event.target.value)} />
      {valid ? <OrderSummary items={summaryItems} totalAmount={totalAmount} note={note} priceSource="preview" />
        : <p role="alert">Số lượng chưa hợp lệ. Chưa thể tính tổng dự kiến.</p>}
      <div className="cart-page__actions">
        <button type="submit" className="ui-button ui-button--secondary">Cập nhật giỏ</button>
        <button type="button" className="ui-button ui-button--primary" disabled>Gửi đơn (chưa tích hợp)</button>
      </div>
      <p>Chức năng gửi đơn và đối chiếu giá hiện tại chưa được tích hợp. Ghi chú đang là bản nháp trên trang này.</p>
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
