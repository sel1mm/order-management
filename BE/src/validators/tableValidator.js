import { appError } from '../utils/appError.js';

export function validateTableInput(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)
    || Object.keys(body).some((key) => !['code', 'name', 'area'].includes(key))) throw appError(400, 'INVALID_INPUT');
  if (typeof body.code !== 'string' || !/^[A-Z0-9_-]{1,30}$/i.test(body.code.trim())
    || typeof body.name !== 'string' || !body.name.trim() || body.name.trim().length > 100
    || (body.area !== undefined && (typeof body.area !== 'string' || body.area.trim().length > 100))) throw appError(400, 'INVALID_INPUT');
  return { code: body.code.trim().toUpperCase(), name: body.name.trim(), area: body.area?.trim() ?? '' };
}

export function validateTableId(id) {
  if (typeof id !== 'string' || !/^[a-f\d]{24}$/i.test(id)) throw appError(400, 'INVALID_INPUT');
}
