import { appError } from '../utils/appError.js';

const invalid = () => { throw appError(400, 'INVALID_INPUT'); };

export function escapeSearch(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function integer(value, fallback, max) {
  if (value === undefined) return fallback;
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) invalid();
  const result = Number(value);
  if (!Number.isSafeInteger(result) || result > max) invalid();
  return result;
}

export function validateListQuery(query, type) {
  const allowed = type === 'products'
    ? ['search', 'category', 'isAvailable', 'includeInactive', 'isActive', 'minPrice', 'maxPrice', 'page', 'limit']
    : ['search', 'status', 'fromDate', 'toDate', 'page', 'limit'];
  if (!query || Object.keys(query).some((key) => !allowed.includes(key))
    || Object.values(query).some((value) => typeof value !== 'string')) invalid();
  const result = { page: integer(query.page, 1, 1000000), limit: integer(query.limit, 10, 50) };
  if (query.search !== undefined) {
    result.search = query.search.trim();
    if (result.search.length > 100) invalid();
  }
  if (type === 'products') {
    if (query.category !== undefined) {
      if (!['FOOD', 'DRINK'].includes(query.category)) invalid();
      result.category = query.category;
    }
    for (const key of ['isAvailable', 'includeInactive', 'isActive']) {
      if (query[key] !== undefined) {
        if (!['true', 'false'].includes(query[key])) invalid();
        result[key] = query[key] === 'true';
      }
    }
    for (const key of ['minPrice', 'maxPrice']) {
      if (query[key] !== undefined) {
        if (!/^\d+$/.test(query[key]) || !Number.isSafeInteger(Number(query[key]))
          || Number(query[key]) > 10000000) invalid();
        result[key] = Number(query[key]);
      }
    }
    if (result.minPrice !== undefined && result.maxPrice !== undefined && result.minPrice > result.maxPrice) invalid();
  } else {
    if (query.status !== undefined) {
      if (!['PENDING', 'CONFIRMED', 'CANCELLED', 'REJECTED'].includes(query.status)) invalid();
      result.status = query.status;
    }
    for (const key of ['fromDate', 'toDate']) {
      if (query[key] !== undefined) {
        const value = query[key];
        if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(Date.parse(value))
          || new Date(value).toISOString().slice(0, 10) !== value) invalid();
        result[key] = value;
      }
    }
    if (result.fromDate && result.toDate && result.fromDate > result.toDate) invalid();
  }
  return result;
}
