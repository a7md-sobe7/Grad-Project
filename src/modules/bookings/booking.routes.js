const express = require('express');
const controller = require('./booking.controller');
const validators = require('./booking.validators');
const validate = require('../../middleware/validate');
const { authenticate, authorizeRoles } = require('../../middleware/auth');

const router = express.Router();
router.use(authenticate);

router.get('/mine', authorizeRoles('student', 'owner', 'admin', 'super_admin'), controller.mine);
router.post('/', authorizeRoles('student'), validators.create, validate, controller.create);
router.patch('/:id/cancel', authorizeRoles('student'), validators.cancel, validate, controller.cancel);
router.patch('/:id/accept', authorizeRoles('owner', 'admin', 'super_admin'), validators.respond, validate, controller.accept);
router.patch('/:id/reject', authorizeRoles('owner', 'admin', 'super_admin'), validators.respond, validate, controller.reject);

module.exports = router;
