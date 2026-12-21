const { rateLimit } = require('express-rate-limit');
const { failure } = require('../utils/apiResponse');

const handler = (req, res) =>
  failure(res, 'Too many requests, please try again later', 429);

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  handler,
});

// Successful logins do not count, so legitimate users are not locked out.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler,
  skipSuccessfulRequests: true,
});

module.exports = { apiLimiter, authLimiter };
