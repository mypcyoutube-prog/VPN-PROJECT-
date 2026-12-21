const { failure } = require('../utils/apiResponse');

function adminOnly(req, res, next) {
  if (!req.auth || req.auth.kind !== 'admin') {
    return failure(res, 'Admin access required', 403);
  }
  return next();
}

function authorizeRoles(...roles) {
  return (req, res, next) => {
    if (!req.auth || !roles.includes(req.auth.role)) {
      return failure(res, 'Insufficient role', 403);
    }
    return next();
  };
}

module.exports = { adminOnly, authorizeRoles };
