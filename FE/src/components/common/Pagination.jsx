import '../products/ProductListToolbar.css';

export default function Pagination({ pagination, onPageChange, disabled = false }) {
  if (!pagination || pagination.totalPages <= 1 || !pagination.totalItems) return null;
  const { page, totalItems, totalPages } = pagination;
  return <nav aria-label="Phân trang" className="product-list-pagination">
    <button className="ui-button" disabled={disabled || page <= 1} onClick={() => onPageChange(page - 1)}>Trang trước</button>
    <span role="status">Trang {page} / {Math.max(1, totalPages)} · {totalItems} kết quả</span>
    <button className="ui-button" disabled={disabled || page >= totalPages} onClick={() => onPageChange(page + 1)}>Trang sau</button>
  </nav>;
}
