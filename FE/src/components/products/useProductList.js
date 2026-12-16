import { useEffect, useState } from 'react';
import { listProductsPage } from '../../api/productApi.js';

const defaults = { search: '', category: '', isAvailable: '', isActive: '', minPrice: '', maxPrice: '' };
export default function useProductList({ admin = false } = {}) {
  const [filters, setFilters] = useState(defaults);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState({ products: [], pagination: null, loading: true, error: '' });
  useEffect(() => {
    const timeout = setTimeout(() => setSearch(filters.search.trim()), 300);
    return () => clearTimeout(timeout);
  }, [filters.search]);
  useEffect(() => {
    const controller = new AbortController();
    const params = Object.fromEntries(Object.entries({ ...filters, search }).filter(([, value]) => value !== ''));
    const invalidPrice = ['minPrice', 'maxPrice'].some((key) => params[key] !== undefined && (!/^\d+$/.test(params[key]) || Number(params[key]) > 10000000))
      || (params.minPrice !== undefined && params.maxPrice !== undefined && Number(params.minPrice) > Number(params.maxPrice));
    if (invalidPrice) {
      setState({ products: [], pagination: null, loading: false, error: 'Khoảng giá không hợp lệ (0–10.000.000 ₫).' });
      return () => controller.abort();
    }
    setState((current) => ({ ...current, loading: true, error: '' }));
    listProductsPage({ ...params, includeInactive: admin || undefined, page, limit, signal: controller.signal })
      .then((result) => {
        if (controller.signal.aborted) return;
        const lastPage = Math.max(1, result.pagination?.totalPages ?? 1);
        if (page > lastPage) { setPage(lastPage); return; }
        setState({ products: result.data, pagination: result.pagination, loading: false, error: '' });
      })
      .catch((failure) => {
        if (!controller.signal.aborted) setState({ products: [], pagination: null, loading: false,
          error: failure.response?.data?.message || 'Không thể tải danh sách món.' });
      });
    return () => controller.abort();
  }, [admin, search, filters.category, filters.isAvailable, filters.isActive, filters.minPrice, filters.maxPrice, page, limit, revision]);
  function changeFilter(name, value) {
    setFilters((current) => ({ ...current, [name]: value }));
    setPage(1);
  }
  const searchPending = filters.search.trim() !== search;
  return { ...state, loading: state.loading || searchPending, filters, page, limit, setPage, changeFilter,
    changeLimit: (value) => { setLimit(value); setPage(1); },
    clear: () => { setFilters(defaults); setSearch(''); setPage(1); },
    reload: () => setRevision((value) => value + 1) };
}
