const Apartment = require('./apartment.model');
const asyncHandler = require('../../utils/asyncHandler');
const ApiError = require('../../utils/ApiError');
const { success } = require('../../utils/response');
const { getPagination, buildMeta } = require('../../utils/pagination');
const service = require('./apartment.service');

exports.create = asyncHandler(async (req, res) => {
  const apartment = await service.createApartment(req.user._id, req.body, req.files || []);
  success(res, 'Apartment created successfully and is pending admin approval', { apartment }, 201);
});

exports.list = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = service.buildApartmentQuery(req.query);
  const [apartments, total] = await Promise.all([
    Apartment.find(filter).populate('ownerId', 'fullName phone email').sort(service.buildSort(req.query.sort)).skip(skip).limit(limit),
    Apartment.countDocuments(filter),
  ]);
  success(res, 'Apartments retrieved', { apartments }, 200, buildMeta(page, limit, total));
});

exports.getById = asyncHandler(async (req, res) => {
  const apartment = await Apartment.findById(req.params.id).populate('ownerId', 'fullName phone email avatar');
  if (!apartment) throw new ApiError(404, 'Apartment not found');
  if (!apartment.isApproved && (!req.user || ![apartment.ownerId._id.toString(), 'admin', 'super_admin'].includes(req.user._id?.toString()) && !['admin', 'super_admin'].includes(req.user?.role))) {
    throw new ApiError(404, 'Apartment not found');
  }
  success(res, 'Apartment retrieved', { apartment });
});

exports.myApartments = asyncHandler(async (req, res) => {
  const apartments = await Apartment.find({ ownerId: req.user._id }).sort({ createdAt: -1 });
  success(res, 'Owner apartments retrieved', { apartments });
});

exports.update = asyncHandler(async (req, res) => {
  const apartment = await service.updateApartment(req.params.id, req.user._id, req.body, req.files || [], ['admin', 'super_admin'].includes(req.user.role));
  success(res, 'Apartment updated successfully', { apartment });
});

exports.remove = asyncHandler(async (req, res) => {
  await service.deleteApartment(req.params.id, req.user._id, ['admin', 'super_admin'].includes(req.user.role));
  success(res, 'Apartment deleted successfully');
});
