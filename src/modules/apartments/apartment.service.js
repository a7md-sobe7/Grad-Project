const Apartment = require('./apartment.model');
const ApiError = require('../../utils/ApiError');
const { createSlug } = require('../../utils/slugs');
const { uploadFile, deleteFile } = require('../../services/storage.service');

function buildApartmentQuery(query = {}) {
  const filter = {};
  if (!query.includeUnapproved) {
    filter.isApproved = true;
    filter.status = 'published';
  }
  if (query.city) filter.city = new RegExp(query.city, 'i');
  if (query.district) filter.district = new RegExp(query.district, 'i');
  if (query.apartmentType) filter.apartmentType = query.apartmentType;
  if (query.availability) filter.availability = query.availability;
  if (query.beds) filter.beds = { $gte: Number(query.beds) };
  if (query.rooms) filter.rooms = { $gte: Number(query.rooms) };
  if (query.floor) filter.floor = Number(query.floor);
  if (query.minPrice || query.maxPrice) filter.price = {};
  if (query.minPrice) filter.price.$gte = Number(query.minPrice);
  if (query.maxPrice) filter.price.$lte = Number(query.maxPrice);
  if (query.minRating) filter.averageRating = { $gte: Number(query.minRating) };
  if (query.q) filter.$text = { $search: query.q };
  if (query.lng && query.lat && query.radiusKm) {
    filter.location = {
      $near: {
        $geometry: { type: 'Point', coordinates: [Number(query.lng), Number(query.lat)] },
        $maxDistance: Number(query.radiusKm) * 1000,
      },
    };
  }
  return filter;
}

function buildSort(sort = '-createdAt') {
  const allowed = new Set(['price', '-price', 'createdAt', '-createdAt', 'averageRating', '-averageRating']);
  return allowed.has(sort) ? sort : '-createdAt';
}

async function createApartment(ownerId, payload, files = []) {
  if (!files.length) throw new ApiError(400, 'Apartment must include at least one image');
  const images = [];
  for (const file of files) images.push(await uploadFile(file, 'sokon/apartments'));
  const apartment = await Apartment.create({ ...payload, ownerId, slug: createSlug(payload.title), images, status: 'pending_approval', isApproved: false });
  return apartment;
}

async function updateApartment(apartmentId, ownerId, payload, files = [], isAdmin = false) {
  const query = isAdmin ? { _id: apartmentId } : { _id: apartmentId, ownerId };
  const apartment = await Apartment.findOne(query);
  if (!apartment) throw new ApiError(404, 'Apartment not found');
  const fields = ['title', 'description_ar', 'description_en', 'price', 'city', 'district', 'address', 'buildingNumber', 'unitNumber', 'latitude', 'longitude', 'apartmentType', 'beds', 'rooms', 'bathrooms', 'floor', 'amenities', 'availability'];
  for (const key of fields) if (payload[key] !== undefined) apartment[key] = payload[key];
  if (payload.title) apartment.slug = createSlug(payload.title);
  if (files.length) {
    for (const img of apartment.images) await deleteFile(img);
    apartment.images = [];
    for (const file of files) apartment.images.push(await uploadFile(file, 'sokon/apartments'));
  }
  if (!isAdmin) {
    apartment.status = 'pending_approval';
    apartment.isApproved = false;
  }
  await apartment.save();
  return apartment;
}

async function deleteApartment(apartmentId, ownerId, isAdmin = false) {
  const query = isAdmin ? { _id: apartmentId } : { _id: apartmentId, ownerId };
  const apartment = await Apartment.findOne(query);
  if (!apartment) throw new ApiError(404, 'Apartment not found');
  for (const img of apartment.images) await deleteFile(img);
  await apartment.deleteOne();
}

module.exports = { buildApartmentQuery, buildSort, createApartment, updateApartment, deleteApartment };
