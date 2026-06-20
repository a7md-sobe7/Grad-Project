const { body } = require('express-validator');

const create = [
  body('apartmentId').isMongoId(),
  body('message').optional().trim().isLength({ max: 2000 }),
  body('checkInDate').optional().isISO8601().toDate(),
  body('checkOutDate').optional().isISO8601().toDate(),
];

const cancel = [body('reason').optional().trim().isLength({ max: 1000 })];
const respond = [body('note').optional().trim().isLength({ max: 1000 })];

module.exports = { create, cancel, respond };
