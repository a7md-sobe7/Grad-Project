const cron = require('node-cron');
const Booking = require('../modules/bookings/booking.model');
const { notify } = require('../modules/notifications/notification.service');
const logger = require('../config/logger');

async function expireBookings() {
  const expired = await Booking.find({ status: 'pending', expiresAt: { $lte: new Date() } });
  if (!expired.length) return;
  await Booking.updateMany({ _id: { $in: expired.map((b) => b._id) } }, { status: 'expired' });
  await Promise.all(expired.map((booking) => notify({ recipientId: booking.studentId, title: 'Booking expired', body: 'Your booking request expired because the owner did not respond in time.', type: 'system', metadata: { bookingId: booking._id } })));
  logger.info({ count: expired.length }, 'Expired stale bookings');
}

function startBookingExpiryJob() {
  cron.schedule('0 * * * *', () => expireBookings().catch((error) => logger.error({ error }, 'Booking expiry job failed')));
}

module.exports = { startBookingExpiryJob, expireBookings };
