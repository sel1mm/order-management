import { useId } from 'react';
import './ProductListToolbar.css';

export default function ProductListToolbar({ list, admin = false }) {
  const id = useId();
  function field(name, label, options) {
    return <div className="ui-field"><label htmlFor={`${id}-${name}`}>{label}</label>
      <select id={`${id}-${name}`} className="ui-select" value={list.filters[name]} onChange={(event) => list.changeFilter(name, event.target.value)}>
        {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select></div>;
  }
  return <div className="product-list-toolbar">
    <div className="ui-field"><label htmlFor={`${id}-search`}>Tìm tên món</label><input id={`${id}-search`} className="ui-input" type="search" maxLength={100}
      value={list.filters.search} onChange={(event) => list.changeFilter('search', event.target.value)} /></div>
    {field('category', 'Nhóm món', [['', 'Tất cả'], ['FOOD', 'Đồ ăn'], ['DRINK', 'Đồ uống']])}
    {field('isAvailable', 'Tình trạng bán', [['', 'Tất cả'], ['true', 'Còn bán'], ['false', 'Tạm ngừng bán']])}
    {admin && field('isActive', 'Trạng thái menu', [['', 'Tất cả'], ['true', 'Đang trên menu'], ['false', 'Đã xóa']])}
    {['minPrice', 'maxPrice'].map((name) => <div className="ui-field" key={name}><label htmlFor={`${id}-${name}`}>{name === 'minPrice' ? 'Giá từ (₫)' : 'Giá đến (₫)'}</label>
      <input id={`${id}-${name}`} type="number" min="0" max="10000000" step="1" className="ui-input" value={list.filters[name]} onChange={(event) => list.changeFilter(name, event.target.value)} /></div>)}
    <div className="ui-field"><label htmlFor={`${id}-limit`}>Món mỗi trang</label><select className="ui-select" id={`${id}-limit`} value={list.limit} onChange={(event) => list.changeLimit(Number(event.target.value))}>
      {[10, 20, 50].map((value) => <option key={value}>{value}</option>)}</select></div>
    <button className="ui-button" onClick={list.clear}>Xóa bộ lọc</button>
  </div>;
}
