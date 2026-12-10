
const errorMiddleware = (err, req, res, next) => {
  console.error(`[${new Date().toISOString()}]`, {
    method: req.method,
    path: req.originalUrl,
    message: err.message
  });

  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || 'Đã xảy ra lỗi máy chủ.';

  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join(', ');
  }

  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'ID hoặc dữ liệu không hợp lệ.';
  }

  if (err.code === 11000) {
    statusCode = 409;
    message = 'Dữ liệu đã tồn tại trong hệ thống.';
  }

  if (err.name === 'MulterError') {
    statusCode = 400;
    message = err.message;
  }

  return res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development'
      ? { stack: err.stack }
      : {})
  });
};

module.exports = errorMiddleware;
