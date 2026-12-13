import { useEffect, useState } from 'react';
import { Route, Routes, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useCart } from '../contexts/CartContext.jsx';
import * as authApi from '../api/authApi.js';
import { listProducts } from '../api/productApi.js';
import LoginPage from '../pages/auth/LoginPage.jsx';
import RegisterPage from '../pages/auth/RegisterPage.jsx';
import MenuPage from '../pages/user/MenuPage.jsx';
import CartPage from '../pages/user/CartPage.jsx';
import MyOrdersPage from '../pages/user/MyOrdersPage.jsx';
import OrderDetailPage from '../pages/OrderDetailPage.jsx';
import OrderManagementPage from '../pages/admin/OrderManagementPage.jsx';
import { getAdminOrders } from '../api/orderApi.js';
import ProductManagementPage from '../pages/admin/ProductManagementPage.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';
import UserLayout from '../layouts/UserLayout.jsx';
import AdminLayout from '../layouts/AdminLayout.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';

function MenuRoute() {
  const { user } = useAuth();
  const { addItem, items } = useCart();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    listProducts({ signal: controller.signal }).then((data) => { setProducts(data); setError(''); })
      .catch(() => { if (!controller.signal.aborted) setError('Không thể tải thực đơn.'); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [revision]);
  return <MenuPage products={products} role={user?.role ?? 'PUBLIC'} loading={loading} error={error}
    quantities={Object.fromEntries(items.map((item) => [item.productId, item.quantity]))}
    onRetry={() => setRevision((value) => value + 1)} onLogin={() => navigate('/login')}
    onManage={() => navigate('/admin/products')} onAdd={(product) => {
      try { addItem(product); } catch (failure) { setError(failure.message); }
    }} />;
}

export default function AppRoutes() {
  const auth = useAuth();
  if (auth.status === 'loading') return <p role="status">Đang xác minh phiên đăng nhập...</p>;
  if (auth.status === 'error') return <main className="app-container"><p role="alert">{auth.error}</p><button className="ui-button" onClick={auth.retry}>Thử lại</button></main>;
  return <Routes>
    <Route element={<UserLayout />}>
      <Route path="/" element={<MenuRoute />} />
      <Route path="/login" element={<LoginPage user={auth.user} onSubmit={async (input) => { const result = await authApi.login(input); auth.login(result); return result; }} />} />
      <Route path="/register" element={<RegisterPage user={auth.user} onSubmit={authApi.register} />} />
      <Route element={<ProtectedRoute role="USER" />}>
        <Route path="/cart" element={<CartPage />} />
        <Route path="/orders" element={<MyOrdersPage />} />
        <Route path="/orders/:id" element={<OrderDetailPage key="user" mode="user" />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Route>
    <Route element={<ProtectedRoute role="ADMIN" />}><Route element={<AdminLayout />}>
      <Route path="/admin/products" element={<ProductManagementPage />} />
      <Route path="/admin/orders" element={<OrderManagementPage loadOrders={getAdminOrders} />} />
      <Route path="/admin/orders/:id" element={<OrderDetailPage key="admin" mode="admin" />} />
    </Route></Route>
  </Routes>;
}
