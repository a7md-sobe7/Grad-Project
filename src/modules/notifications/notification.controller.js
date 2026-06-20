const Notification = require('./notification.model');
const asyncHandler = require('../../utils/asyncHandler');
const { success } = require('../../utils/response');
const { getPagination, buildMeta } = require('../../utils/pagination');

exports.mine = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { recipientId: req.user._id };
  if (req.query.isRead !== undefined) filter.isRead = req.query.isRead === 'true';
  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Notification.countDocuments(filter),
    Notification.countDocuments({ recipientId: req.user._id, isRead: false }),
  ]);
  success(res, 'Notifications retrieved', { notifications, unreadCount }, 200, buildMeta(page, limit, total));
});

exports.markRead = asyncHandler(async (req, res) => {
  await Notification.updateOne({ _id: req.params.id, recipientId: req.user._id }, { isRead: true });
  success(res, 'Notification marked as read');
});

exports.markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ recipientId: req.user._id, isRead: false }, { isRead: true });
  success(res, 'All notifications marked as read');
});
