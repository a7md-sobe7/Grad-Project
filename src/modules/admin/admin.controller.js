const User = require('../users/user.model');
const Apartment = require('../apartments/apartment.model');
const Announcement = require('./announcement.model');
const ApiError = require('../../utils/ApiError');
const asyncHandler = require('../../utils/asyncHandler');
const { success } = require('../../utils/response');
const { notify, notifyMany } = require('../notifications/notification.service');
const { sendEmail } = require('../../services/email.service');
const templates = require('../../utils/emailTemplates');

exports.blockUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isBlocked: true, refreshTokens: [] }, { new: true });
  if (!user) throw new ApiError(404, 'User not found');
  await notify({ recipientId: user._id, title: 'Account blocked', body: 'Your account has been blocked by the administrator.', type: 'account_blocked', email: true });
  success(res, 'User blocked successfully', { user });
});

exports.unblockUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isBlocked: false }, { new: true });
  if (!user) throw new ApiError(404, 'User not found');
  success(res, 'User unblocked successfully', { user });
});

exports.approveApartment = asyncHandler(async (req, res) => {
  const apartment = await Apartment.findByIdAndUpdate(req.params.id, { isApproved: true, status: 'published', rejectionReason: undefined }, { new: true });
  if (!apartment) throw new ApiError(404, 'Apartment not found');
  await notify({ recipientId: apartment.ownerId, title: 'Listing approved', body: 'Your apartment listing has been approved.', type: 'listing_approved', metadata: { apartmentId: apartment._id }, email: true });
  success(res, 'Apartment approved successfully', { apartment });
});

exports.rejectApartment = asyncHandler(async (req, res) => {
  const apartment = await Apartment.findByIdAndUpdate(req.params.id, { isApproved: false, status: 'rejected', rejectionReason: req.body.reason }, { new: true });
  if (!apartment) throw new ApiError(404, 'Apartment not found');
  await notify({ recipientId: apartment.ownerId, title: 'Listing rejected', body: req.body.reason || 'Your apartment listing has been rejected.', type: 'listing_rejected', metadata: { apartmentId: apartment._id }, email: true });
  success(res, 'Apartment rejected successfully', { apartment });
});

exports.removeApartment = asyncHandler(async (req, res) => {
  const apartment = await Apartment.findByIdAndUpdate(req.params.id, { status: 'removed', isApproved: false }, { new: true });
  if (!apartment) throw new ApiError(404, 'Apartment not found');
  success(res, 'Apartment removed successfully', { apartment });
});

exports.createAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await Announcement.create({ ...req.body, createdBy: req.user._id });
  const roleMap = { students: 'student', owners: 'owner', admins: 'admin' };
  const filter = req.body.audience === 'all' ? {} : { role: roleMap[req.body.audience] || req.body.audience };
  const users = await User.find(filter).select('_id email fullName');
  await notifyMany({ recipients: users.map((u) => u._id), title: req.body.title, body: req.body.content, type: 'announcement', metadata: { announcementId: announcement._id } });
  await Promise.all(users.map((u) => sendEmail({ to: u.email, ...templates.announcement({ title: req.body.title, body: req.body.content }) })));
  success(res, 'Announcement sent successfully', { announcement }, 201);
});
