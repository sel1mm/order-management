import { useEffect, useRef, useState } from 'react';
import * as productsApi from '../../api/productApi.js';
import ProductForm from '../../components/products/ProductForm.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';
import { formatCurrency } from '../../utils/formatCurrency.js';
import './ProductManagementPage.css';

export default function ProductManagementPage() {
  const [products, setProducts] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [revision, setRevision] = useState(0);
  const [formKey, setFormKey] = useState(0);
  const lock = useRef(false);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    productsApi.listProducts({ includeInactive: true, signal: controller.signal }).then((data) => {
      setProducts(data); setError('');
    }).catch(() => { if (!controller.signal.aborted) setError('Không thể tải danh sách món.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [revision]);

  async function mutate(action) {
    if (lock.current) return;
    lock.current = true; setBusy(true); setError(''); setMessage('');
    try { await action(); setRevision((value) => value + 1); }
    catch (failure) { setError(failure.response?.data?.message || 'Không thể lưu thay đổi. Vui lòng thử lại.'); throw failure; }
    finally { lock.current = false; setBusy(false); }
  }
  async function save(values) {
    await mutate(async () => {
      if (selected) await productsApi.updateProduct(selected.id, values);
      else await productsApi.createProduct(values);
      setSelected(null); setFormKey((value) => value + 1); setMessage('Đã lưu món.');
    });
  }
  async function edit(product) {
    try { await mutate(async () => { setSelected(await productsApi.getProduct(product.id)); }); } catch { /* Error is shown above the form. */ }
  }
  async function remove(product) {
    if (!window.confirm(`Xóa ${product.name} khỏi menu? Lịch sử đơn hàng được giữ nguyên.`)) return;
    try { await mutate(async () => { await productsApi.deleteProduct(product.id); setSelected(null); setMessage('Đã xóa món khỏi menu.'); }); } catch { /* Keep the current list/draft. */ }
  }
  async function toggle(product) {
    try { await mutate(() => productsApi.updateProduct(product.id, { isAvailable: !product.isAvailable })); } catch { /* Keep the current list/draft. */ }
  }
  return <main className="app-container product-management">
    <h1>Quản lý món</h1>
    {error && <ErrorMessage message={error} onRetry={() => setRevision((value) => value + 1)} />}
    {message && <p role="status" className="ui-message ui-message--success">{message}</p>}
    <section className="product-management__form">
      <h2>{selected ? 'Sửa món' : 'Thêm món'}</h2>
      {selected?.isActive === false ? <><p>Món đã xóa khỏi menu, chỉ đọc.</p><button className="ui-button" onClick={() => setSelected(null)}>Đóng</button></>
        : <ProductForm key={formKey} initialValues={selected ?? undefined} submitting={busy} onSubmit={save} onCancel={() => setSelected(null)} />}
    </section>
    <section><h2>Danh sách món</h2><button className="ui-button" disabled={loading || busy} onClick={() => setRevision((value) => value + 1)}>Làm mới</button>
      {loading ? <p role="status">Đang tải...</p> : <div className="ui-table-scroll" tabIndex={0} role="region" aria-label="Danh sách món quản trị">
        <table className="ui-table"><thead><tr>{['Tên món', 'Nhóm', 'Giá', 'Tình trạng', 'Thao tác'].map((title) => <th scope="col" key={title}>{title}</th>)}</tr></thead>
          <tbody>{products.map((product) => <tr key={product.id}>
            <td>{product.name}</td><td>{product.category === 'FOOD' ? 'Đồ ăn' : 'Đồ uống'}</td><td>{formatCurrency(product.price)}</td>
            <td>{!product.isActive ? 'Đã xóa khỏi menu' : product.isAvailable ? 'Đang bán' : 'Tạm ngừng bán'}</td>
            <td><div className="product-management__actions"><button className="ui-button" disabled={busy} onClick={() => edit(product)}>{product.isActive ? 'Sửa' : 'Xem'}</button>
              {product.isActive && <><button className="ui-button" disabled={busy} onClick={() => toggle(product)}>{product.isAvailable ? 'Tạm ngừng bán' : 'Mở bán'}</button>
                <button className="ui-button ui-button--danger" disabled={busy} onClick={() => remove(product)}>Xóa khỏi menu</button></>}</div></td>
          </tr>)}{!products.length && !error && <tr><td colSpan={5}>Chưa có món.</td></tr>}</tbody></table>
      </div>}
    </section>
  </main>;
}
