const express = require('express');
const controller = require('./notification.controller');
const { authenticate } = require('../../middleware/auth');

const router = express.Router();
router.use(authenticate);
router.get('/mine', controller.mine);
router.patch('/read-all', controller.markAllRead);
router.patch('/:id/read', controller.markRead);

module.exports = router;
