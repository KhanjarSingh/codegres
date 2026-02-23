const express = require('express');
const { createPayment, getPayments, getPaymentById, createStripeIntent, stripeWebhook, createPayPalOrder, capturePayPalOrder } = require('./payments.controller');
const { protect } = require('../../middlewares/auth');
const router = express.Router();

// Webhook must be raw but for simplicity in this MVP we handle it directly. Note: actual signature verification needs raw body.
router.post('/stripe/webhook', express.raw({ type: 'application/json' }), stripeWebhook);

router.use(protect);
router.route('/').post(createPayment).get(getPayments);
router.post('/stripe/create-intent', createStripeIntent);
router.post('/paypal/create-order', createPayPalOrder);
router.post('/paypal/capture-order', capturePayPalOrder);
router.route('/:id').get(getPaymentById);

module.exports = router;
