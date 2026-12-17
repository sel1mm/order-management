import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listTables, saveTable } from '../../api/tableApi.js';
import { formatCurrency } from '../../utils/formatCurrency.js';

export const tableLabels = { AVAILABLE: 'Sẵn sàng', OCCUPIED: 'Đang sử dụng', NEEDS_CLEANING: 'Cần vệ sinh', INACTIVE: 'Ngừng sử dụng' };
export default function TablesPage() {
  const [tables, setTables] = useState(null);
  const [filter, setFilter] = useState('');
  const [revision, setRevision] = useState(0);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    listTables({ signal: controller.signal }).then(setTables).catch((failure) => { if (!controller.signal.aborted) setError(failure.response?.data?.message || 'Không thể tải bàn.'); });
    return () => controller.abort();
  }, [revision]);
  return <section><h1>Quản lý bàn</h1>{error && <p role="alert">{error}</p>}
    <form className="ui-card" onSubmit={async (event) => {
      event.preventDefault(); if (busy) return;
      const form = event.currentTarget; const data = new FormData(form);
      setBusy(true); setError('');
      try { await saveTable(Object.fromEntries(data)); form.reset(); setRevision((value) => value + 1); }
      catch (failure) { setError(failure.response?.data?.message || 'Không thể tạo bàn.'); } finally { setBusy(false); }
    }}><h2>Tạo bàn</h2>
      <label className="ui-field">Mã bàn<input className="ui-input" name="code" required maxLength={30} pattern="[A-Za-z0-9_-]+" /></label>
      <label className="ui-field">Tên bàn<input className="ui-input" name="name" required maxLength={100} /></label>
      <label className="ui-field">Khu vực<input className="ui-input" name="area" maxLength={100} /></label>
      <button className="ui-button ui-button--primary" disabled={busy}>Tạo bàn</button>
    </form>
    <label className="ui-field">Lọc trạng thái<select className="ui-input" value={filter} onChange={(event) => setFilter(event.target.value)}><option value="">Tất cả</option>{Object.entries(tableLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
    {!tables && !error && <p role="status">Đang tải bàn...</p>}
    {tables?.length === 0 && <p>Chưa có bàn. Tạo bàn thực tế của cửa hàng để bắt đầu.</p>}
    <div className="ui-table-scroll"><table className="ui-table"><thead><tr><th>Bàn</th><th>Khu vực</th><th>Trạng thái</th><th>Bắt đầu phiên</th><th>Đơn</th><th>Tổng giá trị đơn</th></tr></thead><tbody>
      {tables?.filter((table) => !filter || table.status === filter).map((table) => <tr key={table.id}><td><Link to={`/admin/tables/${table.id}`}>{table.name} · {table.code}</Link></td><td>{table.area || '—'}</td><td>{tableLabels[table.status]}</td><td>{table.session ? new Date(table.session.openedAt).toLocaleString('vi-VN') : '—'}</td><td>{table.orderCount}</td><td>{formatCurrency(table.totalAmount)}</td></tr>)}
    </tbody></table></div><p>Tổng giá trị đơn không thể hiện số tiền đã thanh toán.</p>
    <button className="ui-button" onClick={() => setRevision((value) => value + 1)}>Tải lại</button>
  </section>;
}
