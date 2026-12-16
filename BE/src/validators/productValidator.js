import { AppError } from '../utils/appError.js';

const CREATE_FIELDS = ['name', 'description', 'category', 'price', 'imageUrl', 'isAvailable'];
const REQUIRED_CREATE_FIELDS = ['name', 'category', 'price'];

export function isProductId(value) {
  return typeof value === 'string' && /^[a-f\d]{24}$/i.test(value);
}

function reject() {
  throw new AppError(400, 'INVALID_INPUT');
}

function exactObject(value, allowedFields) {
  if (!value || typeof value !== 'object' || Array.isArray(value)
    || ![Object.prototype, null].includes(Object.getPrototypeOf(value))
    || Object.keys(value).some((key) => !allowedFields.includes(key))) reject();
}

function validateField(field, value) {
  if (field === 'name') {
    if (typeof value !== 'string' || value.trim().length < 2 || value.trim().length > 100) reject();
    return value.trim();
  }
  if (field === 'description') {
    if (typeof value !== 'string' || value.trim().length > 500) reject();
    return value.trim();
  }
  if (field === 'category') {
    if (!['FOOD', 'DRINK'].includes(value)) reject();
    return value;
  }
  if (field === 'price') {
    if (!Number.isSafeInteger(value) || value < 1 || value > 10000000) reject();
    return value;
  }
  if (field === 'imageUrl') {
    if (typeof value !== 'string' || value.length > 2048) reject();
    const imageUrl = value.trim();
    if (imageUrl && !/^\/images\/products\/[a-z0-9]+(?:-[a-z0-9]+)*\.(?:svg|jpg|jpeg|png|webp)$/.test(imageUrl)) {
      try {
        const url = new URL(imageUrl);
        if (url.protocol !== 'https:' || !url.hostname || url.username || url.password) reject();
      } catch {
        reject();
      }
    }
    return imageUrl;
  }
  if (field === 'isAvailable') {
    if (typeof value !== 'boolean') reject();
    return value;
  }
  reject();
}

export function validateProductInput(body, { partial = false } = {}) {
  const fields = partial ? CREATE_FIELDS.filter((field) => field !== 'isActive') : CREATE_FIELDS;
  exactObject(body, fields);

  const keys = Object.keys(body);
  if (partial ? keys.length === 0 : REQUIRED_CREATE_FIELDS.some((field) => !Object.hasOwn(body, field))) reject();

  return Object.fromEntries(keys.map((field) => [field, validateField(field, body[field])]));
}
