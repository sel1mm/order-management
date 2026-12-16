import { useState } from 'react';

export default function OrderCode({ code }) {
  const [message, setMessage] = useState('');
  if (!code) return null;
  return <div className="order-code"><div><small>Mã đơn hàng</small><strong>{code}</strong></div>
    <button type="button" className="ui-button" onClick={async () => {
      try { await navigator.clipboard.writeText(code); setMessage('Đã sao chép mã đơn.'); }
      catch { setMessage('Chưa thể sao chép. Bạn có thể chọn mã đơn để sao chép.'); }
    }}>Sao chép mã đơn</button><span role="status">{message}</span></div>;
}
