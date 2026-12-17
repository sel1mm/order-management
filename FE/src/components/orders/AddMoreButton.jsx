import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../contexts/CartContext.jsx';
import { validateQr } from '../../api/tableApi.js';

export default function AddMoreButton({ order }) {
  const { tableContext } = useCart();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (!order.tableId) return null;
  return <><button className="ui-button" disabled={busy} onClick={async () => {
    setBusy(true); setError('');
    try {
      if (!tableContext || tableContext.visitKey !== order.tableVisitKey) throw new Error('Không còn đúng lượt sử dụng bàn của đơn này. Vui lòng nhờ nhân viên hỗ trợ.');
      const current = await validateQr(tableContext.token);
      if (!current.canOrder || current.visitKey !== order.tableVisitKey) throw new Error('Phiên đã kết thúc hoặc bàn không nhận gọi món. Vui lòng nhờ nhân viên hỗ trợ.');
      navigate('/');
    } catch (failure) { setError(failure.response?.data?.message || failure.message || 'Không thể gọi thêm món.'); }
    finally { setBusy(false); }
  }}>Gọi thêm món</button>{error && <p role="alert">{error}</p>}</>;
}
