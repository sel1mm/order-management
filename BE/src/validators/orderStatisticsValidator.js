import { appError } from '../utils/appError.js';
const day = 86400000;
const offset = 7 * 3600000;
function reject() { throw appError(400, 'INVALID_INPUT'); }
function parseDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) reject();
  const date = new Date(`${value}T00:00:00.000Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) reject();
  return date.getTime() - offset;
}
export function validateStatisticsQuery(query, now = new Date()) {
  if (!query || Object.keys(query).some((key) => !['period', 'fromDate', 'toDate'].includes(key))) reject();
  const period = query.period ?? '30d';
  if (!['7d', '30d', '90d', '12m', 'custom'].includes(period)) reject();
  let start;
  let end;
  if (period === 'custom') {
    start = parseDate(query.fromDate);
    end = parseDate(query.toDate) + day;
    if (end <= start || end - start > 366 * day) reject();
  } else {
    if (query.fromDate !== undefined || query.toDate !== undefined) reject();
    const local = new Date(now.getTime() + offset);
    end = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + 1) - offset;
    if (period === '12m') start = Date.UTC(local.getUTCFullYear(), local.getUTCMonth() - 11, 1) - offset;
    else start = end - Number(period.slice(0, -1)) * day;
  }
  return { start: new Date(start), end: new Date(end), granularity: period === '12m' ? 'month' : 'day', period, timezone: 'Asia/Ho_Chi_Minh' };
}
