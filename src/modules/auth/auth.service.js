const jwt = require('jsonwebtoken');
const { v4: uuid } = require('uuid');
const User = require('../users/user.model');
const ApiError = require('../../utils/ApiError');
const env = require('../../config/env');
const { sendEmail } = require('../../services/email.service');
const templates = require('../../utils/emailTemplates');
const { signAccessToken, signRefreshToken, signEmailVerificationToken, signPasswordResetToken, hashToken } = require('../../utils/tokens');
const logger = require('../../config/logger');

function setRefreshCookie(res, token) {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: env.isProduction ? 'none' : 'lax',
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
}

async function register(payload, role, req) {
  if (!['student', 'owner'].includes(role)) throw new ApiError(400, 'Invalid registration role');
  const user = await User.create({ ...payload, role, isVerified: true });
  const token = signEmailVerificationToken(user);
  const url = `${env.clientUrl}/verify-email?token=${token}`;
  try {
    await sendEmail({ to: user.email, ...templates.verification({ name: user.fullName, url }) });
  } catch (error) {
    logger.error({ err: error }, 'Failed to send verification email');
    // Print the token to the terminal so the user can copy it!
    console.log('\n\n--- TESTING VERIFICATION TOKEN ---');
    console.log(token);
    console.log('----------------------------------\n\n');
  }
  return { user, token };
}

async function login(email, password, req, res) {
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) throw new ApiError(401, 'Invalid email or password');
  if (user.isBlocked) throw new ApiError(403, 'Account is suspended');
  // if (!user.isVerified) throw new ApiError(403, 'Email verification is required');

  const sessionId = uuid();
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user, sessionId);
  user.refreshTokens.push({
    tokenHash: hashToken(refreshToken),
    sessionId,
    userAgent: req.get('user-agent'),
    ip: req.ip,
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  });
  user.lastLogin = new Date();
  await user.save();
  setRefreshCookie(res, refreshToken);
  return { user: sanitizeUser(user), accessToken, refreshToken };
}

async function refresh(oldToken, req, res) {
  if (!oldToken) throw new ApiError(401, 'Refresh token is required');
  let decoded;
  try { decoded = jwt.verify(oldToken, env.jwt.refreshSecret); } catch (_) { throw new ApiError(401, 'Invalid refresh token'); }
  const user = await User.findById(decoded.sub).select('+password');
  if (!user || user.isBlocked) throw new ApiError(401, 'Invalid refresh token');
  const tokenHash = hashToken(oldToken);
  const existing = user.refreshTokens.find((item) => item.tokenHash === tokenHash && item.sessionId === decoded.sid);
  if (!existing) throw new ApiError(401, 'Refresh token has been revoked');
  user.refreshTokens = user.refreshTokens.filter((item) => item.tokenHash !== tokenHash);
  const sessionId = uuid();
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user, sessionId);
  user.refreshTokens.push({ tokenHash: hashToken(refreshToken), sessionId, userAgent: req.get('user-agent'), ip: req.ip, expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) });
  await user.save();
  setRefreshCookie(res, refreshToken);
  return { accessToken, refreshToken, user: sanitizeUser(user) };
}

async function logout(token, res) {
  if (token) {
    const tokenHash = hashToken(token);
    await User.updateOne({ 'refreshTokens.tokenHash': tokenHash }, { $pull: { refreshTokens: { tokenHash } } });
  }
  res.clearCookie('refreshToken');
}

async function verifyEmail(token) {
  let decoded;
  try { decoded = jwt.verify(token, env.jwt.verifySecret); } catch (_) { throw new ApiError(400, 'Invalid or expired verification token'); }
  const user = await User.findById(decoded.sub);
  if (!user) throw new ApiError(404, 'User not found');
  user.isVerified = true;
  await user.save();
  return user;
}

async function forgotPassword(email) {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) return;
  const token = signPasswordResetToken(user);
  const url = `${env.clientUrl}/reset-password?token=${token}`;
  try {
    await sendEmail({ to: user.email, ...templates.passwordReset({ name: user.fullName, url }) });
  } catch (error) {
    logger.error({ err: error }, 'Failed to send password reset email');
    console.log('\n\n--- TESTING RESET PASSWORD TOKEN ---');
    console.log(token);
    console.log('------------------------------------\n\n');
  }
  return token;
}

async function resetPassword(token, password) {
  let decoded;
  try { decoded = jwt.verify(token, env.jwt.resetSecret); } catch (_) { throw new ApiError(400, 'Invalid or expired reset token'); }
  const user = await User.findById(decoded.sub).select('+password');
  if (!user) throw new ApiError(404, 'User not found');
  user.password = password;
  user.refreshTokens = [];
  await user.save();
}

function sanitizeUser(user) {
  const obj = user.toObject ? user.toObject() : user;
  delete obj.password;
  delete obj.refreshTokens;
  return obj;
}

module.exports = { register, login, refresh, logout, verifyEmail, forgotPassword, resetPassword, sanitizeUser };
