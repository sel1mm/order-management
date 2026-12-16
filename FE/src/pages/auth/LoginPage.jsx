import { useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import './LoginPage.css';
import PasswordInput from '../../components/common/PasswordInput.jsx';

import { validateCredentials } from '../../utils/authValidation.js';
export { validateCredentials } from '../../utils/authValidation.js';

export function loginDestination(role, returnTo) {
  if (role === 'ADMIN') return '/admin/orders';
  return typeof returnTo === 'string' && (/^\/(?:cart|orders|profile)$/.test(returnTo)
    || /^\/(?:orders|products)\/[a-f\d]{24}$/i.test(returnTo)) ? returnTo : '/';
}

// onSubmit must perform real authentication/session setup when mounted by INT-04.
// Callback fixtures test the page independently until AUTH-04 is available.
export default function LoginPage({ onSubmit, user = null }) {
  const [values, setValues] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const pending = useRef(false);
  const navigate = useNavigate();
  const location = useLocation();

  if (user) return <Navigate to={loginDestination(user.role, location.state?.returnTo)} replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    if (pending.current) return;
    const nextErrors = validateCredentials(values);
    setErrors(nextErrors);
    setError('');
    if (Object.keys(nextErrors).length) {
      event.currentTarget.elements.namedItem(Object.keys(nextErrors)[0])?.focus();
      return;
    }
    pending.current = true;
    setSubmitting(true);
    try {
      const result = await onSubmit({ email: values.email.trim().toLowerCase(), password: values.password });
      if (!result?.user || !['USER', 'ADMIN'].includes(result.user.role)) throw new Error('Invalid auth result');
      setValues({ email: '', password: '' });
      navigate(loginDestination(result.user.role, location.state?.returnTo), { replace: true });
    } catch (failure) {
      if (failure.response?.status === 400) {
        setErrors(failure.response.data?.errors ?? {});
        setError(failure.response.data?.message ?? 'Thông tin đăng nhập không hợp lệ. Vui lòng kiểm tra lại.');
      } else setError(failure?.response?.status === 401
        ? 'Email hoặc mật khẩu không đúng.' : 'Không thể đăng nhập. Vui lòng thử lại.');
    } finally {
      pending.current = false;
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page" aria-labelledby="login-title">
      <p className="ui-eyebrow">Chào mừng trở lại</p><h1 id="login-title">Đăng nhập</h1>
      <p className="ui-lead">Theo dõi đơn, mua lại món yêu thích và quản lý tài khoản.</p>
      {location.state?.registered === true && <p className="auth-page__success" role="status">Đăng ký thành công. Vui lòng đăng nhập.</p>}
      {location.state?.passwordChanged === true && <p className="auth-page__success" role="status">Đã đổi mật khẩu. Vui lòng đăng nhập lại.</p>}
      <form className="auth-page__form" noValidate onSubmit={handleSubmit} aria-busy={submitting}>
        {['email', 'password'].map((name) => (
          <div className="ui-field" key={name}>
            <label htmlFor={`login-${name}`}>{name === 'email' ? 'Email' : 'Mật khẩu'}</label>
            <PasswordInput id={`login-${name}`} name={name} className="ui-input" type={name === 'email' ? 'email' : 'password'}
              autoComplete={name === 'email' ? 'username' : 'current-password'} required disabled={submitting}
              value={values[name]} onChange={(event) => setValues({ ...values, [name]: event.target.value })}
              aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? `login-${name}-error` : undefined} />
            {errors[name] && <span id={`login-${name}-error`} className="auth-page__error">{errors[name]}</span>}
          </div>
        ))}
        {error && <p className="auth-page__error" role="alert">{error}</p>}
        <button className="ui-button ui-button--primary" type="submit" disabled={submitting}>
          {submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>
      </form>
      <p><Link to="/">Tiếp tục xem thực đơn, không cần đăng nhập</Link></p>
      <p>Chưa có tài khoản? <Link to="/register">Đăng ký</Link></p>
    </main>
  );
}
