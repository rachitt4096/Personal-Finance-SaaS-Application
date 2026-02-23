const express = require('express');
const { body } = require('express-validator');
const authMiddleware = require('../src/middleware/authMiddleware');
const authorize = require('../src/middleware/authorize');
const validate = require('../src/middleware/validate');
const authController = require('../controllers/authController');

const router = express.Router();

router.post(
  '/register',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password')
      .isLength({ min: 8 })
      .withMessage('Password must be at least 8 characters long'),
    body('fullName').trim().isLength({ min: 2 }).withMessage('fullName is required')
  ],
  validate,
  authController.register
);

router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required')
  ],
  validate,
  authController.login
);

router.post('/refresh', authController.refresh);
router.post('/logout', authMiddleware, authController.logout);
router.get('/me', authMiddleware, authController.me);
router.get('/admin/users', authMiddleware, authorize('admin'), authController.listUsers);

module.exports = router;
