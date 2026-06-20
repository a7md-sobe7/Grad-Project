const Review = require('./review.model');
const Booking = require('../bookings/booking.model');
const Apartment = require('../apartments/apartment.model');
const ApiError = require('../../utils/ApiError');

async function canReview(studentId, apartmentId) {
  const booking = await Booking.findOne({
    studentId,
    apartmentId,
    status: { $in: ['accepted', 'completed'] },
    $or: [{ completedAt: { $exists: true } }, { checkOutDate: { $lte: new Date() } }],
  });
  return Boolean(booking);
}

async function recomputeRating(apartmentId) {
  const result = await Review.aggregate([
    { $match: { apartmentId } },
    { $group: { _id: '$apartmentId', averageRating: { $avg: '$rating' }, reviewCount: { $sum: 1 } } },
  ]);
  const data = result[0] || { averageRating: 0, reviewCount: 0 };
  await Apartment.findByIdAndUpdate(apartmentId, { averageRating: Math.round(data.averageRating * 10) / 10, reviewCount: data.reviewCount });
}

async function createReview(studentId, payload) {
  if (!(await canReview(studentId, payload.apartmentId))) throw new ApiError(403, 'You can only review after a verified completed stay');
  const review = await Review.create({ studentId, apartmentId: payload.apartmentId, rating: payload.rating, comment: payload.comment });
  await recomputeRating(review.apartmentId);
  return review;
}

async function removeReview(reviewId) {
  const review = await Review.findByIdAndDelete(reviewId);
  if (!review) throw new ApiError(404, 'Review not found');
  await recomputeRating(review.apartmentId);
}

module.exports = { createReview, removeReview };
