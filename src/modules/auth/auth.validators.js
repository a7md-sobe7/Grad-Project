const { body } = require('express-validator');

const register = [
  body('fullName').trim().isLength({ min: 2, max: 120 }).withMessage('Full name must be 2-120 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('phone').trim().isLength({ min: 8, max: 20 }).withMessage('Valid phone number is required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  body('preferredLanguage').optional().isIn(['en', 'ar']),
  body('gender').optional().isIn(['male', 'female', 'other', 'prefer_not_to_say']),
];

const login = [body('email').isEmail().normalizeEmail(), body('password').notEmpty()];
const token = [body('token').notEmpty().withMessage('Token is required')];
const forgotPassword = [body('email').isEmail().normalizeEmail()];
const resetPassword = [body('token').notEmpty(), body('password').isLength({ min: 8 })];

module.exports = { register, login, token, forgotPassword, resetPassword };
