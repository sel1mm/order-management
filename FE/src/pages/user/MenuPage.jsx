import { useState } from 'react';
import ProductCard from '../../components/products/ProductCard.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';
import './MenuPage.css';

const categories = [
  { value: 'ALL', label: 'Tất cả món' },
  { value: 'FOOD', label: 'Đồ ăn' },
  { value: 'DRINK', label: 'Đồ uống' },
];

export default function MenuPage({
  products = [],
  role = 'PUBLIC',
  quantities = {},
  loading = false,
  error = '',
  onRetry,
  onAdd,
  onLogin,
  onManage,
}) {
  const [category, setCategory] = useState('ALL');
  const activeProducts = Array.isArray(products) ? products.filter((product) => product.isActive === true) : [];
  const visibleProducts = category === 'ALL'
    ? activeProducts
    : activeProducts.filter((product) => product.category === category);

  function handleCategoryChange(event) {
    const nextCategory = event.target.value;
    if (categories.some((option) => option.value === nextCategory)) setCategory(nextCategory);
  }

  return (
    <main className="app-container menu-page">
      <header className="menu-page__header">
        <h1>Thực đơn</h1>
        <div className="ui-field menu-page__filter-field">
          <label htmlFor="menu-page-category">Nhóm món</label>
          <select className="ui-select" id="menu-page-category" value={category} onChange={handleCategoryChange}>
            {categories.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </div>
      </header>

      {loading && <p className="menu-page__loading" role="status" aria-live="polite">Đang tải thực đơn…</p>}
      {!loading && error && <ErrorMessage message={error} onRetry={onRetry} />}
      {!loading && !error && visibleProducts.length === 0
        && <EmptyState message={category === 'ALL' ? 'Thực đơn hiện chưa có món.' : 'Không có món trong nhóm này.'} />}
      {!loading && !error && visibleProducts.length > 0 && <ul className="menu-page__grid" aria-label="Danh sách món ăn">
        {visibleProducts.map((product) => <li className="menu-page__item" key={product.id}>
          <ProductCard
            product={product}
            role={role}
            quantity={quantities?.[product.id] ?? 0}
            onAdd={onAdd}
            onLogin={onLogin}
            onManage={onManage}
          />
        </li>)}
      </ul>}
    </main>
  );
}
