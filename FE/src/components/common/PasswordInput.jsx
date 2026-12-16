import { useState } from 'react';
import './PasswordInput.css';

export default function PasswordInput({ label = 'mật khẩu', ...props }) {
  const [visible, setVisible] = useState(false);
  if (props.type && props.type !== 'password') return <input {...props} />;
  return <div className="password-input">
    <input {...props} type={visible ? 'text' : 'password'} />
    <button type="button" className="ui-button ui-button--secondary" disabled={props.disabled}
      aria-controls={props.id} aria-pressed={visible}
      aria-label={`${visible ? 'Ẩn' : 'Hiện'} ${label}`}
      onClick={() => setVisible(value => !value)}>{visible ? 'Ẩn' : 'Hiện'}</button>
  </div>;
}
