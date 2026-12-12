import { AppError } from "../utils/appError.js";

export function notFound(req, res) {
  res.status(404).json({
    success: false,
    message: "Không tìm thấy tài nguyên.",
  });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  // Chỉ tin thông báo từ AppError do ứng dụng chủ động tạo.
  if (error instanceof AppError) {
    return res.status(error.status).json({
      success: false,
      message: error.message,
    });
  }

  // Xử lý lỗi HTTP từ Express/body-parser.
  const status = [400, 413, 415].includes(error.status) ? error.status : 500;

  const messages = {
    400: "Yêu cầu không hợp lệ.",
    413: "Nội dung yêu cầu quá lớn.",
    415: "Định dạng nội dung không được hỗ trợ.",
  };

  return res.status(status).json({
    success: false,
    message: status === 500 ? "Lỗi máy chủ nội bộ." : messages[status],
  });
}
