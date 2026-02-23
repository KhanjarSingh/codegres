const express = require('express');
const { createRecurring, getRecurring, toggleStatus } = require('./recurring.controller');
const { protect } = require('../../middlewares/auth');
const router = express.Router();

router.use(protect);
router.route('/').post(createRecurring).get(getRecurring);
router.route('/:id/toggle').patch(toggleStatus);

module.exports = router;
