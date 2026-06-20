const jwt = require('jsonwebtoken');
const User = require('../modules/users/user.model');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const env = require('../config/env');

const authenticate = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new ApiError(401, 'Authentication token is required');

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwt.accessSecret);
  } catch (error) {
    throw new ApiError(401, 'Invalid or expired authentication token');
  }

  const user = await User.findById(decoded.sub).select('+password');
  if (!user) throw new ApiError(401, 'User no longer exists');
  if (user.isBlocked) throw new ApiError(403, 'Account is suspended');
  // if (!user.isVerified) throw new ApiError(403, 'Email verification is required');

  req.user = user;
  return next();
});

const optionalAuthenticate = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next();
  try {
    const decoded = jwt.verify(token, env.jwt.accessSecret);
    req.user = await User.findById(decoded.sub);
  } catch (_) {}
  return next();
});

const authorizeRoles = (...roles) => (req, _res, next) => {
  if (!req.user) return next(new ApiError(401, 'Authentication required'));
  if (!roles.includes(req.user.role)) return next(new ApiError(403, 'You do not have permission to access this resource'));
  return next();
};

module.exports = { authenticate, optionalAuthenticate, authorizeRoles };
