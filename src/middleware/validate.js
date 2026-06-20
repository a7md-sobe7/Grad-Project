const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

function validate(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  const errors = result.array().map((err) => ({ field: err.path, message: err.msg, value: err.value }));
  return next(new ApiError(422, 'Validation failed', errors));
}

module.exports = validate;
