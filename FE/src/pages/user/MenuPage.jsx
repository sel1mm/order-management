import ProductCard from '../../components/products/ProductCard.jsx';
import ProductListToolbar from '../../components/products/ProductListToolbar.jsx';
import useProductList from '../../components/products/useProductList.js';
import Pagination from '../../components/common/Pagination.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';
import './MenuPage.css';

export default function MenuPage({ role = 'PUBLIC', quantities = {}, onAdd, onLogin, onManage }) {
  const list = useProductList();
  return <main className="app-container menu-page">
    <header className="menu-page__header"><div><p className="ui-eyebrow">Tươi ngon mỗi ngày</p><h1>Thực đơn</h1><p className="ui-lead">Món ngon, đồ uống yêu thích — chọn ngay, thưởng thức tại quầy.</p></div><span className="menu-page__welcome">{role === 'ADMIN' ? 'Thực đơn tại cửa hàng' : 'Đặt món không cần tài khoản'}</span></header>
    <ProductListToolbar list={list} />
    {list.loading && <p role="status">Đang tải thực đơn…</p>}
    {!list.loading && list.error && <ErrorMessage message={list.error} onRetry={list.reload} />}
    {!list.loading && !list.error && !list.products.length && <EmptyState message="Không có món phù hợp với bộ lọc." />}
    {!list.loading && !list.error && <ul className="menu-page__grid" aria-label="Danh sách món ăn">
      {list.products.map((product) => <li className="menu-page__item" key={product.id}>
        <ProductCard product={product} role={role} quantity={quantities[product.id] ?? 0} onAdd={onAdd}
          onLogin={() => onLogin?.(product)} onManage={onManage} />
      </li>)}
    </ul>}
    {!list.error && <Pagination pagination={list.pagination} disabled={list.loading} onPageChange={list.setPage} />}
  </main>;
}
