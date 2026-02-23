const express = require('express');
const { createInvoice, getInvoices, getInvoiceById, updateInvoiceStatus, deleteInvoice, downloadInvoicePdf, emailInvoice } = require('./invoices.controller');


const { protect } = require('../../middlewares/auth');
const router = express.Router();

router.use(protect);
router.route('/').post(createInvoice).get(getInvoices);
router.route('/:id').get(getInvoiceById).delete(deleteInvoice);
router.route('/:id/status').patch(updateInvoiceStatus);
router.route('/:id/pdf').get(downloadInvoicePdf);
router.route('/:id/email').post(emailInvoice);

module.exports = router;
