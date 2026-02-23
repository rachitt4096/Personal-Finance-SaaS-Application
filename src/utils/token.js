const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const env = require('../../config/env');

const createAccessToken = (payload) =>
  jwt.sign(payload, env.jwtAccessSecret, { expiresIn: env.jwtAccessExpiresIn });

const createRefreshToken = (payload) =>
  jwt.sign(payload, env.jwtRefreshSecret, { expiresIn: env.jwtRefreshExpiresIn });

const verifyRefreshToken = (token) => jwt.verify(token, env.jwtRefreshSecret);

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

module.exports = {
  createAccessToken,
  createRefreshToken,
  verifyRefreshToken,
  hashToken
};
