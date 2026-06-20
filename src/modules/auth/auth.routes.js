const express = require('express');
const controller = require('./auth.controller');
const validators = require('./auth.validators');
const validate = require('../../middleware/validate');
const { authLimiter } = require('../../middleware/security');

const router = express.Router();

/**
 * @openapi
 * /auth/login:
 *   post:
 *     summary: Login and receive JWT tokens
 *     tags: [Auth]
 */
router.post('/register/student', authLimiter, validators.register, validate, controller.registerStudent);
router.post('/register/owner', authLimiter, validators.register, validate, controller.registerOwner);
router.post('/login', authLimiter, validators.login, validate, controller.login);
router.post('/refresh', controller.refresh);
router.post('/logout', controller.logout);
router.post('/verify-email', validators.token, validate, controller.verifyEmail);
router.post('/forgot-password', authLimiter, validators.forgotPassword, validate, controller.forgotPassword);
router.post('/reset-password', authLimiter, validators.resetPassword, validate, controller.resetPassword);

module.exports = router;