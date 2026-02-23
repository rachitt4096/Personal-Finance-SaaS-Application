const ApiError = require('../utils/apiError');

const authorize = (...allowedRoles) => (req, _res, next) => {
  const roles = req.user?.roles || [];
  const isAllowed = allowedRoles.some((role) => roles.includes(role));

  if (!isAllowed) {
    return next(new ApiError(403, 'You do not have permission to perform this action'));
  }

  return next();
};

module.exports = authorize;
