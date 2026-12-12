export const ORDER_STATUSES = Object.freeze([
  'PENDING',
  'CONFIRMED',
  'CANCELLED',
  'REJECTED',
]);

export function isOrderStatus(value) {
  return ORDER_STATUSES.includes(value);
}
