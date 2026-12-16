import { useEffect, useId, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getProduct } from '../../api/productApi.js';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { readAttempt, saveAttempt, clearAttempt } from '../../contexts/checkoutAttemptStorage.js';
import { createOrder } from '../../api/orderApi.js';
import { useCart } from '../../contexts/CartContext.jsx';
import OrderItemsForm from '../../components/orders/OrderItemsForm.jsx';
import OrderSummary from '../../components/orders/OrderSummary.jsx';
import './CartPage.css';

function CartDraft({ items, setQuantity, removeItem, completeCheckout }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [attempt, setAttempt] = useState(() => readAttempt(user.id));
  const [storageUnavailable] = useState(() => {
    try { localStorage.getItem(`order-management:checkout:v1:${user.id}`); return false; } catch { return true; }
  });
  useEffect(() => {
    const syncAttempt = (event) => {
      if (event.key === `order-management:checkout:v1:${user.id}` && !lock.current) setAttempt(readAttempt(user.id));
    };
    window.addEventListener('storage', syncAttempt);
    return () => window.removeEventListener('storage', syncAttempt);
  }, [user.id]);
  const [recoveryWarning, setRecoveryWarning] = useState('');
  const itemIds = items.map((item) => item.productId).sort().join(',');
  const [products, setProducts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [revision, setRevision] = useState(0);
  const lock = useRef(false);
  const active = useRef(true);
  useEffect(() => { active.current = true; return () => { active.current = false; }; }, []);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    Promise.all(itemIds.split(',').filter(Boolean).map(async (id) => {
      try { return await getProduct(id, { signal: controller.signal }); }
      catch (failure) { if (failure.response?.status === 404) return null; throw failure; }
    })).then((result) => { if (!controller.signal.aborted) setProducts(result.filter(Boolean)); })
      .catch(() => { if (!controller.signal.aborted) setError('Không thể đối chiếu thực đơn. Vui lòng tải lại giá.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [revision, itemIds]);
  const [draftItems, setDraftItems] = useState(() => items.map((item) => ({ ...item, quantity: String(item.quantity) })));
  useEffect(() => {
    setDraftItems(items.map((item) => ({ ...item, quantity: String(item.quantity) })));
  }, [items]);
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
    if (lock.current || !valid || !products || loading || attempt) {
      if (attempt) setError('Chưa xác định được kết quả đặt hàng. Hãy dùng Thử lại cùng yêu cầu.');
      return;
    }
    if (note.length > 500) { setError('Ghi chú tối đa 500 ký tự.'); return; }
    const current = draftItems.map((item) => ({ ...item, product: products.find((product) => product.id === item.productId) }));
    if (current.some((item) => !item.product?.isActive || !item.product.isAvailable)) {
      setError('Món không còn khả dụng. Hãy bỏ hoặc thay món trước khi gửi.'); return;
    }
    if (current.some((item) => item.unitPrice !== item.product.price)) {
      setError('Giá đã thay đổi. Kiểm tra và bấm Áp dụng giá hiện tại trước khi gửi.'); return;
    }
    const existingAttempt = readAttempt(user.id);
    if (existingAttempt) { setAttempt(existingAttempt); setError('Có yêu cầu chưa xác định; kiểm tra recovery trước khi đặt mới.'); return; }
    const next = { version: 1, idempotencyKey: crypto.randomUUID(), createdAt: Date.now(), payload: {
      items: draftItems.map(({ productId, quantity }) => ({ productId, quantity: Number(quantity) })),
      note: note.trim(), expectedTotalAmount: totalAmount,
    } };
    setAttempt(next);
    if (!saveAttempt(user.id, next)) setRecoveryWarning('Không thể lưu recovery. Không đóng hoặc reload trang khi chưa xác định kết quả.');
    await sendAttempt(next);
  }

  async function sendAttempt(saved) {
    if (lock.current) return;
    lock.current = true; setSubmitting(true); setError('');
    try {
      const order = await createOrder(saved.payload, saved.idempotencyKey);
      if (!active.current) return;
      clearAttempt(user.id); setAttempt(null);
      completeCheckout(saved.payload.items); navigate(`/orders/${order.id}`);
    } catch (failure) {
      if (!active.current) return;
      const status = failure.response?.status;
      if (!status || status >= 500) setError('Chưa xác định được kết quả đặt hàng. Giữ nguyên yêu cầu để thử lại; kiểm tra Đơn của tôi.');
      else {
        setError(failure.response.data?.message || 'Không thể gửi đơn. Giỏ hàng được giữ nguyên.');
        // Only definitive pre-insert failures release the immutable attempt.
        const message = failure.response.data?.message;
        if ([400, 403, 422].includes(status) || (status === 409 && [
          'Giá món đã thay đổi. Vui lòng tải lại menu và kiểm tra tổng tiền.', 'Món ăn hiện không khả dụng.',
        ].includes(message))) { clearAttempt(user.id); setAttempt(null); }
      }
      if (failure.response?.status === 409) setRevision((value) => value + 1);
    } finally { lock.current = false; setSubmitting(false); }
  }

  return (
    <form onSubmit={applyDraft} noValidate>
      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      {recoveryWarning && <p role="alert">{recoveryWarning}</p>}
      {storageUnavailable && <p role="alert">Storage không khả dụng: chỉ giữ recovery trong phiên hiện tại. Sau reload hãy kiểm tra Đơn của tôi trước khi tạo đơn mới.</p>}
      {attempt && <section aria-label="Khôi phục đặt hàng">{attempt.invalid && <p role="alert">Không thể đọc recovery (storage bị chặn hoặc dữ liệu hỏng). Kiểm tra Đơn của tôi trước khi chấp nhận bắt đầu mới.</p>}<p role="alert">Chưa xác định được kết quả đặt hàng. Yêu cầu gốc được giữ riêng trên trình duyệt cho tài khoản này, không chứa thông tin đăng nhập.</p>
        <button type="button" className="ui-button" disabled={submitting || attempt.invalid} onClick={() => sendAttempt(attempt)}>Thử lại cùng yêu cầu</button>
        <button type="button" className="ui-button" disabled={submitting} onClick={() => {
          if (window.confirm('Đơn cũ có thể đã được tạo. Bắt đầu yêu cầu mới có nguy cơ đặt trùng. Bạn đã kiểm tra Đơn của tôi và chấp nhận rủi ro?')) { clearAttempt(user.id); setAttempt(null); }
        }}>Bỏ recovery và chấp nhận nguy cơ trùng</button>
      </section>}
      {loading && <p role="status">Đang đối chiếu thực đơn...</p>}
      <OrderItemsForm draftItems={draftItems} products={products} disabled={submitting} onChange={(next) => { setDraftItems(next); setMessage(''); }} onRemove={remove} />
      <label className="ui-field" htmlFor={noteId}>Ghi chú (tối đa 500 ký tự)</label>
      <textarea id={noteId} className="ui-input cart-page__note" value={note} maxLength={500} disabled={submitting}
        onChange={(event) => setNote(event.target.value)} />
      {valid ? <OrderSummary items={summaryItems} totalAmount={totalAmount} note={note} priceSource="preview" />
        : <p role="alert">Số lượng chưa hợp lệ. Chưa thể tính tổng dự kiến.</p>}
      <div className="cart-page__actions">
        <button type="submit" className="ui-button ui-button--secondary" disabled={submitting}>Cập nhật giỏ</button>
        <button type="button" className="ui-button ui-button--primary" disabled={submitting || loading || !products || !valid || !!attempt} onClick={submitOrder}>{submitting ? 'Đang gửi...' : 'Gửi đơn'}</button>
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
  const { user, status } = useAuth();
  return (
    <div className="cart-page">
      <h1>Giỏ hàng</h1>
      <p>Giỏ lưu riêng theo tài khoản trên trình duyệt, giữ qua reload/đóng trình duyệt; đăng xuất chủ động xóa giỏ. Nhiều tab dùng last-write-wins. Storage không phải kho bí mật.</p>
      {cart.storageWarning && <p role="alert">{cart.storageWarning}</p>}
      {!cart.items.length && <p>Giỏ hàng đang trống. Hãy chọn món từ thực đơn.</p>}
      {status === 'authenticated' && user?.role === 'USER' && <CartDraft key={user.id} {...cart} />}
      <Link to="/">Quay lại thực đơn</Link>
    </div>
  );
}
