const express = require('express');
const { createQuote, getQuotes, getQuoteById, convertToInvoice, deleteQuote } = require('./quotes.controller');
const { protect } = require('../../middlewares/auth');
const router = express.Router();

router.use(protect);
router.route('/').post(createQuote).get(getQuotes);
router.route('/:id').get(getQuoteById).delete(deleteQuote);
router.route('/:id/convert').post(convertToInvoice);

module.exports = router;
