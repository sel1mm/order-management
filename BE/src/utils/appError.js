const SAFE_ERRORS = Object.freeze({
  INVALID_INPUT: Object.freeze({ status: 400, message: 'Yêu cầu không hợp lệ.' }),
  UNAUTHENTICATED: Object.freeze({ status: 401, message: 'Vui lòng đăng nhập.' }),
  FORBIDDEN: Object.freeze({ status: 403, message: 'Bạn không có quyền thực hiện thao tác này.' }),
  NOT_FOUND: Object.freeze({ status: 404, message: 'Không tìm thấy tài nguyên.' }),
  EMAIL_EXISTS: Object.freeze({ status: 409, message: 'Email đã được sử dụng.' }),
  ORDER_CONFLICT: Object.freeze({ status: 409, message: 'Đơn hàng đã thay đổi. Vui lòng tải lại.' }),
  PRODUCT_UNAVAILABLE: Object.freeze({ status: 409, message: 'Món ăn hiện không khả dụng.' }),
});

export class AppError extends Error {
  constructor(status, code) {
    const safeError = SAFE_ERRORS[code];

    if (!safeError || status !== safeError.status) {
      throw new TypeError('AppError requires an allowlisted code and matching 4xx status.');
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
