import { AppError } from '../utils/appError.js';
import { InputValidationError } from '../utils/inputValidationError.js';

const SAFE_HTTP_ERRORS = Object.freeze({
  400: 'Yêu cầu không hợp lệ.',
  413: 'Nội dung yêu cầu quá lớn.',
  415: 'Định dạng nội dung không được hỗ trợ.',
});

export function notFound(req, res) {
  res.status(404).json({
    success: false,
    message: 'Không tìm thấy tài nguyên.',
  });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof AppError) {
    return res.status(error.status).json({
      success: false,
      message: error.message,
    });
  }

  if (error instanceof InputValidationError) {
    return res.status(400).json({ success: false, message: error.message, errors: error.errors });
  }

  // Driver connectivity failures are unavailable, never raw database messages.
  if (['MongoNetworkError', 'MongoNetworkTimeoutError', 'MongoServerSelectionError',
    'MongooseServerSelectionError', 'MongoNotConnectedError', 'MongoTopologyClosedError'].includes(error?.name)) {
    return res.status(503).json({
      success: false,
      message: 'Dịch vụ tạm thời không khả dụng. Vui lòng thử lại sau.',
    });
  }

  // Express/body-parser errors expose only a generic message for known client errors.
  const status = SAFE_HTTP_ERRORS[error.status] ? error.status : 500;

  return res.status(status).json({
    success: false,
    message: status === 500 ? 'Lỗi máy chủ nội bộ.' : SAFE_HTTP_ERRORS[status],
  });
}
