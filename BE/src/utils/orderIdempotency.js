import { createHash } from 'node:crypto';
import { appError } from './appError.js';

export function validateIdempotencyKey(value) {
  if (value === undefined) return undefined;
  if (typeof value !== 'string' || !/^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i.test(value)) throw appError(400, 'INVALID_INPUT');
  return value.toLowerCase();
}

export function orderFingerprint(input) {
  const items = input.items.map(({ productId, quantity, note }) => ({ productId: productId.toLowerCase(), quantity, ...(note?.trim() ? { note: note.trim() } : {}) }))
    .sort((a, b) => a.productId.localeCompare(b.productId));
  return createHash('sha256').update(JSON.stringify({ items, note: input.note.trim(),
    ...(input.voucherCode ? { voucherCode: input.voucherCode } : {}),
    ...(input.tableContext ? { tableContext: input.tableContext } : {}), expectedTotalAmount: input.expectedTotalAmount })).digest('hex');
}
