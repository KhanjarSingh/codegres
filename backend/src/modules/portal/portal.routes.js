const express = require('express');
const { generateMagicLink, getCustomerInvoices, getCustomerQuotes, getCustomerStatement } = require('./portal.controller');
const router = express.Router();

// Generate portal link (usually called by admin/user, but we will place it here or under customers router. We'll secure this specific route if needed later)
router.post('/magic-link', generateMagicLink);

// Protected by token in the controller
router.get('/:token/invoices', getCustomerInvoices);
router.get('/:token/quotes', getCustomerQuotes);
router.get('/:token/statement', getCustomerStatement);

module.exports = router;
