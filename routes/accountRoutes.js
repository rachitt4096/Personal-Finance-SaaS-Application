const express = require('express');
const { body } = require('express-validator');
const authMiddleware = require('../src/middleware/authMiddleware');
const validate = require('../src/middleware/validate');
const accountController = require('../controllers/accountController');

const router = express.Router();

router.use(authMiddleware);

router.get('/', accountController.getAccounts);

router.post(
  '/',
  [
    body('name').trim().isLength({ min: 2 }).withMessage('Account name is required'),
    body('type')
      .isIn(['checking', 'savings', 'credit', 'investment', 'cash'])
      .withMessage('Invalid account type'),
    body('currency').optional().isLength({ min: 3, max: 3 }).withMessage('Use ISO currency code'),
    body('openingBalance').optional().isFloat().withMessage('openingBalance must be numeric')
  ],
  validate,
  accountController.createAccount
);

module.exports = router;
