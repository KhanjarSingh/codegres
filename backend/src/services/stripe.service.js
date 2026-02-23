const Stripe = require('stripe');
const prisma = require('../../prisma/prismaClient');

// Initialize stripe instance (we use a placeholder if env var isn't set yet during development)
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder_key', {
    apiVersion: '2023-10-16',
});

const createPaymentIntent = async (invoiceId) => {
    const invoice = await prisma.invoice.findUnique({
        where: { id: invoiceId },
        include: { customer: true }
    });

    if (!invoice) throw new Error('Invoice not found');

    const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(Number(invoice.totalAmount) * 100), // Stripe expects amounts in cents for most currencies
        currency: invoice.currency.toLowerCase(),
        metadata: {
            invoiceId: invoice.id,
            customerId: invoice.customerId,
            userId: invoice.userId
        },
        description: `Invoice ${invoice.invoiceNumber}`,
        receipt_email: invoice.customer.email || undefined,
    });

    // Save the intent id directly to the database so we have a reliable reference
    await prisma.invoice.update({
        where: { id: invoice.id },
        data: { paymentIntentId: paymentIntent.id }
    });

    return paymentIntent.client_secret;
};

const handleWebhook = async (event) => {
    if (event.type === 'payment_intent.succeeded') {
        const paymentIntent = event.data.object;
        const { invoiceId, userId } = paymentIntent.metadata;

        if (!invoiceId || !userId) return;

        // Ensure we don't accidentally handle the same successful event twice natively across clustered apps.
        const existingPayment = await prisma.payment.findFirst({
            where: { transactionId: paymentIntent.id }
        });

        if (existingPayment) return;

        await prisma.$transaction(async (tx) => {
            await tx.payment.create({
                data: {
                    invoiceId,
                    userId,
                    amount: paymentIntent.amount_received / 100,
                    paymentMethod: 'Stripe',
                    status: 'COMPLETED',
                    transactionId: paymentIntent.id,
                }
            });

            await tx.invoice.update({
                where: { id: invoiceId },
                data: { status: 'PAID' }
            });
        });
    }
};

module.exports = { stripe, createPaymentIntent, handleWebhook };
