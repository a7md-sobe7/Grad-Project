const { body } = require('express-validator');

const updateMe = [
  body('fullName').optional().trim().isLength({ min: 2, max: 120 }),
  body('phone').optional().trim().isLength({ min: 8, max: 20 }),
  body('preferredLanguage').optional().isIn(['en', 'ar']),
  body('gender').optional().isIn(['male', 'female', 'other', 'prefer_not_to_say']),
];

const adminUpdate = [
  body('role').optional().isIn(['student', 'owner', 'admin', 'super_admin']),
  body('isVerified').optional().isBoolean(),
  body('isBlocked').optional().isBoolean(),
];

module.exports = { updateMe, adminUpdate };
