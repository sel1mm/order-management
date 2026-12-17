import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import QRCode from 'qrcode';
import { getTable, saveTable, setTableStatus, regenerateQr, closeSession } from '../../api/tableApi.js';
import { formatCurrency } from '../../utils/formatCurrency.js';
import { tableLabels } from './TablesPage.jsx';
import './TableDetailPage.css';

export default function TableDetailPage() {
  const { id } = useParams();
  const [table, setTable] = useState(null);
  const [revision, setRevision] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [qr, setQr] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    getTable(id, { signal: controller.signal }).then(setTable).catch((failure) => { if (!controller.signal.aborted) setError(failure.response?.data?.message || 'Không thể tải bàn.'); });
    return () => controller.abort();
  }, [id, revision]);
  useEffect(() => { setQr(null); }, [id]);
  async function run(action) {
    if (busy) return;
    setBusy(true); setError('');
    try { await action(); setRevision((value) => value + 1); }
    catch (failure) { setError(failure.response?.data?.message || 'Không thể thực hiện. Vui lòng thử lại.'); }
    finally { setBusy(false); }
  }
  return <section><Link className="ui-button" to="/admin/tables">Danh sách bàn</Link>
    {error && <p role="alert">{error}</p>}{!table && !error && <p role="status">Đang tải bàn...</p>}
    {table && <><h1>{table.name} · {table.code}</h1><p>{tableLabels[table.status]}</p>
      <form className="ui-card" key={`${id}:${table.updatedAt}`} onSubmit={(event) => {
        event.preventDefault(); const input = Object.fromEntries(new FormData(event.currentTarget)); void run(() => saveTable(input, id));
      }}><h2>Thông tin bàn</h2>
        <label className="ui-field">Mã bàn<input className="ui-input" name="code" defaultValue={table.code} required maxLength={30} /></label>
        <label className="ui-field">Tên bàn<input className="ui-input" name="name" defaultValue={table.name} required maxLength={100} /></label>
        <label className="ui-field">Khu vực<input className="ui-input" name="area" defaultValue={table.area} maxLength={100} /></label>
        <button className="ui-button" disabled={busy}>Lưu thông tin</button>
      </form>
      {table.status !== 'OCCUPIED' && <div className="table-detail__actions">
        {table.status !== 'AVAILABLE' && <button className="ui-button" disabled={busy} onClick={() => { if (window.confirm('Xác nhận bàn đã sẵn sàng phục vụ lượt khách mới?')) void run(() => setTableStatus(id, 'AVAILABLE')); }}>Đã vệ sinh · Sẵn sàng</button>}
        {table.status !== 'INACTIVE' && <button className="ui-button" disabled={busy} onClick={() => { if (window.confirm('Ngừng sử dụng bàn này?')) void run(() => setTableStatus(id, 'INACTIVE')); }}>Ngừng sử dụng</button>}
      </div>}
      <section className="ui-card"><h2>QR gọi món</h2><p>QR chỉ hiển thị trong lần tạo này. Tạo lại sẽ vô hiệu QR cũ, kể cả khi khách còn mở trang.</p>
        <button className="ui-button" disabled={busy} onClick={() => {
          if (!window.confirm('Tạo QR mới và vô hiệu QR cũ? Hãy thông báo khách đang sử dụng bàn.')) return;
          void run(async () => { const result = await regenerateQr(id); const svg = await QRCode.toString(result.url, { type: 'svg', margin: 4, width: 360, errorCorrectionLevel: 'M' }); setQr(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`); });
        }}>Tạo / tạo lại QR</button>
        {qr && <><div className="table-qr-print"><h2>Đặt món tại quầy</h2><h3>{table.name} · {table.code}</h3><img src={qr} alt={`QR gọi món ${table.name}`} width="320" height="320" /><p>Quét mã để xem thực đơn và gọi món</p></div>
          <a className="ui-button" href={qr} download={`QR-${table.code}.svg`}>Tải SVG</a> <button className="ui-button" onClick={() => window.print()}>In QR</button></>}
      </section>
      <p><Link className="ui-button" to={`/admin/orders?tableId=${id}`}>Tất cả đơn của bàn</Link></p><section className="ui-card"><h2>Phiên hiện tại</h2>{!table.session ? <p>Không có phiên đang hoạt động.</p> : <>
        <p>Bắt đầu: {new Date(table.session.openedAt).toLocaleString('vi-VN')} · {table.orders.length} đơn</p>
        <p>CONFIRMED không đồng nghĩa đã thanh toán hoặc đã phục vụ xong.</p>
        {table.orders.some((order) => order.status === 'PENDING') && <p role="status">Cần xử lý hết đơn đang chờ trước khi đóng phiên.</p>}
        <button className="ui-button" disabled={busy || table.orders.some((order) => order.status === 'PENDING')} onClick={() => {
          if (window.confirm(`Đóng phiên ${table.name}? Bàn sẽ chuyển sang Cần vệ sinh; trạng thái đơn không thay đổi.`)) void run(() => closeSession(id));
        }}>Đóng phiên</button>
        {table.orders.map((order) => <article className="ui-card" key={order.id}><h3><Link to={`/admin/orders/${order.id}`}>{order.orderCode}</Link></h3><p>{order.customerType === 'GUEST' ? 'Khách không tài khoản' : 'USER'} · {order.status} · {new Date(order.createdAt).toLocaleString('vi-VN')}</p>
          <ul>{order.items.map((item) => <li key={item.productId}>{item.productName} × {item.quantity}{item.note && <p>Ghi chú: {item.note}</p>}</li>)}</ul>{order.note && <p>Ghi chú đơn: {order.note}</p>}<strong>{formatCurrency(order.totalAmount)}</strong></article>)}
      </>}</section><button className="ui-button" disabled={busy} onClick={() => setRevision((value) => value + 1)}>Tải lại</button>
    </>}
  </section>;
}
