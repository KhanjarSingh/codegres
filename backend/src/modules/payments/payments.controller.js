const paymentsService = require('./payments.service');
const { createPaymentIntent, handleWebhook } = require('../../services/stripe.service');
const { createOrder, captureOrder } = require('../../services/paypal.service');

const createPayment = async (req, res, next) => {
    try {
        const data = await paymentsService.createPayment(req.user.id, req.body);
        res.status(201).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const getPayments = async (req, res, next) => {
    try {
        const { invoiceId, page = 1, limit = 10 } = req.query;
        const data = await paymentsService.getPayments(req.user.id, { invoiceId, page: Number(page), limit: Number(limit) });
        res.status(200).json({ success: true, ...data });
    } catch (error) {
        next(error);
    }
};

const getPaymentById = async (req, res, next) => {
    try {
        const data = await paymentsService.getPaymentById(req.user.id, req.params.id);
        if (!data) return res.status(404).json({ success: false, message: 'Payment not found' });
        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const createStripeIntent = async (req, res, next) => {
    try {
        const { invoiceId } = req.body;
        if (!invoiceId) return res.status(400).json({ success: false, message: 'Invoice ID required' });

        const clientSecret = await createPaymentIntent(invoiceId);
        res.status(200).json({ success: true, clientSecret });
    } catch (error) {
        next(error);
    }
};

const stripeWebhook = async (req, res, next) => {
    try {
        // In production, you MUST verify the signature: stripe.webhooks.constructEvent(req.body, sig, endpointSecret)
        // For this clone, we parse the raw body assuming it's JSON from Stripe directly.
        const event = JSON.parse(req.body.toString());
        await handleWebhook(event);
        res.status(200).send('Received');
    } catch (error) {
        console.error('Stripe webhook error:', error);
        res.status(400).send(`Webhook Error: ${error.message}`);
    }
};

const createPayPalOrder = async (req, res, next) => {
    try {
        const { invoiceId } = req.body;
        if (!invoiceId) return res.status(400).json({ success: false, message: 'Invoice ID required' });

        const orderId = await createOrder(invoiceId);
        res.status(200).json({ success: true, orderId });
    } catch (error) {
        next(error);
    }
};

const capturePayPalOrder = async (req, res, next) => {
    try {
        const { orderId, invoiceId } = req.body;
        if (!orderId || !invoiceId) return res.status(400).json({ success: false, message: 'Order ID and Invoice ID required' });

        const payment = await captureOrder(orderId, invoiceId);
        res.status(200).json({ success: true, payment });
    } catch (error) {
        next(error);
    }
};

module.exports = { createPayment, getPayments, getPaymentById, createStripeIntent, stripeWebhook, createPayPalOrder, capturePayPalOrder };
