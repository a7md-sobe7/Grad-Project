const Booking = require('./booking.model');
const Apartment = require('../apartments/apartment.model');
const ApiError = require('../../utils/ApiError');
const { notify } = require('../notifications/notification.service');
const env = require('../../config/env');

async function createBooking(studentId, payload) {
  const apartment = await Apartment.findById(payload.apartmentId);
  if (!apartment || !apartment.isApproved || apartment.availability !== 'available') throw new ApiError(404, 'Apartment is not available');
  if (apartment.ownerId.toString() === studentId.toString()) throw new ApiError(400, 'Owner cannot book own apartment');
  const expiresAt = new Date(Date.now() + env.cron.bookingExpiryDays * 24 * 60 * 60 * 1000);
  const booking = await Booking.create({
    studentId,
    apartmentId: apartment._id,
    ownerId: apartment.ownerId,
    message: payload.message,
    checkInDate: payload.checkInDate,
    checkOutDate: payload.checkOutDate,
    expiresAt,
  });
  await notify({ recipientId: apartment.ownerId, title: 'New booking request', body: 'A student sent a booking request for your apartment.', type: 'booking_request', metadata: { bookingId: booking._id, apartmentId: apartment._id }, email: true });
  return booking;
}

async function respondBooking(ownerId, bookingId, status, note) {
  if (!['accepted', 'rejected'].includes(status)) throw new ApiError(400, 'Invalid response status');
  const booking = await Booking.findOne({ _id: bookingId, ownerId, status: 'pending' });
  if (!booking) throw new ApiError(404, 'Pending booking request not found');
  booking.status = status;
  booking.ownerResponseNote = note;
  booking.respondedAt = new Date();
  await booking.save();
  if (status === 'accepted') await Apartment.findByIdAndUpdate(booking.apartmentId, { availability: 'reserved' });
  await notify({ recipientId: booking.studentId, title: `Booking ${status}`, body: `Your booking request was ${status}.`, type: status === 'accepted' ? 'booking_accepted' : 'booking_rejected', metadata: { bookingId: booking._id, apartmentId: booking.apartmentId }, email: true });
  return booking;
}

async function cancelBooking(studentId, bookingId, reason) {
  const booking = await Booking.findOne({ _id: bookingId, studentId, status: 'pending' });
  if (!booking) throw new ApiError(404, 'Pending booking request not found');
  booking.status = 'cancelled';
  booking.cancellationReason = reason;
  await booking.save();
  await notify({ recipientId: booking.ownerId, title: 'Booking cancelled', body: 'A student cancelled a pending booking request.', type: 'system', metadata: { bookingId: booking._id } });
  return booking;
}

module.exports = { createBooking, respondBooking, cancelBooking };
