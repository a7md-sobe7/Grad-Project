const express = require('express');
const controller = require('./admin.controller');
const validators = require('./admin.validators');
const validate = require('../../middleware/validate');
const { authenticate, authorizeRoles } = require('../../middleware/auth');

const router = express.Router();
router.use(authenticate, authorizeRoles('admin', 'super_admin'));

router.patch('/users/:id/block', controller.blockUser);
router.patch('/users/:id/unblock', controller.unblockUser);
router.patch('/apartments/:id/approve', controller.approveApartment);
router.patch('/apartments/:id/reject', validators.rejectApartment, validate, controller.rejectApartment);
router.patch('/apartments/:id/remove', controller.removeApartment);
router.post('/announcements', validators.announcement, validate, controller.createAnnouncement);

module.exports = router;
