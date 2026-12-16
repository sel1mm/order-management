import { useEffect, useState } from 'react';
import { getMyOrderStatistics } from '../../api/orderApi.js';
import { formatCurrency } from '../../utils/formatCurrency.js';
import ErrorMessage from '../../components/common/ErrorMessage.jsx';
import './OrderStatisticsPage.css';

export default function OrderStatisticsPage() {
  const [period, setPeriod] = useState('30d');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [query, setQuery] = useState({ period: '30d' });
  const [revision, setRevision] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController(); setLoading(true); setError('');
    getMyOrderStatistics({ ...query, signal: controller.signal }).then((result) => { if (!controller.signal.aborted) setData(result); })
      .catch((failure) => { if (!controller.signal.aborted) setError(failure.response?.data?.message || 'Không thể tải thống kê.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [query, revision]);
  const summary = data?.summary;
  const statuses = summary ? [['Chờ xác nhận', summary.pendingOrders], ['Đã xác nhận', summary.confirmedOrders], ['Đã hủy', summary.cancelledOrders], ['Bị từ chối', summary.rejectedOrders]] : [];
  const maximum = Math.max(1, ...(data?.series.map((row) => row.confirmedTotalAmount) ?? []));
  return <main className="order-statistics"><h1>Thống kê mua hàng</h1>
    <p>Theo ngày tạo đơn, múi giờ Asia/Ho_Chi_Minh. Giá trị từ snapshot đơn đã xác nhận, không phải tiền đã thanh toán.</p>
    <form className="order-statistics__filters" onSubmit={(event) => { event.preventDefault(); setQuery(period === 'custom' ? { period, fromDate, toDate } : { period }); }}>
      <label>Khoảng thời gian<select className="ui-input" value={period} onChange={(event) => setPeriod(event.target.value)}>
        <option value="7d">7 ngày gần nhất</option><option value="30d">30 ngày gần nhất</option><option value="90d">90 ngày gần nhất</option><option value="12m">12 tháng gần nhất</option><option value="custom">Tùy chọn (tối đa một năm)</option>
      </select></label>
      {period === 'custom' && <><label>Từ ngày<input className="ui-input" type="date" required value={fromDate} onChange={(event) => setFromDate(event.target.value)} /></label><label>Đến ngày<input className="ui-input" type="date" required value={toDate} onChange={(event) => setToDate(event.target.value)} /></label></>}
      <button className="ui-button" disabled={loading}>Áp dụng</button>
    </form>
    {loading ? <p role="status">Đang tải thống kê...</p> : error ? <ErrorMessage message={error} onRetry={() => setRevision((value) => value + 1)} /> : summary && <>
      {!summary.totalOrders && <p>Không có đơn hàng trong khoảng thời gian này.</p>}
      <section className="order-statistics__cards" aria-label="Tổng quan">
        {[['Tổng số đơn', summary.totalOrders], ['Tổng giá trị đơn đã xác nhận', formatCurrency(summary.confirmedTotalAmount)], ['Trung bình đơn đã xác nhận', formatCurrency(Math.round(summary.averageConfirmedOrderAmount))], ['Số lượng sản phẩm đã xác nhận', summary.confirmedItemQuantity]].map(([label, value]) => <article key={label}><h2>{label}</h2><strong>{value}</strong></article>)}
      </section>
      <h2>Phân bổ trạng thái</h2><ul>{statuses.map(([label, count]) => <li key={label}>{label}: <strong>{count}</strong></li>)}</ul>
      <h2>Giá trị đơn xác nhận theo {data.range.granularity === 'month' ? 'tháng' : 'ngày'}</h2>
      {!data.series.length && <p>Chưa có đơn đã xác nhận trong khoảng này.</p>}
      <ul className="order-statistics__series">{data.series.map((row) => <li key={row.period}><span>{row.period}: {formatCurrency(row.confirmedTotalAmount)} · {row.confirmedOrders} đơn</span><div aria-hidden="true" style={{ width: `${row.confirmedTotalAmount / maximum * 100}%` }} /></li>)}</ul>
      <h2>Top 5 sản phẩm thường đặt (snapshot)</h2><ol>{data.topProducts.map((row) => <li key={row.productId}>{row.productName}: <strong>{row.quantity}</strong></li>)}</ol>
    </>}
  </main>;
}
