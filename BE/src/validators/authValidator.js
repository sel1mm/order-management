// Pure input validation: no HTTP or database dependency. The shared handler
// already sanitizes status 400; business error mapping belongs to INT-02.
function invalidInput() {
  const error = new Error('Dữ liệu xác thực không hợp lệ.');
  error.status = 400;
  throw error;
}

function requireBody(body, fields) {
  if (!body || typeof body !== 'object' || Array.isArray(body)
    || ![Object.prototype, null].includes(Object.getPrototypeOf(body))
    || Reflect.ownKeys(body).some((key) => !fields.includes(key))
    || fields.some((key) => !Object.hasOwn(body, key) || typeof body[key] !== 'string')) {
    invalidInput();
  }
}

export function isValidEmail(email) {
  return typeof email === 'string' && email.length <= 254
    && /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email);
}

function normalizeEmail(email) {
  const normalized = email.trim().toLowerCase();
  if (!isValidEmail(normalized)) invalidInput();
  return normalized;
}

function validatePassword(password) {
  if (password.length < 8 || password.length > 72
    || Buffer.byteLength(password, 'utf8') > 72) {
    invalidInput();
  }
  return password;
}

export function validateRegisterInput(body) {
  requireBody(body, ['name', 'email', 'password']);
  const name = body.name.trim();
  if (name.length < 2 || name.length > 80) invalidInput();
  return { name, email: normalizeEmail(body.email), password: validatePassword(body.password) };
}

export function validateLoginInput(body) {
  requireBody(body, ['email', 'password']);
  return { email: normalizeEmail(body.email), password: validatePassword(body.password) };
}
