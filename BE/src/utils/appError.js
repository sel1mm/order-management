const SAFE_ERRORS = Object.freeze({
  TABLE_UNAVAILABLE: Object.freeze({ status: 409, message: 'Bàn hiện không nhận gọi món. Vui lòng nhờ nhân viên hỗ trợ.' }),
  TABLE_BUSY: Object.freeze({ status: 409, message: 'Bàn đang được xử lý. Vui lòng thử lại hoặc nhờ nhân viên hỗ trợ.' }),
  TABLE_CODE_EXISTS: Object.freeze({ status: 409, message: 'Mã bàn đã được sử dụng.' }),
  TABLE_PENDING_ORDERS: Object.freeze({ status: 409, message: 'Cần xử lý các đơn đang chờ trước khi đóng phiên.' }),
  CURRENT_PASSWORD_INVALID: Object.freeze({ status: 400, message: 'Mật khẩu hiện tại không đúng hoặc đã thay đổi. Vui lòng thử lại.' }),
  INVALID_INPUT: Object.freeze({ status: 400, message: 'Yêu cầu không hợp lệ.' }),
  UNAUTHENTICATED: Object.freeze({ status: 401, message: 'Vui lòng đăng nhập.' }),
  INVALID_CREDENTIALS: Object.freeze({ status: 401, message: 'Email hoặc mật khẩu không đúng.' }),
  DATABASE_UNAVAILABLE: Object.freeze({ status: 503, message: 'Dịch vụ tạm thời không khả dụng. Vui lòng thử lại sau.' }),
  FORBIDDEN: Object.freeze({ status: 403, message: 'Bạn không có quyền thực hiện thao tác này.' }),
  NOT_FOUND: Object.freeze({ status: 404, message: 'Không tìm thấy tài nguyên.' }),
  EMAIL_EXISTS: Object.freeze({ status: 409, message: 'Email đã được sử dụng.' }),
  ORDER_NOT_FOUND: Object.freeze({ status: 404, message: 'Không tìm thấy đơn hàng.' }),
  ORDER_CONFLICT: Object.freeze({ status: 409, message: 'Đơn đã thay đổi hoặc không còn chờ xác nhận. Vui lòng tải lại.' }),
  PRICE_CHANGED: Object.freeze({ status: 409, message: 'Giá món đã thay đổi. Vui lòng tải lại menu và kiểm tra tổng tiền.' }),
  PRODUCT_UNAVAILABLE: Object.freeze({ status: 409, message: 'Món ăn hiện không khả dụng.' }),
  VOUCHER_INVALID: Object.freeze({ status: 400, message: 'Mã voucher không hợp lệ, đã hết hạn hoặc hết lượt sử dụng.' }),
  VOUCHER_CODE_EXISTS: Object.freeze({ status: 409, message: 'Mã voucher đã được sử dụng.' }),
});

export class AppError extends Error {
  constructor(status, code) {
    const safeError = SAFE_ERRORS[code];

    if (!safeError || status !== safeError.status) {
      throw new TypeError('AppError requires an allowlisted code and matching status.');
    }

    super(safeError.message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
  }
}

export function appError(status, code) {
  return new AppError(status, code);
}
