const express = require('express');
const { body, query } = require('express-validator');
const authMiddleware = require('../src/middleware/authMiddleware');
const validate = require('../src/middleware/validate');
const transactionController = require('../controllers/transactionController');

const router = express.Router();

router.use(authMiddleware);

router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }).withMessage('page must be >= 1'),
    query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('limit must be between 1-100'),
    query('type').optional().isIn(['credit', 'debit']).withMessage('Invalid transaction type')
  ],
  validate,
  transactionController.listTransactions
);

router.get('/summary/monthly', transactionController.monthlySummary);

router.post(
  '/',
  [
    body('accountId').isUUID().withMessage('accountId must be a UUID'),
    body('categoryId').optional({ nullable: true }).isUUID().withMessage('categoryId must be a UUID'),
    body('type').isIn(['credit', 'debit']).withMessage('type must be credit or debit'),
    body('amount').isFloat({ gt: 0 }).withMessage('amount must be greater than 0'),
    body('merchant').optional().isString(),
    body('note').optional().isString(),
    body('occurredAt').optional().isISO8601().withMessage('occurredAt must be a valid date')
  ],
  validate,
  transactionController.createTransaction
);

module.exports = router;
