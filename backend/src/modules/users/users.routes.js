const express = require('express');
const { getProfile, updateProfile } = require('./users.controller');
const { protect } = require('../../middlewares/auth');
const router = express.Router();

router.use(protect);
router.get('/profile', getProfile);
router.put('/profile', updateProfile);

module.exports = router;
