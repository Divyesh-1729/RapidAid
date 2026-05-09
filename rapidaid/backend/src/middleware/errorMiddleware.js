const { logger } = require('../utils/logger');

const errorMiddleware = (err, req, res, next) => {
  const isDev = process.env.NODE_ENV === 'development';
  const statusCode = err.statusCode || 500;
  const errorType = err.errorType || 'ServerError';

  logger.error(`[${errorType}] ${err.message}`, {
    path: req.path,
    method: req.method,
    stack: isDev ? err.stack : undefined,
  });

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal server error',
    errorType,
    ...(isDev && { stack: err.stack }),
  });
};

module.exports = errorMiddleware;

