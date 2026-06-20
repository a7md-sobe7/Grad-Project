const Booking = require('./booking.model');
const asyncHandler = require('../../utils/asyncHandler');
const { success } = require('../../utils/response');
const { getPagination, buildMeta } = require('../../utils/pagination');
const service = require('./booking.service');

exports.create = asyncHandler(async (req, res) => {
  const booking = await service.createBooking(req.user._id, req.body);
  success(res, 'Booking request created successfully', { booking }, 201);
});

exports.mine = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = req.user.role === 'student' ? { studentId: req.user._id } : { ownerId: req.user._id };
  if (req.query.status) filter.status = req.query.status;
  const [bookings, total] = await Promise.all([
    Booking.find(filter).populate('studentId', 'fullName email phone').populate('apartmentId', 'title price city district images').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Booking.countDocuments(filter),
  ]);
  success(res, 'Bookings retrieved', { bookings }, 200, buildMeta(page, limit, total));
});

exports.cancel = asyncHandler(async (req, res) => {
  const booking = await service.cancelBooking(req.user._id, req.params.id, req.body.reason);
  success(res, 'Booking cancelled successfully', { booking });
});

exports.accept = asyncHandler(async (req, res) => {
  const booking = await service.respondBooking(req.user._id, req.params.id, 'accepted', req.body.note);
  success(res, 'Booking accepted successfully', { booking });
});

exports.reject = asyncHandler(async (req, res) => {
  const booking = await service.respondBooking(req.user._id, req.params.id, 'rejected', req.body.note);
  success(res, 'Booking rejected successfully', { booking });
});
