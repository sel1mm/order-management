import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useCart } from '../../contexts/CartContext.jsx';
import './Navbar.css';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, status, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const authenticated = status === 'authenticated' && user;

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="auth-navbar">
      <Link className="auth-navbar__brand" to="/">Đặt món tại quầy</Link>
      {(!authenticated || user.role !== 'ADMIN') && <Link className="ui-button auth-navbar__cart" to="/cart" aria-label={`Giỏ hàng, ${itemCount} món`}>Giỏ ({itemCount})</Link>}
      <button type="button" className="ui-button auth-navbar__toggle" aria-controls="main-navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? 'Đóng menu' : 'Menu'}</button>
      <nav id="main-navigation" aria-label="Điều hướng chính" className={`auth-navbar__links${menuOpen ? ' auth-navbar__links--open' : ''}`} onClick={(event) => { if (event.target.closest('a, button')) setMenuOpen(false); }} onKeyDown={(event) => { if (event.key === 'Escape') { setMenuOpen(false); document.querySelector('.auth-navbar__toggle')?.focus(); } }}>
        {authenticated && user.role === 'ADMIN' ? <>
          <NavLink to="/admin/orders">Quản lý đơn</NavLink>
          <NavLink to="/admin/tables">Bàn & QR</NavLink>
          <NavLink to="/admin/products">Quản lý món</NavLink>
          <NavLink to="/admin/vouchers">Voucher</NavLink>
        </> : <>
          <NavLink to="/" end>Thực đơn</NavLink>
          <NavLink to="/cart">Giỏ ({itemCount})</NavLink>
          {authenticated && user.role === 'USER' && <>
            <NavLink to="/orders" end>Đơn của tôi</NavLink>
            <NavLink to="/orders/statistics">Thống kê mua hàng</NavLink>
          </>}
        </>}
        {authenticated ? <>
          <NavLink className="auth-navbar__name" to="/profile" title={`${user.name} · Hồ sơ`}>{user.name} · Hồ sơ</NavLink>
          <button className="ui-button ui-button--secondary" type="button" onClick={handleLogout}>Đăng xuất</button>
        </> : status === 'anonymous' ? <>
          <NavLink to="/login">Đăng nhập</NavLink>
          <NavLink to="/register">Đăng ký</NavLink>
        </> : <span role="status">{status === 'loading' ? 'Đang xác minh phiên...' : 'Chưa xác minh phiên'}</span>}
      </nav>
    </header>
  );
}
