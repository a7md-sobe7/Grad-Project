const cron = require('node-cron');
const Booking = require('../modules/bookings/booking.model');
const { notify } = require('../modules/notifications/notification.service');
const logger = require('../config/logger');

async function sendBookingReminders() {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const bookings = await Booking.find({ status: 'pending', expiresAt: { $lte: tomorrow, $gte: new Date() } });
  await Promise.all(bookings.map((booking) => notify({ recipientId: booking.ownerId, title: 'Booking response reminder', body: 'A pending booking request will expire soon.', type: 'system', metadata: { bookingId: booking._id } })));
  logger.info({ count: bookings.length }, 'Sent booking reminders');
}

function startReminderJob() {
  cron.schedule('0 10 * * *', () => sendBookingReminders().catch((error) => logger.error({ error }, 'Reminder job failed')));
}

module.exports = { startReminderJob, sendBookingReminders };
