import { AppError } from '../utils/appError.js';

export function isOrderId(value) {
  return typeof value === 'string' && /^[a-f\d]{24}$/i.test(value);
}

function reject() {
  throw new AppError(400, 'INVALID_INPUT');
}

function exactObject(value, keys, required = keys) {
  if (!value || typeof value !== 'object' || Array.isArray(value)
    || ![Object.prototype, null].includes(Object.getPrototypeOf(value))
    || Object.keys(value).some((key) => !keys.includes(key))
    || required.some((key) => !Object.hasOwn(value, key))) reject();
}

export function validateOrderStatus(body) {
  exactObject(body, ['status', 'version']);
  if (!['CONFIRMED', 'REJECTED'].includes(body.status)
    || !Number.isSafeInteger(body.version) || body.version < 0) reject();
  return { status: body.status, version: body.version };
}

export function validateOrderVersion(body) {
  exactObject(body, ['version']);
  if (!Number.isSafeInteger(body.version) || body.version < 0) reject();
  return { version: body.version };
}

export function validateOrderInput(body, { editing = false } = {}) {
  const keys = ['items', 'note', 'voucherCode', 'expectedTotalAmount', ...(editing ? ['version'] : [])];
  exactObject(body, keys, editing ? ['items', 'note', 'expectedTotalAmount', 'version'] : ['items', 'expectedTotalAmount']);
  if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 20) reject();
  const ids = new Set();
  const items = body.items.map((item) => {
    exactObject(item, ['productId', 'quantity', 'note'], ['productId', 'quantity']);
    if (Object.hasOwn(item, 'note') && (typeof item.note !== 'string' || item.note.trim().length > 200)) reject();
    if (!isOrderId(item.productId) || !Number.isSafeInteger(item.quantity)
      || item.quantity < 1 || item.quantity > 99) reject();
    const productId = item.productId.toLowerCase();
    if (ids.has(productId)) reject();
    ids.add(productId);
    return { productId, quantity: item.quantity, note: item.note?.trim() ?? '' };
  });
  if (!Number.isSafeInteger(body.expectedTotalAmount) || body.expectedTotalAmount <= 0) reject();
  if (Object.hasOwn(body, 'note') && (typeof body.note !== 'string' || body.note.trim().length > 500)) reject();
  if (Object.hasOwn(body, 'voucherCode') && body.voucherCode !== null
    && (typeof body.voucherCode !== 'string' || !/^[A-Za-z0-9_-]{3,32}$/.test(body.voucherCode.trim()))) reject();
  const result = { items, note: body.note?.trim() ?? '', expectedTotalAmount: body.expectedTotalAmount };
  if (body.voucherCode) result.voucherCode = body.voucherCode.trim().toUpperCase();
  if (editing) result.version = validateOrderVersion({ version: body.version }).version;
  return result;
}
