const Notification = require('./notification.model');
const User = require('../users/user.model');
const { sendEmail } = require('../../services/email.service');
const templates = require('../../utils/emailTemplates');

async function notify({ recipientId, title, body, type = 'system', metadata = {}, email = false }) {
  const notification = await Notification.create({ recipientId, title, body, type, metadata });
  if (email) {
    const user = await User.findById(recipientId);
    if (user?.email) await sendEmail({ to: user.email, ...templates.bookingUpdate({ title, body }) });
  }
  return notification;
}

async function notifyMany({ recipients, title, body, type = 'announcement', metadata = {} }) {
  if (!recipients.length) return [];
  return Notification.insertMany(recipients.map((recipientId) => ({ recipientId, title, body, type, metadata })));
}

module.exports = { notify, notifyMany };
