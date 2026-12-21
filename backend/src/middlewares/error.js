const env = require('../config/env');
const { failure } = require('../utils/apiResponse');
const logger = require('../utils/logger').createLogger('error');

function notFound(req, res) {
  return failure(res, `Route not found: ${req.method} ${req.originalUrl}`, 404);
}

function errorHandler(err, req, res, next) {
  // Unique constraint violation from Prisma.
  if (err.code === 'P2002') {
    return failure(res, 'Record already exists', 409);
  }

  const status = err.statusCode || 500;
  if (status >= 500) {
    logger.error(err.message, { path: req.originalUrl });
  }

  const message =
    status >= 500 && env.isProduction ? 'Internal server error' : err.message;
  return failure(res, message, status, err.errors);
}

module.exports = { notFound, errorHandler };
