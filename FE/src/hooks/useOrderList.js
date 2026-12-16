import { useEffect, useState } from 'react';

const initialFilters = { search: '', status: '', fromDate: '', toDate: '' };

export default function useOrderList(loadOrders) {
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    setLoading(true);
    setError('');
    const timer = setTimeout(async () => {
      let correctingPage = false;
      try {
        if (filters.fromDate && filters.toDate && filters.fromDate > filters.toDate) {
          throw new Error('Ngày bắt đầu phải trước hoặc bằng ngày kết thúc.');
        }
        if (typeof loadOrders !== 'function') {
          throw new Error('Danh sách đơn hàng chưa được kết nối với API.');
        }
        const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value.trim()));
        if (params.search) params.search = params.search.trim();
        const result = await loadOrders({ ...params, page, limit, signal: controller.signal });
        if (!Array.isArray(result?.data) || !result.pagination) throw new Error('Dữ liệu đơn hàng không hợp lệ.');
        if (active) {
          const lastPage = Math.max(1, result.pagination.totalPages);
          if (page > lastPage) {
            correctingPage = true;
            setOrders([]);
            setPagination(null);
            setPage(lastPage);
          } else {
            setOrders(result.data);
            setPagination(result.pagination);
          }
        }
      } catch (failure) {
        if (active && !controller.signal.aborted) {
          setOrders([]);
          setPagination(null);
          const validationMessage = filters.fromDate && filters.toDate && filters.fromDate > filters.toDate
            ? 'Ngày bắt đầu phải trước hoặc bằng ngày kết thúc.' : '';
          setError(validationMessage || failure.response?.data?.message || 'Không thể tải danh sách đơn hàng.');
        }
      } finally {
        if (active && !correctingPage) setLoading(false);
      }
    }, 300);
    return () => { active = false; clearTimeout(timer); controller.abort(); };
  }, [loadOrders, filters, page, limit, revision]);

  function changeFilter(name, value) {
    setFilters((current) => ({ ...current, [name]: value }));
    setPage(1);
  }
  function clearFilters() { setFilters(initialFilters); setPage(1); }
  function changeLimit(value) { setLimit(Number(value)); setPage(1); }
  function reload() { setRevision((current) => current + 1); }

  return { filters, changeFilter, clearFilters, page, setPage, limit, changeLimit,
    orders, pagination, loading, error, setError, reload };
}
