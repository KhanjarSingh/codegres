const prisma = require('../../../prisma/prismaClient');

const createPayment = async (userId, data) => {
    const { invoiceId, amount, paymentMethod, transactionId, paymentDate } = data;

    const invoice = await prisma.invoice.findFirst({
        where: { id: invoiceId, userId },
        include: { payments: true }
    });

    if (!invoice) throw new Error('Invoice not found');

    const totalPaid = invoice.payments.reduce((sum, p) => sum + Number(p.amount), 0) + Number(amount);
    let newStatus = invoice.status;

    if (totalPaid >= Number(invoice.totalAmount)) {
        newStatus = 'PAID';
    }

    return prisma.$transaction(async (tx) => {
        const payment = await tx.payment.create({
            data: {
                invoiceId,
                userId,
                amount,
                paymentMethod,
                transactionId,
                paymentDate: paymentDate ? new Date(paymentDate) : new Date(),
                status: 'COMPLETED'
            }
        });

        if (newStatus !== invoice.status) {
            await tx.invoice.update({
                where: { id: invoiceId },
                data: { status: newStatus }
            });
        }

        return payment;
    });
};

const getPayments = async (userId, { invoiceId, page, limit }) => {
    const skip = (page - 1) * limit;
    const where = { userId };
    if (invoiceId) where.invoiceId = invoiceId;

    const [payments, total] = await Promise.all([
        prisma.payment.findMany({
            where,
            skip,
            take: limit,
            include: { invoice: true },
            orderBy: { paymentDate: 'desc' }
        }),
        prisma.payment.count({ where })
    ]);

    return { payments, total, page, totalPages: Math.ceil(total / limit) };
};

const getPaymentById = async (userId, paymentId) => {
    return prisma.payment.findFirst({
        where: { id: paymentId, userId },
        include: { invoice: true }
    });
};

module.exports = { createPayment, getPayments, getPaymentById };
