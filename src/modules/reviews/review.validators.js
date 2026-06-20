const { body } = require('express-validator');

const create = [
  body('apartmentId').isMongoId(),
  body('rating').isInt({ min: 1, max: 5 }).toInt(),
  body('comment').trim().isLength({ min: 3, max: 2000 }),
];

module.exports = { create };
