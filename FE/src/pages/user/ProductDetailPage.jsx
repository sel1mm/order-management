import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getProduct } from '../../api/productApi.js';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useCart } from '../../contexts/CartContext.jsx';
import ProductCard from '../../components/products/ProductCard.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';
import './ProductDetailPage.css';
import { cartReducer } from '../../contexts/cartState.js';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { items, addItem } = useCart();
  const navigate = useNavigate();
  const [state, setState] = useState({ product: null, loading: true, error: '' });
  const [actionMessage, setActionMessage] = useState('');
  const [revision, setRevision] = useState(0);
  const [quantity, setQuantity] = useState('1');
  useEffect(() => {
    const controller = new AbortController();
    setState({ product: null, loading: true, error: '' });
    setActionMessage('');
    setQuantity('1');
    if (!/^[a-f\d]{24}$/i.test(id)) {
      setState({ product: null, loading: false, error: 'Mã món không hợp lệ.' });
      return () => controller.abort();
    }
    getProduct(id, { signal: controller.signal }).then((product) => {
      if (!controller.signal.aborted) setState({ product, loading: false, error: '' });
    }).catch((failure) => {
      if (!controller.signal.aborted) setState({ product: null, loading: false,
        error: failure.response?.status === 404 ? 'Không tìm thấy món hoặc món đã ngừng kinh doanh.' : 'Không thể tải chi tiết món.' });
    });
    return () => controller.abort();
  }, [id, revision, user?.role]);
  return <main className="app-container product-detail">
    <Link to="/">← Về thực đơn</Link><h1>Chi tiết món</h1>
    {state.loading && <p role="status">Đang tải món…</p>}
    {state.error && <ErrorMessage message={state.error} onRetry={() => setRevision((value) => value + 1)} />}
    {actionMessage && <p role="status">{actionMessage}</p>}
    {state.product && <div className="product-detail__body"><ProductCard hideActions product={state.product} role={user?.role ?? 'PUBLIC'}
      quantity={items.find((item) => item.productId === state.product.id)?.quantity ?? 0}
      onLogin={() => navigate('/login', { state: { returnTo: `/products/${id}` } })}
      onManage={() => navigate('/admin/products')}
      onAdd={(product) => {
        try { addItem(product); setActionMessage('Đã thêm món vào giỏ.'); }
        catch (failure) { setActionMessage(failure.message); }
      }} />
      {user?.role !== 'ADMIN' && <form onSubmit={(event) => {
        event.preventDefault();
        try {
          const count = Number(quantity);
          if (!/^\d+$/.test(quantity) || !Number.isSafeInteger(count) || count < 1 || count > 99) throw new Error('Số lượng phải từ 1 đến 99.');
          // Preflight every addition with the same reducer: no partial cart mutation on limits.
          let preview = items;
          for (let index = 0; index < count; index += 1) preview = cartReducer(preview, { type: 'add', product: state.product });
          for (let index = 0; index < count; index += 1) addItem(state.product);
          setActionMessage(`Đã thêm ${count} phần vào giỏ.`);
        } catch (failure) { setActionMessage(failure.message); }
      }}>
        <div className="ui-field"><label htmlFor="product-detail-quantity">Số lượng</label>
          <input id="product-detail-quantity" className="ui-input" type="number" min="1" max="99" step="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} /></div>
        <p>Trong giỏ: {items.find((item) => item.productId === state.product.id)?.quantity ?? 0} · Tối đa 99 phần/món và 20 món khác nhau.</p>
        <button className="ui-button ui-button--primary" disabled={!state.product.isActive || !state.product.isAvailable}>Thêm vào giỏ</button>
      </form>}
    </div>}
  </main>;
}
