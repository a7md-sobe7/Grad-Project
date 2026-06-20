const Review = require('./review.model');
const asyncHandler = require('../../utils/asyncHandler');
const { success } = require('../../utils/response');
const { getPagination, buildMeta } = require('../../utils/pagination');
const service = require('./review.service');

exports.create = asyncHandler(async (req, res) => {
  const review = await service.createReview(req.user._id, req.body);
  success(res, 'Review created successfully', { review }, 201);
});

exports.apartmentReviews = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { apartmentId: req.params.apartmentId };
  const [reviews, total] = await Promise.all([
    Review.find(filter).populate('studentId', 'fullName avatar').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Review.countDocuments(filter),
  ]);
  success(res, 'Reviews retrieved', { reviews }, 200, buildMeta(page, limit, total));
});

exports.remove = asyncHandler(async (req, res) => {
  await service.removeReview(req.params.id);
  success(res, 'Review removed successfully');
});
