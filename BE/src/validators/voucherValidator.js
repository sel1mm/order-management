import { AppError } from '../utils/appError.js';

function reject() { throw new AppError(400, 'INVALID_INPUT'); }
function object(value, keys) {
  if (!value || typeof value !== 'object' || Array.isArray(value)
    || ![Object.prototype, null].includes(Object.getPrototypeOf(value))
    || Object.keys(value).some((key) => !keys.includes(key))) reject();
}

export function validateVoucherInput(body, { partial = false } = {}) {
  const keys = ['code', 'discountType', 'discountValue', 'startsAt', 'expiresAt', 'usageLimit', 'isActive'];
  object(body, keys);
  const input = {};
  for (const [key, value] of Object.entries(body)) {
    if (key === 'code') {
      if (typeof value !== 'string' || !/^[A-Za-z0-9_-]{3,32}$/.test(value.trim())) reject();
      input.code = value.trim().toUpperCase();
    } else if (key === 'discountType') {
      if (!['PERCENT', 'FIXED'].includes(value)) reject();
      input.discountType = value;
    } else if (key === 'discountValue') {
      if (!Number.isSafeInteger(value) || value < 1 || value > 100000000) reject();
      input.discountValue = value;
    } else if (key === 'startsAt' || key === 'expiresAt') {
      if (typeof value !== 'string' || Number.isNaN(Date.parse(value))) reject();
      input[key] = new Date(value);
    } else if (key === 'usageLimit') {
      if (value !== null && (!Number.isSafeInteger(value) || value < 1)) reject();
      input.usageLimit = value;
    } else if (key === 'isActive') {
      if (typeof value !== 'boolean') reject();
      input.isActive = value;
    }
  }
  if (!partial && ['code', 'discountType', 'discountValue', 'startsAt', 'expiresAt'].some((key) => !Object.hasOwn(input, key))) reject();
  if (input.discountType === 'PERCENT' && input.discountValue > 100) reject();
  if (input.startsAt && input.expiresAt && input.expiresAt <= input.startsAt) reject();
  return input;
}

export function validateVoucherCode(body) {
  object(body, ['code', 'subtotal']);
  if (typeof body.code !== 'string' || !/^[A-Za-z0-9_-]{3,32}$/.test(body.code.trim())
    || !Number.isSafeInteger(body.subtotal) || body.subtotal <= 0) reject();
  return { code: body.code.trim().toUpperCase(), subtotal: body.subtotal };
}

export function validateVoucherId(id) {
  if (typeof id !== 'string' || !/^[a-f\d]{24}$/i.test(id)) reject();
}
