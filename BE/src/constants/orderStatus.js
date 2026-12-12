export const ORDER_STATUSES = Object.freeze([
  "PENDING",
  "CONFIRMED",
  "CANCELLED",
  "REJECTED",
]);

export function isOrderStatus(value) {
  return ORDER_STATUSES.includes(value);
}

export const ORDER_STATUS_PRESENTATION = Object.freeze({
  PENDING: Object.freeze({
    label: "Chờ xác nhận",
    text: "#854d0e",
    background: "#fef3c7",
  }),
  CONFIRMED: Object.freeze({
    label: "Đã xác nhận",
    text: "#166534",
    background: "#dcfce7",
  }),
  CANCELLED: Object.freeze({
    label: "Khách đã hủy",
    text: "#595959",
    background: "#eeeeee",
  }),
  REJECTED: Object.freeze({
    label: "Đã từ chối",
    text: "#b00020",
    background: "#fff1f2",
  }),
});
