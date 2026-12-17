import { useState } from 'react';
import { Route, Routes, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';
import { useCart } from '../contexts/CartContext.jsx';
import * as authApi from '../api/authApi.js';
import ProductDetailPage from '../pages/user/ProductDetailPage.jsx';
import LoginPage from '../pages/auth/LoginPage.jsx';
import RegisterPage from '../pages/auth/RegisterPage.jsx';
import MenuPage from '../pages/user/MenuPage.jsx';
import CartPage from '../pages/user/CartPage.jsx';
import GuestOrderPage from '../pages/user/GuestOrderPage.jsx';
import MyOrdersPage from '../pages/user/MyOrdersPage.jsx';
import OrderStatisticsPage from '../pages/user/OrderStatisticsPage.jsx';
import OrderDetailPage from '../pages/OrderDetailPage.jsx';
import OrderManagementPage from '../pages/admin/OrderManagementPage.jsx';
import { getAdminOrders } from '../api/orderApi.js';
import ProductManagementPage from '../pages/admin/ProductManagementPage.jsx';
import VoucherManagementPage from '../pages/admin/VoucherManagementPage.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';
import UserLayout from '../layouts/UserLayout.jsx';
import AdminLayout from '../layouts/AdminLayout.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';
import ProfilePage from '../pages/auth/ProfilePage.jsx';
import QrEntryPage from '../pages/user/QrEntryPage.jsx';
import TablesPage from '../pages/admin/TablesPage.jsx';
import TableDetailPage from '../pages/admin/TableDetailPage.jsx';

function MenuRoute() {
  const { user } = useAuth();
  const { addItem, items } = useCart();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  return <>{error && <p className="app-container ui-message ui-message--error" role="alert">{error}</p>}
    <MenuPage role={user?.role ?? 'PUBLIC'}
      quantities={Object.fromEntries(items.map((item) => [item.productId, item.quantity]))}
      onLogin={(product) => navigate('/login', { state: { returnTo: `/products/${product.id}` } })}
      onManage={() => navigate('/admin/products')} onAdd={(product) => {
        try { addItem(product); setError(''); } catch (failure) { setError(failure.message); }
      }} /></>;
}

export default function AppRoutes() {
  const auth = useAuth();
  if (auth.status === 'loading') return <p role="status">Đang xác minh phiên đăng nhập...</p>;
  if (auth.status === 'error') return <main className="app-container"><p role="alert">{auth.error}</p><button className="ui-button" onClick={auth.retry}>Thử lại</button></main>;
  return <Routes>
    <Route element={<UserLayout />}>
      <Route path="/" element={<MenuRoute />} />
      <Route path="/products/:id" element={<ProductDetailPage />} />
      <Route path="/login" element={<LoginPage user={auth.user} onSubmit={async (input) => { const result = await authApi.login(input); auth.login(result); return result; }} />} />
      <Route path="/register" element={<RegisterPage user={auth.user} onSubmit={authApi.register} />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/profile" element={<ProfilePage />} />
      </Route>
      <Route path="/qr/:token" element={<QrEntryPage />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/guest/orders/:id" element={<GuestOrderPage />} />
      <Route element={<ProtectedRoute role="USER" />}>
        <Route path="/orders" element={<MyOrdersPage />} />
        <Route path="/orders/statistics" element={<OrderStatisticsPage />} />
        <Route path="/orders/:id" element={<OrderDetailPage key="user" mode="user" />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Route>
    <Route element={<ProtectedRoute role="ADMIN" />}><Route element={<AdminLayout />}>
      <Route path="/admin/tables" element={<TablesPage />} />
      <Route path="/admin/tables/:id" element={<TableDetailPage />} />
      <Route path="/admin/products" element={<ProductManagementPage />} />
      <Route path="/admin/vouchers" element={<VoucherManagementPage />} />
      <Route path="/admin/orders" element={<OrderManagementPage loadOrders={getAdminOrders} />} />
      <Route path="/admin/orders/:id" element={<OrderDetailPage key="admin" mode="admin" />} />
    </Route></Route>
  </Routes>;
}
