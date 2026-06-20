const { body, query } = require('express-validator');

const apartmentBody = [
  body('title').trim().isLength({ min: 3, max: 160 }),
  body('description_ar').trim().notEmpty(),
  body('description_en').trim().notEmpty(),
  body('price').isFloat({ min: 1 }).toFloat(),
  body('city').trim().notEmpty(),
  body('district').trim().notEmpty(),
  body('address').trim().notEmpty(),
  body('buildingNumber').trim().notEmpty(),
  body('unitNumber').trim().notEmpty(),
  body('apartmentType').isIn(['studio', 'room', 'shared_room', 'apartment', 'bed']),
  body('beds').isInt({ min: 0 }).toInt(),
  body('rooms').isInt({ min: 0 }).toInt(),
  body('bathrooms').isInt({ min: 0 }).toInt(),
  body('floor').isInt({ min: 0 }).toInt(),
  body('amenities').optional(),
  body('latitude').optional().isFloat({ min: -90, max: 90 }).toFloat(),
  body('longitude').optional().isFloat({ min: -180, max: 180 }).toFloat(),
];

const updateApartment = apartmentBody.map((chain) => chain.optional({ values: 'undefined' }));

const list = [
  query('minPrice').optional().isFloat({ min: 0 }),
  query('maxPrice').optional().isFloat({ min: 0 }),
  query('beds').optional().isInt({ min: 0 }),
  query('rooms').optional().isInt({ min: 0 }),
  query('floor').optional().isInt({ min: 0 }),
  query('apartmentType').optional().isIn(['studio', 'room', 'shared_room', 'apartment', 'bed']),
  query('availability').optional().isIn(['available', 'reserved', 'rented', 'unavailable']),
];

module.exports = { apartmentBody, updateApartment, list };
