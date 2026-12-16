import { useRef, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import './LoginPage.css';

export function validateCredentials({ email, password }) {
  const errors = {};
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail.length > 254 || !/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(normalizedEmail)) {
    errors.email = 'Vui lòng nhập email hợp lệ (tối đa 254 ký tự).';
  }
  if (password.length < 8 || password.length > 72 || new TextEncoder().encode(password).length > 72) {
    errors.password = 'Mật khẩu phải từ 8 đến 72 ký tự và tối đa 72 byte UTF-8.';
  }
  return errors;
}

export function loginDestination(role, returnTo) {
  if (role === 'ADMIN') return '/admin/orders';
  return typeof returnTo === 'string' && (/^\/(?:cart|orders)$/.test(returnTo)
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
      setError(failure?.response?.status === 401
        ? 'Email hoặc mật khẩu không đúng.' : 'Không thể đăng nhập. Vui lòng thử lại.');
    } finally {
      pending.current = false;
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page" aria-labelledby="login-title">
      <h1 id="login-title">Đăng nhập</h1>
      {location.state?.registered === true && <p className="auth-page__success" role="status">Đăng ký thành công. Vui lòng đăng nhập.</p>}
      <form className="auth-page__form" noValidate onSubmit={handleSubmit} aria-busy={submitting}>
        {['email', 'password'].map((name) => (
          <div className="ui-field" key={name}>
            <label htmlFor={`login-${name}`}>{name === 'email' ? 'Email' : 'Mật khẩu'}</label>
            <input id={`login-${name}`} name={name} className="ui-input" type={name === 'email' ? 'email' : 'password'}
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
      <p>Chưa có tài khoản? <Link to="/register">Đăng ký</Link></p>
    </main>
  );
}
