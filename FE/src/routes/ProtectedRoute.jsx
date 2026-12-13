import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext.jsx';

export default function ProtectedRoute({ role, children }) {
  const { user, status, error, retry } = useAuth();
  const location = useLocation();
  if (status === 'loading') return <p role="status">Đang xác minh phiên đăng nhập...</p>;
  if (status === 'error') return (
    <div role="alert">
      <p>{error}</p>
      <button className="ui-button ui-button--secondary" type="button" onClick={retry}>Thử lại</button>
    </div>
  );
  if (status !== 'authenticated' || !user) return <Navigate to="/login" replace state={{ returnTo: location.pathname }} />;
  if (role && user.role !== role) return (
    <div role="alert">
      <p>Bạn không có quyền truy cập khu vực này.</p>
      <Link to={user.role === 'ADMIN' ? '/admin/orders' : '/'}>Về khu vực của tôi</Link>
    </div>
  );
  return children ?? <Outlet />;
}
