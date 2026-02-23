const ApiError = require('../src/utils/apiError');
const asyncHandler = require('../src/utils/asyncHandler');
const { hashPassword, verifyPassword } = require('../src/utils/password');
const {
  createAccessToken,
  createRefreshToken,
  verifyRefreshToken,
  hashToken
} = require('../src/utils/token');
const userModel = require('../models/userModel');

const buildAuthResponse = async (user) => {
  const roles = await userModel.getUserRoles(user.id);
  const tokenPayload = { sub: user.id, email: user.email, roles };

  const accessToken = createAccessToken(tokenPayload);
  const refreshToken = createRefreshToken({ sub: user.id });
  const refreshTokenHash = hashToken(refreshToken);

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await userModel.storeRefreshToken({ userId: user.id, tokenHash: refreshTokenHash, expiresAt });

  return {
    user: {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      roles
    },
    tokens: {
      accessToken,
      refreshToken
    }
  };
};

const register = asyncHandler(async (req, res) => {
  const { email, password, fullName } = req.body;

  const existingUser = await userModel.findByEmail(email);
  if (existingUser) {
    throw new ApiError(409, 'Email already registered');
  }

  const passwordHash = await hashPassword(password);
  const user = await userModel.createUser({ email, fullName, passwordHash });
  await userModel.assignRole(user.id, 'user');

  const payload = await buildAuthResponse(user);

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    ...payload
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await userModel.findByEmail(email);
  if (!user) {
    throw new ApiError(401, 'Invalid credentials');
  }

  const isPasswordValid = await verifyPassword(password, user.password_hash);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid credentials');
  }

  const payload = await buildAuthResponse(user);

  res.status(200).json({
    success: true,
    message: 'Logged in successfully',
    ...payload
  });
});

const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    throw new ApiError(400, 'refreshToken is required');
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch (_error) {
    throw new ApiError(401, 'Invalid refresh token');
  }

  const user = await userModel.findById(decoded.sub);
  if (!user) {
    throw new ApiError(401, 'Invalid refresh token');
  }

  const refreshTokenHash = hashToken(refreshToken);
  const isStored = await userModel.hasRefreshToken({ userId: user.id, tokenHash: refreshTokenHash });
  if (!isStored) {
    throw new ApiError(401, 'Refresh token expired or revoked');
  }

  await userModel.revokeRefreshToken({ userId: user.id, tokenHash: refreshTokenHash });
  const payload = await buildAuthResponse(user);

  res.status(200).json({
    success: true,
    message: 'Token refreshed',
    ...payload
  });
});

const logout = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (refreshToken) {
    const refreshTokenHash = hashToken(refreshToken);
    await userModel.revokeRefreshToken({ userId: req.user.sub, tokenHash: refreshTokenHash });
  }

  res.status(200).json({ success: true, message: 'Logged out successfully' });
});

const me = asyncHandler(async (req, res) => {
  const user = await userModel.findById(req.user.sub);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const roles = await userModel.getUserRoles(user.id);

  res.status(200).json({
    success: true,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      roles,
      createdAt: user.created_at
    }
  });
});

const listUsers = asyncHandler(async (_req, res) => {
  const users = await userModel.listUsersWithRoles();

  res.status(200).json({
    success: true,
    count: users.length,
    users
  });
});

module.exports = {
  register,
  login,
  refresh,
  logout,
  me,
  listUsers
};
