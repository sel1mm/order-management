export function notFound(req, res) {
  res.status(404).json({ success: false, message: 'Không tìm thấy tài nguyên.' });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const status = Number.isInteger(error.status) && error.status >= 400 && error.status <= 599
    ? error.status
    : 500;
  // Không trả error.message/stack: có thể chứa payload, URI hoặc thông tin bí mật.
  const messages = {
    400: 'Yêu cầu không hợp lệ.',
    413: 'Nội dung yêu cầu quá lớn.',
    415: 'Định dạng nội dung không được hỗ trợ.',
  };
  res.status(status).json({
    success: false,
    message: status >= 500 ? 'Lỗi máy chủ nội bộ.' : (messages[status] ?? 'Yêu cầu thất bại.'),
  });
}
