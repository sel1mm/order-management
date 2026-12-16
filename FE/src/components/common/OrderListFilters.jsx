import { ORDER_STATUSES, ORDER_STATUS_PRESENTATION } from '../../constants/orderStatus.js';
import './OrderListFilters.css';

export default function OrderListFilters({ id, filters, changeFilter, clearFilters, limit, changeLimit, admin = false }) {
  return <div className="order-list-filters" aria-label="Bộ lọc đơn hàng">
    <div className="order-list-filters__search">
      <label htmlFor={`${id}-search`}>Tìm kiếm</label>
      <input id={`${id}-search`} type="search" value={filters.search} maxLength={100}
        placeholder={admin ? 'Mã đơn, tên món, tên/email khách hàng' : 'Mã đơn hoặc tên món'}
        onChange={(event) => changeFilter('search', event.target.value)} />
    </div>
    <div>
      <label htmlFor={`${id}-status`}>Trạng thái</label>
      <select id={`${id}-status`} value={filters.status} onChange={(event) => changeFilter('status', event.target.value)}>
        <option value="">Tất cả trạng thái</option>
        {ORDER_STATUSES.map((status) => <option key={status} value={status}>{ORDER_STATUS_PRESENTATION[status].label}</option>)}
      </select>
    </div>
    {admin && <>
      <div><label htmlFor={`${id}-from`}>Từ ngày</label><input id={`${id}-from`} type="date" value={filters.fromDate} max={filters.toDate || undefined} onChange={(event) => changeFilter('fromDate', event.target.value)} /></div>
      <div><label htmlFor={`${id}-to`}>Đến ngày</label><input id={`${id}-to`} type="date" value={filters.toDate} min={filters.fromDate || undefined} onChange={(event) => changeFilter('toDate', event.target.value)} /></div>
    </>}
    <div>
      <label htmlFor={`${id}-limit`}>Số đơn mỗi trang</label>
      <select id={`${id}-limit`} value={limit} onChange={(event) => changeLimit(event.target.value)}>
        {[10, 20, 50].map((value) => <option key={value} value={value}>{value}</option>)}
      </select>
    </div>
    <button type="button" className="ui-button" onClick={clearFilters}>Xóa bộ lọc</button>
  </div>;
}
