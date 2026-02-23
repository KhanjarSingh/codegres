const paypal = require('@paypal/checkout-server-sdk');
const prisma = require('../../prisma/prismaClient');

// Setting up PayPal environment
const environment = process.env.NODE_ENV === 'production'
    ? new paypal.core.LiveEnvironment(process.env.PAYPAL_CLIENT_ID, process.env.PAYPAL_CLIENT_SECRET)
    : new paypal.core.SandboxEnvironment(process.env.PAYPAL_CLIENT_ID || 'sb', process.env.PAYPAL_CLIENT_SECRET || 'sb');

const client = new paypal.core.PayPalHttpClient(environment);

const createOrder = async (invoiceId) => {
    const invoice = await prisma.invoice.findUnique({
        where: { id: invoiceId }
    });

    if (!invoice) throw new Error('Invoice not found');

    const request = new paypal.orders.OrdersCreateRequest();
    request.prefer("return=representation");
    request.requestBody({
        intent: 'CAPTURE',
        purchase_units: [{
            reference_id: invoiceId,
            amount: {
                currency_code: invoice.currency.toUpperCase(),
                value: invoice.totalAmount.toString()
            },
            description: `Invoice ${invoice.invoiceNumber}`
        }]
    });

    const response = await client.execute(request);

    // Return order ID so the frontend PayPal button can use it
    return response.result.id;
};

const captureOrder = async (orderId, invoiceId) => {
    const request = new paypal.orders.OrdersCaptureRequest(orderId);
    request.requestBody({});

    const response = await client.execute(request);

    if (response.result.status === 'COMPLETED') {
        const capture = response.result.purchase_units[0].payments.captures[0];
        const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId } });

        if (!invoice) throw new Error('Invoice not found');

        const existingPayment = await prisma.payment.findFirst({
            where: { transactionId: capture.id }
        });

        if (existingPayment) return existingPayment;

        return prisma.$transaction(async (tx) => {
            const payment = await tx.payment.create({
                data: {
                    invoiceId: invoice.id,
                    userId: invoice.userId,
                    amount: capture.amount.value,
                    paymentMethod: 'PayPal',
                    status: 'COMPLETED',
                    transactionId: capture.id,
                }
            });

            await tx.invoice.update({
                where: { id: invoice.id },
                data: { status: 'PAID' }
            });

            return payment;
        });
    } else {
        throw new Error('PayPal capture not completed');
    }
};

module.exports = { createOrder, captureOrder };
