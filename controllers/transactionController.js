const ApiError = require('../src/utils/apiError');
const asyncHandler = require('../src/utils/asyncHandler');
const accountModel = require('../models/accountModel');
const transactionModel = require('../models/transactionModel');

const createTransaction = asyncHandler(async (req, res) => {
  const { accountId, categoryId, type, amount, merchant, note, occurredAt } = req.body;

  const account = await accountModel.findByIdForUser({
    accountId,
    userId: req.user.sub
  });

  if (!account) {
    throw new ApiError(404, 'Account not found');
  }

  let transaction;
  try {
    transaction = await transactionModel.createTransaction({
      userId: req.user.sub,
      accountId,
      categoryId,
      type,
      amount,
      merchant,
      note,
      occurredAt: occurredAt || new Date().toISOString()
    });
  } catch (error) {
    if (error.code === 'ACCOUNT_NOT_FOUND') {
      throw new ApiError(404, 'Account not found');
    }
    throw error;
  }

  res.status(201).json({
    success: true,
    message: 'Transaction created successfully',
    transaction
  });
});

const listTransactions = asyncHandler(async (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Math.min(Number(req.query.limit || 20), 100);

  const result = await transactionModel.listTransactions({
    userId: req.user.sub,
    accountId: req.query.accountId,
    type: req.query.type,
    from: req.query.from,
    to: req.query.to,
    page,
    limit
  });

  res.status(200).json({
    success: true,
    ...result
  });
});

const monthlySummary = asyncHandler(async (req, res) => {
  const month = req.query.month || new Date().toISOString().slice(0, 10);

  const summary = await transactionModel.getMonthlySummary({
    userId: req.user.sub,
    monthDate: month
  });

  res.status(200).json({
    success: true,
    summary
  });
});

module.exports = {
  createTransaction,
  listTransactions,
  monthlySummary
};
