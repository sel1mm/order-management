import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import * as authApi from '../../api/authApi.js';
import PasswordInput from '../../components/common/PasswordInput.jsx';
import { validateName, validatePasswordChange } from '../../utils/authValidation.js';
import './LoginPage.css';

export default function ProfilePage() {
  const { user, updateUser, logout } = useAuth();
  const [name, setName] = useState(user.name);
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const pending = useRef(false);
  const navigate = useNavigate();

  async function submit(event, kind) {
    event.preventDefault();
    if (pending.current) return;
    setError(''); setMessage('');
    const nameError = kind === 'name' ? validateName(name) : '';
    const nextErrors = kind === 'name' ? (nameError ? { name: nameError } : {}) : validatePasswordChange(passwords);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      const key = Object.keys(nextErrors)[0];
      document.getElementById(key === 'name' ? 'profile-name' : `profile-${key}`)?.focus();
      return;
    }
    pending.current = true; setBusy(true);
    try {
      if (kind === 'name') {
        const updated = await authApi.updateProfile({ name: name.trim() });
        updateUser(updated); setName(updated.name); setMessage('Đã cập nhật họ tên.');
      } else {
        await authApi.changePassword({ currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
        setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
        logout();
        navigate('/login', { replace: true, state: { passwordChanged: true } });
      }
    } catch (failure) {
      if (failure.response?.status === 400) setErrors(failure.response.data?.errors ?? {});
      setError(failure.response?.data?.message ?? 'Không thể cập nhật. Vui lòng thử lại.');
    } finally { pending.current = false; setBusy(false); }
  }

  return <main className="auth-page" aria-labelledby="profile-title">
    <h1 id="profile-title">Hồ sơ cá nhân</h1>
    <dl><dt>Email</dt><dd>{user.email}</dd><dt>Vai trò</dt><dd>{user.role === 'ADMIN' ? 'Quản trị viên' : 'Khách hàng'}</dd></dl>
    {error && <p role="alert" className="auth-page__error">{error}</p>}
    {message && <p role="status" className="auth-page__success">{message}</p>}
    <form className="auth-page__form" noValidate onSubmit={event => submit(event, 'name')} aria-busy={busy}>
      <div className="ui-field"><label htmlFor="profile-name">Họ tên</label>
        <input className="ui-input" id="profile-name" autoComplete="name" value={name}
          disabled={busy} onChange={event => setName(event.target.value)} required maxLength={80}
          aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'profile-name-error' : undefined} />
        {errors.name && <span id="profile-name-error" className="auth-page__error">{errors.name}</span>}</div>
      <button className="ui-button ui-button--primary" disabled={busy}>Lưu họ tên</button>
    </form>
    <h2>Đổi mật khẩu</h2>
    <form className="auth-page__form" noValidate onSubmit={event => submit(event, 'password')} aria-busy={busy}>
      {Object.entries({ currentPassword: 'Mật khẩu hiện tại', newPassword: 'Mật khẩu mới', confirmPassword: 'Xác nhận mật khẩu mới' }).map(([key, label]) =>
        <div className="ui-field" key={key}><label htmlFor={`profile-${key}`}>{label}</label>
          <PasswordInput id={`profile-${key}`} label={label.toLowerCase()} className="ui-input" required disabled={busy}
            autoComplete={key === 'currentPassword' ? 'current-password' : 'new-password'} value={passwords[key]}
            onChange={event => setPasswords(current => ({ ...current, [key]: event.target.value }))}
            aria-invalid={Boolean(errors[key])} aria-describedby={errors[key] ? `profile-${key}-error` : undefined} />
          {errors[key] && <span id={`profile-${key}-error`} className="auth-page__error">{errors[key]}</span>}</div>)}
      <button className="ui-button ui-button--primary" disabled={busy}>{busy ? 'Đang xử lý...' : 'Đổi mật khẩu'}</button>
    </form>
  </main>;
}
