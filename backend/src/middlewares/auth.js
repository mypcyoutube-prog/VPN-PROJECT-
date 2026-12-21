const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { failure } = require('../utils/apiResponse');

// Access token payload: { sub, kind: 'user' | 'admin', role?, tier? }
function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return failure(res, 'Authentication required', 401);
  }

  try {
    req.auth = jwt.verify(token, env.JWT_ACCESS_SECRET);
    return next();
  } catch (error) {
    return failure(res, 'Invalid or expired access token', 401);
  }
}

module.exports = { authenticate };
