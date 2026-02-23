const express = require('express');
const { getDashboardMetrics, getSalesReport } = require('./reports.controller');
const { protect } = require('../../middlewares/auth');
const router = express.Router();

router.use(protect);
router.get('/dashboard', getDashboardMetrics);
router.get('/sales', getSalesReport);

module.exports = router;
