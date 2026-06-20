const express = require('express');
const controller = require('./analytics.controller');
const { authenticate, authorizeRoles } = require('../../middleware/auth');

const router = express.Router();
router.use(authenticate, authorizeRoles('admin', 'super_admin'));
router.get('/dashboard', controller.dashboard);

module.exports = router;
