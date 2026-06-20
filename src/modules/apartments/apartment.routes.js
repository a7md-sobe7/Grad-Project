const express = require('express');
const controller = require('./apartment.controller');
const validators = require('./apartment.validators');
const validate = require('../../middleware/validate');
const upload = require('../../middleware/upload');
const { authenticate, optionalAuthenticate, authorizeRoles } = require('../../middleware/auth');

const router = express.Router();

router.get('/', validators.list, validate, controller.list);
router.get('/mine', authenticate, authorizeRoles('owner', 'admin', 'super_admin'), controller.myApartments);
router.get('/:id', optionalAuthenticate, controller.getById);
router.post('/', authenticate, authorizeRoles('owner', 'admin', 'super_admin'), upload.array('images', 10), validators.apartmentBody, validate, controller.create);
router.patch('/:id', authenticate, authorizeRoles('owner', 'admin', 'super_admin'), upload.array('images', 10), validators.updateApartment, validate, controller.update);
router.delete('/:id', authenticate, authorizeRoles('owner', 'admin', 'super_admin'), controller.remove);

module.exports = router;
