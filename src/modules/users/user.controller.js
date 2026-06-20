const User = require('./user.model');
const ApiError = require('../../utils/ApiError');
const asyncHandler = require('../../utils/asyncHandler');
const { success } = require('../../utils/response');
const { getPagination, buildMeta } = require('../../utils/pagination');
const { uploadFile, deleteFile } = require('../../services/storage.service');
const { sanitizeUser } = require('../auth/auth.service');

exports.me = asyncHandler(async (req, res) => success(res, 'Profile retrieved', { user: sanitizeUser(req.user) }));

exports.updateMe = asyncHandler(async (req, res) => {
  const allowed = ['fullName', 'phone', 'gender', 'university', 'faculty', 'preferredLanguage'];
  for (const key of allowed) if (req.body[key] !== undefined) req.user[key] = req.body[key];
  if (req.file) {
    if (req.user.avatar) await deleteFile(req.user.avatar);
    req.user.avatar = await uploadFile(req.file, 'sokon/avatars');
  }
  await req.user.save();
  success(res, 'Profile updated', { user: sanitizeUser(req.user) });
});

exports.listUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.isBlocked !== undefined) filter.isBlocked = req.query.isBlocked === 'true';
  if (req.query.q) filter.$or = [{ fullName: new RegExp(req.query.q, 'i') }, { email: new RegExp(req.query.q, 'i') }, { phone: new RegExp(req.query.q, 'i') }];
  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);
  success(res, 'Users retrieved', { users }, 200, buildMeta(page, limit, total));
});

exports.getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  success(res, 'User retrieved', { user });
});

exports.updateUser = asyncHandler(async (req, res) => {
  const allowed = ['fullName', 'phone', 'role', 'isVerified', 'isBlocked', 'preferredLanguage', 'university', 'faculty'];
  const updates = {};
  for (const key of allowed) if (req.body[key] !== undefined) updates[key] = req.body[key];
  const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!user) throw new ApiError(404, 'User not found');
  success(res, 'User updated', { user });
});

exports.deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  success(res, 'User deleted');
});
