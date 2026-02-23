const jwt = require('jsonwebtoken');
const env = require('../../config/env');
const ApiError = require('../utils/apiError');

const authMiddleware = (req, _res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new ApiError(401, 'Missing or invalid authorization header'));
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = jwt.verify(token, env.jwtAccessSecret);
    req.user = payload;
    return next();
  } catch (_error) {
    return next(new ApiError(401, 'Token expired or invalid'));
  }
};

module.exports = authMiddleware;
