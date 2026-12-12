import { useRef, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { loginDestination, validateCredentials } from './LoginPage.jsx';
import './RegisterPage.css';

export function validateRegistration(values) {
  const errors = validateCredentials(values);
  const name = values.name.trim();
  if (name.length < 2 || name.length > 80) errors.name = 'Tên phải từ 2 đến 80 ký tự.';
  if (values.confirmPassword !== values.password) errors.confirmPassword = 'Mật khẩu xác nhận không khớp.';
  return errors;
}

export default function RegisterPage({ onSubmit, user = null }) {
  const [values, setValues] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const pending = useRef(false);
  const navigate = useNavigate();

  if (user) return <Navigate to={loginDestination(user.role)} replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    if (pending.current) return;
    const nextErrors = validateRegistration(values);
    setErrors(nextErrors);
    setError('');
    if (Object.keys(nextErrors).length) {
      const firstField = ['name', 'email', 'password', 'confirmPassword'].find((name) => nextErrors[name]);
      event.currentTarget.elements.namedItem(firstField)?.focus();
      return;
    }
    pending.current = true;
    setSubmitting(true);
    try {
      await onSubmit({ name: values.name.trim(), email: values.email.trim().toLowerCase(), password: values.password });
      setValues({ name: '', email: '', password: '', confirmPassword: '' });
      navigate('/login', { replace: true, state: { registered: true } });
    } catch (failure) {
      setError(failure?.response?.status === 409
        ? 'Email đã được sử dụng.' : 'Không thể đăng ký. Vui lòng thử lại.');
    } finally {
      pending.current = false;
      setSubmitting(false);
    }
  }

  const fields = [
    ['name', 'Họ tên', 'text', 'name'],
    ['email', 'Email', 'email', 'email'],
    ['password', 'Mật khẩu', 'password', 'new-password'],
    ['confirmPassword', 'Xác nhận mật khẩu', 'password', 'new-password'],
  ];

  return (
    <main className="auth-page" aria-labelledby="register-title">
      <h1 id="register-title">Đăng ký</h1>
      <form className="auth-page__form" noValidate onSubmit={handleSubmit} aria-busy={submitting}>
        {fields.map(([name, label, type, autoComplete]) => (
          <div className="ui-field" key={name}>
            <label htmlFor={`register-${name}`}>{label}</label>
            <input id={`register-${name}`} name={name} className="ui-input" type={type} autoComplete={autoComplete}
              required disabled={submitting} value={values[name]}
              onChange={(event) => setValues({ ...values, [name]: event.target.value })}
              aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? `register-${name}-error` : undefined} />
            {errors[name] && <span id={`register-${name}-error`} className="auth-page__error">{errors[name]}</span>}
          </div>
        ))}
        <p className="auth-register__help">Mật khẩu từ 8 đến 72 ký tự, tối đa 72 byte UTF-8.</p>
        {error && <p className="auth-page__error" role="alert">{error}</p>}
        <button className="ui-button ui-button--primary" type="submit" disabled={submitting}>
          {submitting ? 'Đang đăng ký...' : 'Đăng ký'}
        </button>
      </form>
      <p>Đã có tài khoản? <Link to="/login">Đăng nhập</Link></p>
    </main>
  );
}
