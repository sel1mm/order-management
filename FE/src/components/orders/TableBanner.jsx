import { useState } from 'react';
import { useCart } from '../../contexts/CartContext.jsx';
export default function TableBanner() {
  const { tableContext, selectTable } = useCart();
  const [error, setError] = useState('');
  if (!tableContext) return null;
  return <aside className="ui-message" aria-label="Bàn đang gọi món">
    <strong>Bạn đang gọi món tại {tableContext.name} · {tableContext.code}</strong>
    <p>Giỏ hàng được giữ riêng cho bàn và lượt sử dụng này.</p>
    <button className="ui-button" onClick={() => {
      if (!window.confirm('Rời chế độ gọi món tại bàn? Giỏ bàn vẫn được giữ riêng.')) return;
      try { selectTable(null); } catch (failure) { setError(failure.message); }
    }}>Rời bàn</button>{error && <p role="alert">{error}</p>}
  </aside>;
}
