const ApiError = require('../src/utils/apiError');
const asyncHandler = require('../src/utils/asyncHandler');
const accountModel = require('../models/accountModel');

const getAccounts = asyncHandler(async (req, res) => {
  const accounts = await accountModel.listByUserId(req.user.sub);

  res.status(200).json({
    success: true,
    count: accounts.length,
    accounts
  });
});

const createAccount = asyncHandler(async (req, res) => {
  const { name, type, currency = 'USD', openingBalance = 0 } = req.body;

  const account = await accountModel.createAccount({
    userId: req.user.sub,
    name,
    type,
    currency,
    openingBalance
  });

  if (!account) {
    throw new ApiError(500, 'Failed to create account');
  }

  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    account
  });
});

module.exports = {
  getAccounts,
  createAccount
};
