import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { validateQr } from '../../api/tableApi.js';
import { useCart } from '../../contexts/CartContext.jsx';

export default function QrEntryPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { selectTable } = useCart();
  const [context, setContext] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    setContext(null); setError('');
    validateQr(token, { signal: controller.signal }).then(setContext).catch((failure) => {
      if (!controller.signal.aborted) setError(failure.response?.data?.message || 'Không thể xác nhận bàn. Vui lòng nhờ nhân viên hỗ trợ.');
    });
    return () => controller.abort();
  }, [token]);
  return <section className="app-container"><h1>Gọi món tại bàn</h1>
    {error && <p role="alert">{error}</p>}
    {!context && !error && <p role="status">Đang xác nhận bàn...</p>}
    {context && <><h2>{context.name} · {context.code}</h2>
      {!context.canOrder ? <p role="alert">Bàn hiện không nhận gọi món. Vui lòng nhờ nhân viên hỗ trợ.</p>
        : <button className="ui-button ui-button--primary" onClick={() => {
          try { if (selectTable({ ...context, token })) navigate('/'); } catch (failure) { setError(failure.message); }
        }}>Xem thực đơn và gọi món</button>}</>}
  </section>;
}
