const express = require('express');
const { createTimeEntry, getTimeEntries, convertToInvoice } = require('./timeEntries.controller');
const { protect } = require('../../middlewares/auth');
const router = express.Router();

router.use(protect);
router.route('/').post(createTimeEntry).get(getTimeEntries);
router.route('/convert').post(convertToInvoice);

module.exports = router;
