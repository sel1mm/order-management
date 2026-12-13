import { Outlet } from 'react-router-dom';
import Navbar from '../components/common/Navbar.jsx';
import './Layout.css';

export default function AdminLayout({ children }) {
  return <div className="app-container auth-layout"><Navbar /><div className="auth-layout__content">{children ?? <Outlet />}</div></div>;
}
