const express = require('express');
const controller = require('./review.controller');
const validators = require('./review.validators');
const validate = require('../../middleware/validate');
const { authenticate, authorizeRoles } = require('../../middleware/auth');

const router = express.Router();

router.get('/apartments/:apartmentId', controller.apartmentReviews);
router.post('/', authenticate, authorizeRoles('student'), validators.create, validate, controller.create);
router.delete('/:id', authenticate, authorizeRoles('admin', 'super_admin'), controller.remove);

module.exports = router;
