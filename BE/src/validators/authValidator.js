import { InputValidationError } from '../utils/inputValidationError.js';

const labels = { name: 'Họ tên', email: 'Email', password: 'Mật khẩu', currentPassword: 'Mật khẩu hiện tại', newPassword: 'Mật khẩu mới' };
function invalid(field, message) { throw new InputValidationError({ [field]: message }); }

function requireBody(body, fields) {
  if (!body || typeof body !== 'object' || Array.isArray(body)
    || ![Object.prototype, null].includes(Object.getPrototypeOf(body))) {
    invalid('form', 'Nội dung gửi lên phải là một đối tượng JSON.');
  }
  if (Reflect.ownKeys(body).some(key => !fields.includes(key))) {
    invalid('form', 'Có trường không được phép gửi hoặc cập nhật.');
  }
  for (const field of fields) {
    if (!Object.hasOwn(body, field)) invalid(field, `Vui lòng nhập ${labels[field].toLowerCase()}.`);
    if (typeof body[field] !== 'string') invalid(field, `${labels[field]} phải là chuỗi văn bản.`);
  }
}

export function isValidEmail(email) {
  return typeof email === 'string' && email.length <= 254
    && !/[\u0000-\u001f\u007f]/.test(email)
    && /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email);
}

function normalizeEmail(email) {
  const normalized = email.trim().toLowerCase();
  if (!normalized) invalid('email', 'Vui lòng nhập email.');
  if (normalized.length > 254) invalid('email', 'Email không được vượt quá 254 ký tự.');
  if (/\s|[\u0000-\u001f\u007f]/.test(normalized)) invalid('email', 'Email không được chứa khoảng trắng hoặc ký tự điều khiển bên trong.');
  if (!isValidEmail(normalized)) invalid('email', 'Email sai định dạng. Ví dụ: ten@example.com.');
  return normalized;
}

function validatePassword(password, field = 'password') {
  const label = labels[field];
  if (!password) invalid(field, `Vui lòng nhập ${label.toLowerCase()}.`);
  if (/\s/u.test(password)) invalid(field, `${label} không được chứa khoảng trắng.`);
  if (/[\u0000-\u001f\u007f]/.test(password)) invalid(field, `${label} chứa ký tự điều khiển không hợp lệ.`);
  if (password.length < 8) invalid(field, `${label} phải có ít nhất 8 ký tự.`);
  if (password.length > 72) invalid(field, `${label} không được vượt quá 72 ký tự.`);
  if (Buffer.byteLength(password, 'utf8') > 72) invalid(field, `${label} vượt quá 72 byte UTF-8. Hãy giảm số chữ có dấu hoặc emoji.`);
  return password;
}

function validateName(value) {
  const name = value.trim();
  if (!name) invalid('name', 'Vui lòng nhập họ tên.');
  if (name.length < 2) invalid('name', 'Họ tên phải có ít nhất 2 ký tự.');
  if (name.length > 80) invalid('name', 'Họ tên không được vượt quá 80 ký tự.');
  if (/[\u0000-\u001f\u007f]/.test(value)) invalid('name', 'Họ tên chứa ký tự không hợp lệ.');
  return name;
}

export function validateRegisterInput(body) {
  requireBody(body, ['name', 'email', 'password']);
  return { name: validateName(body.name), email: normalizeEmail(body.email), password: validatePassword(body.password) };
}

export function validateLoginInput(body) {
  requireBody(body, ['email', 'password']);
  return { email: normalizeEmail(body.email), password: validatePassword(body.password) };
}

export function validateProfileInput(body) {
  requireBody(body, ['name']);
  return { name: validateName(body.name) };
}

export function validatePasswordChangeInput(body) {
  requireBody(body, ['currentPassword', 'newPassword']);
  validatePassword(body.currentPassword, 'currentPassword');
  validatePassword(body.newPassword, 'newPassword');
  if (body.currentPassword === body.newPassword) invalid('newPassword', 'Mật khẩu mới phải khác mật khẩu hiện tại.');
  return body;
}
