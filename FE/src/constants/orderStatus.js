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
    text: "#166534",
    background: "#dcfce7",
  }),
  CONFIRMED: Object.freeze({
    label: "Đã xác nhận",
    text: "#1d4ed8",
    background: "#dbeafe",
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
