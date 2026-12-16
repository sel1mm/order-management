import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useCart } from '../../contexts/CartContext.jsx';
import './Navbar.css';

export default function Navbar() {
  const { user, status, logout } = useAuth();
  const { itemCount, clearCart } = useCart();
  const navigate = useNavigate();
  const authenticated = status === 'authenticated' && user;

  function handleLogout() {
    if (user?.role === 'USER') clearCart();
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="auth-navbar">
      <Link className="auth-navbar__brand" to="/">Đặt món tại quầy</Link>
      <nav aria-label="Điều hướng chính" className="auth-navbar__links">
        {authenticated && user.role === 'ADMIN' ? <>
          <NavLink to="/admin/orders">Quản lý đơn</NavLink>
          <NavLink to="/admin/products">Quản lý món</NavLink>
        </> : <>
          <NavLink to="/" end>Thực đơn</NavLink>
          {authenticated && user.role === 'USER' && <>
            <NavLink to="/cart">Giỏ ({itemCount})</NavLink>
            <NavLink to="/orders" end>Đơn của tôi</NavLink>
            <NavLink to="/orders/statistics">Thống kê mua hàng</NavLink>
          </>}
        </>}
        {authenticated ? <>
          <NavLink className="auth-navbar__name" to="/profile">{user.name} · Hồ sơ</NavLink>
          <button className="ui-button ui-button--secondary" type="button" onClick={handleLogout}>Đăng xuất</button>
        </> : status === 'anonymous' ? <>
          <NavLink to="/login">Đăng nhập</NavLink>
          <NavLink to="/register">Đăng ký</NavLink>
        </> : <span role="status">{status === 'loading' ? 'Đang xác minh phiên...' : 'Chưa xác minh phiên'}</span>}
      </nav>
    </header>
  );
}
