const { body } = require('express-validator');

const rejectApartment = [body('reason').optional().trim().isLength({ max: 1000 })];
const announcement = [
  body('title').trim().isLength({ min: 3, max: 160 }),
  body('content').trim().isLength({ min: 3, max: 4000 }),
  body('audience').optional().isIn(['all', 'students', 'owners', 'admins']),
];

module.exports = { rejectApartment, announcement };
