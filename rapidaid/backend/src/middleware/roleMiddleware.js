const { AuthorizationError } = require('../errors');

const requireRole =
  (...roles) =>
  (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AuthorizationError('Access denied'));
    }
    return next();
  };

module.exports = { requireRole };

