import { useEffect, useState } from 'react';
import * as voucherApi from '../../api/voucherApi.js';
import { formatCurrency } from '../../utils/formatCurrency.js';

const emptyForm = () => ({ code: '', discountType: 'PERCENT', discountValue: 10,
  startsAt: localDateTime(new Date()), expiresAt: '', usageLimit: '', isActive: true });
function localDateTime(value) {
  const date = new Date(value);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}
function toInput(voucher) {
  return { code: voucher.code, discountType: voucher.discountType, discountValue: voucher.discountValue,
    startsAt: localDateTime(voucher.startsAt), expiresAt: localDateTime(voucher.expiresAt),
    usageLimit: voucher.usageLimit ?? '', isActive: voucher.isActive };
}

export default function VoucherManagementPage() {
  const [vouchers, setVouchers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  async function load() {
    setLoading(true);
    try { setVouchers(await voucherApi.getVouchers()); setError(''); }
    catch (failure) { setError(failure.response?.data?.message || 'Không tải được danh sách voucher.'); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  function change(field, value) { setForm((current) => ({ ...current, [field]: value })); }
  function edit(voucher) { setEditingId(voucher.id); setForm(toInput(voucher)); setMessage(''); setError(''); }
  function reset() { setEditingId(''); setForm(emptyForm()); }
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    const payload = { ...form, discountValue: Number(form.discountValue),
      startsAt: new Date(form.startsAt).toISOString(), expiresAt: new Date(form.expiresAt).toISOString(),
      usageLimit: form.usageLimit === '' ? null : Number(form.usageLimit) };
    try {
      if (editingId) await voucherApi.updateVoucher(editingId, payload);
      else await voucherApi.createVoucher(payload);
      reset(); setMessage('Đã lưu voucher.'); await load();
    } catch (failure) { setError(failure.response?.data?.message || 'Không lưu được voucher.'); }
    finally { setBusy(false); }
  }
  async function remove(voucher) {
    if (!window.confirm(`Ngừng voucher ${voucher.code}?`)) return;
    try { await voucherApi.deleteVoucher(voucher.id); setMessage('Đã ngừng voucher.'); await load(); }
    catch (failure) { setError(failure.response?.data?.message || 'Không ngừng được voucher.'); }
  }
  async function toggle(voucher) {
    try { await voucherApi.updateVoucher(voucher.id, { isActive: !voucher.isActive }); await load(); }
    catch (failure) { setError(failure.response?.data?.message || 'Không cập nhật được voucher.'); }
  }
  return <main className="app-container"><h1>Quản lý voucher</h1>
    {error && <p role="alert">{error}</p>}{message && <p role="status">{message}</p>}
    <form className="ui-form" onSubmit={submit}>
      <h2>{editingId ? 'Sửa voucher' : 'Tạo voucher'}</h2>
      <label className="ui-field">Mã voucher<input className="ui-input" required minLength={3} maxLength={32} pattern="[A-Za-z0-9_-]+" value={form.code} onChange={(e) => change('code', e.target.value)} /></label>
      <label className="ui-field">Loại giảm<select className="ui-input" value={form.discountType} onChange={(e) => change('discountType', e.target.value)}><option value="PERCENT">Phần trăm</option><option value="FIXED">Số tiền cố định</option></select></label>
      <label className="ui-field">Mức giảm<input className="ui-input" required type="number" min="1" max={form.discountType === 'PERCENT' ? 100 : 100000000} value={form.discountValue} onChange={(e) => change('discountValue', e.target.value)} /></label>
      <label className="ui-field">Bắt đầu<input className="ui-input" required type="datetime-local" value={form.startsAt} onChange={(e) => change('startsAt', e.target.value)} /></label>
      <label className="ui-field">Kết thúc<input className="ui-input" required type="datetime-local" value={form.expiresAt} onChange={(e) => change('expiresAt', e.target.value)} /></label>
      <label className="ui-field">Giới hạn lượt dùng (để trống = không giới hạn)<input className="ui-input" type="number" min="1" value={form.usageLimit} onChange={(e) => change('usageLimit', e.target.value)} /></label>
      {editingId && <label><input type="checkbox" checked={form.isActive} onChange={(e) => change('isActive', e.target.checked)} /> Đang bật</label>}
      <div><button className="ui-button ui-button--primary" disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu voucher'}</button> {editingId && <button className="ui-button" type="button" onClick={reset}>Hủy sửa</button>}</div>
    </form>
    <h2>Voucher hiện có</h2>{loading ? <p role="status">Đang tải…</p> : vouchers.length === 0 ? <p>Chưa có voucher.</p> : <div style={{ overflowX: 'auto' }}><table><thead><tr><th>Mã</th><th>Mức giảm</th><th>Thời hạn</th><th>Lượt dùng</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>{vouchers.map((v) => <tr key={v.id}><td>{v.code}</td><td>{v.discountType === 'PERCENT' ? `${v.discountValue}%` : formatCurrency(v.discountValue)}</td><td>{new Date(v.startsAt).toLocaleString('vi-VN')} – {new Date(v.expiresAt).toLocaleString('vi-VN')}</td><td>{v.usedCount}{v.usageLimit ? ` / ${v.usageLimit}` : ' / không giới hạn'}</td><td>{v.isActive ? 'Đang bật' : 'Đã tắt'}</td><td><button className="ui-button" onClick={() => edit(v)}>Sửa</button> <button className="ui-button" onClick={() => toggle(v)}>{v.isActive ? 'Tắt' : 'Bật'}</button> <button className="ui-button" onClick={() => remove(v)}>Xóa</button></td></tr>)}</tbody></table></div>}</main>;
}
