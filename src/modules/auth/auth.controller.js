const asyncHandler = require('../../utils/asyncHandler');
const { success } = require('../../utils/response');
const authService = require('./auth.service');

exports.registerStudent = asyncHandler(async (req, res) => {
  const { user, token } = await authService.register(req.body, 'student', req);
  success(res, 'Student registered successfully. Please verify your email.', { user: authService.sanitizeUser(user), emailToken: token }, 201);
});

exports.registerOwner = asyncHandler(async (req, res) => {
  const { user, token } = await authService.register(req.body, 'owner', req);
  success(res, 'Owner registered successfully. Please verify your email.', { user: authService.sanitizeUser(user), emailToken: token }, 201);
});

exports.login = asyncHandler(async (req, res) => {
  const data = await authService.login(req.body.email, req.body.password, req, res);
  success(res, 'Logged in successfully', data);
});

exports.refresh = asyncHandler(async (req, res) => {
  const token = req.cookies.refreshToken || req.body.refreshToken;
  const data = await authService.refresh(token, req, res);
  success(res, 'Token refreshed successfully', data);
});

exports.logout = asyncHandler(async (req, res) => {
  const token = req.cookies.refreshToken || req.body.refreshToken;
  await authService.logout(token, res);
  success(res, 'Logged out successfully');
});

exports.verifyEmail = asyncHandler(async (req, res) => {
  await authService.verifyEmail(req.body.token || req.query.token);
  success(res, 'Email verified successfully');
});

exports.forgotPassword = asyncHandler(async (req, res) => {
  const token = await authService.forgotPassword(req.body.email);
  success(res, 'If the email exists, a reset link has been sent', { resetToken: token });
});

exports.resetPassword = asyncHandler(async (req, res) => {
  await authService.resetPassword(req.body.token, req.body.password);
  success(res, 'Password reset successfully. Please login again.');
});
