import { Outlet } from 'react-router-dom';
import Navbar from '../components/common/Navbar.jsx';
import './Layout.css';

export default function AdminLayout({ children }) {
  return <div className="app-container auth-layout"><a className="ui-skip-link" href="#page-content">Đến nội dung chính</a><Navbar /><div id="page-content" tabIndex={-1} className="auth-layout__content"><p className="ui-eyebrow">Khu vực quản trị</p>{children ?? <Outlet />}</div></div>;
}
