import { Outlet } from 'react-router-dom';
import Navbar from '../components/common/Navbar.jsx';
import TableBanner from '../components/orders/TableBanner.jsx';
import './Layout.css';

export default function UserLayout({ children }) {
  return <div className="app-container auth-layout"><a className="ui-skip-link" href="#page-content">Đến nội dung chính</a><Navbar /><div id="page-content" tabIndex={-1} className="auth-layout__content"><TableBanner />{children ?? <Outlet />}</div><footer className="auth-layout__footer"><strong>Đặt món tại quầy</strong><span>Chọn món yêu thích · Thưởng thức tại cửa hàng</span></footer></div>;
}
