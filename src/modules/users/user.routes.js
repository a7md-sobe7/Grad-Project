const express = require('express');
const controller = require('./user.controller');
const validators = require('./user.validators');
const validate = require('../../middleware/validate');
const upload = require('../../middleware/upload');
const { authenticate, authorizeRoles } = require('../../middleware/auth');

const router = express.Router();

router.use(authenticate);
router.get('/me', controller.me);
router.patch('/me', upload.single('avatar'), validators.updateMe, validate, controller.updateMe);
router.get('/', authorizeRoles('admin', 'super_admin'), controller.listUsers);
router.get('/:id', authorizeRoles('admin', 'super_admin'), controller.getUser);
router.patch('/:id', authorizeRoles('admin', 'super_admin'), validators.adminUpdate, validate, controller.updateUser);
router.delete('/:id', authorizeRoles('super_admin'), controller.deleteUser);

module.exports = router;
