const User = require('../users/user.model');
const Apartment = require('../apartments/apartment.model');
const Booking = require('../bookings/booking.model');
const Review = require('../reviews/review.model');
const asyncHandler = require('../../utils/asyncHandler');
const { success } = require('../../utils/response');

exports.dashboard = asyncHandler(async (_req, res) => {
  const [
    totalUsers,
    totalStudents,
    totalOwners,
    activeListings,
    approvedListings,
    pendingListings,
    totalBookings,
    bookingStats,
    reviewStats,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'owner' }),
    Apartment.countDocuments({ status: 'published' }),
    Apartment.countDocuments({ isApproved: true }),
    Apartment.countDocuments({ status: 'pending_approval' }),
    Booking.countDocuments(),
    Booking.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Review.aggregate([{ $group: { _id: null, count: { $sum: 1 }, averageRating: { $avg: '$rating' } } }]),
  ]);
  success(res, 'Dashboard analytics retrieved', {
    totalUsers,
    totalStudents,
    totalOwners,
    activeListings,
    approvedListings,
    pendingListings,
    totalBookings,
    bookingStats,
    reviewStats: reviewStats[0] || { count: 0, averageRating: 0 },
  });
});
