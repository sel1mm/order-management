export function validateName(name) {
  if (!name.trim()) return 'Vui lòng nhập họ tên.';
  if (name.trim().length < 2) return 'Họ tên phải có ít nhất 2 ký tự.';
  if (name.trim().length > 80) return 'Họ tên không được vượt quá 80 ký tự.';
  if (/[\u0000-\u001f\u007f]/.test(name)) return 'Họ tên chứa ký tự không hợp lệ.';
  return '';
}

export function validatePassword(password, label = 'Mật khẩu') {
  if (!password) return `Vui lòng nhập ${label.toLowerCase()}.`;
  if (/\s/u.test(password)) return `${label} không được chứa khoảng trắng.`;
  if (/[\u0000-\u001f\u007f]/.test(password)) return `${label} chứa ký tự điều khiển không hợp lệ.`;
  if (password.length < 8) return `${label} phải có ít nhất 8 ký tự.`;
  if (password.length > 72) return `${label} không được vượt quá 72 ký tự.`;
  if (new TextEncoder().encode(password).length > 72) return `${label} vượt quá 72 byte UTF-8. Hãy giảm số chữ có dấu hoặc emoji.`;
  return '';
}

export function validateCredentials({ email, password }) {
  const errors = {};
  const normalized = email.trim().toLowerCase();
  if (!normalized) errors.email = 'Vui lòng nhập email.';
  else if (normalized.length > 254) errors.email = 'Email không được vượt quá 254 ký tự.';
  else if (/\s|[\u0000-\u001f\u007f]/.test(normalized)) errors.email = 'Email không được chứa khoảng trắng hoặc ký tự điều khiển bên trong.';
  else if (!/^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(normalized)) errors.email = 'Email sai định dạng. Ví dụ: ten@example.com.';
  const passwordError = validatePassword(password);
  if (passwordError) errors.password = passwordError;
  return errors;
}

export function validateRegistration(values) {
  const errors = validateCredentials(values);
  const nameError = validateName(values.name);
  if (nameError) errors.name = nameError;
  if (!values.confirmPassword) errors.confirmPassword = 'Vui lòng xác nhận mật khẩu.';
  else if (values.confirmPassword !== values.password) errors.confirmPassword = 'Mật khẩu xác nhận không khớp.';
  return errors;
}

export function validatePasswordChange(values) {
  const errors = {};
  for (const field of ['currentPassword', 'newPassword']) {
    const message = validatePassword(values[field], field === 'currentPassword' ? 'Mật khẩu hiện tại' : 'Mật khẩu mới');
    if (message) errors[field] = message;
  }
  if (!values.confirmPassword) errors.confirmPassword = 'Vui lòng xác nhận mật khẩu mới.';
  else if (values.confirmPassword !== values.newPassword) errors.confirmPassword = 'Mật khẩu xác nhận không khớp.';
  if (values.newPassword && values.currentPassword === values.newPassword) errors.newPassword = 'Mật khẩu mới phải khác mật khẩu hiện tại.';
  return errors;
}
