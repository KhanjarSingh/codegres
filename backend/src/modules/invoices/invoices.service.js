const prisma = require('../../../prisma/prismaClient');

const calculateInvoiceTotals = (items) => {
    let subtotal = 0;
    let taxAmount = 0;

    items.forEach(item => {
        const amount = Number(item.quantity) * Number(item.rate);
        const itemTax = item.taxPercent ? (amount * Number(item.taxPercent)) / 100 : 0;
        subtotal += amount;
        taxAmount += itemTax;
    });

    return { subtotal, taxAmount, totalAmount: subtotal + taxAmount };
};

const createInvoice = async (userId, data) => {
    const { customerId, issueDate, dueDate, items } = data;

    if (!items || items.length === 0) {
        throw new Error('Invoice must have at least one item');
    }

    const count = await prisma.invoice.count({ where: { userId } });
    const invoiceNumber = `INV-${String(count + 1).padStart(4, '0')}`;

    const { subtotal, taxAmount, totalAmount } = calculateInvoiceTotals(items);

    return prisma.$transaction(async (tx) => {
        const invoice = await tx.invoice.create({
            data: {
                invoiceNumber,
                userId,
                customerId,
                issueDate: new Date(issueDate),
                dueDate: new Date(dueDate),
                subtotal,
                taxAmount,
                totalAmount,
            }
        });

        const invoiceItemsData = items.map(item => ({
            invoiceId: invoice.id,
            itemName: item.itemName,
            quantity: item.quantity,
            rate: item.rate,
            taxPercent: item.taxPercent || 0,
            amount: Number(item.quantity) * Number(item.rate)
        }));

        await tx.invoiceItem.createMany({
            data: invoiceItemsData
        });

        return tx.invoice.findUnique({
            where: { id: invoice.id },
            include: { items: true, customer: true }
        });
    });
};

const getInvoices = async (userId, { status, page, limit }) => {
    const skip = (page - 1) * limit;
    const where = { userId };
    if (status) where.status = status;

    const [invoices, total] = await Promise.all([
        prisma.invoice.findMany({
            where,
            skip,
            take: limit,
            include: { customer: true },
            orderBy: { createdAt: 'desc' }
        }),
        prisma.invoice.count({ where })
    ]);

    return { invoices, total, page, totalPages: Math.ceil(total / limit) };
};

const getInvoiceById = async (userId, invoiceId) => {
    return prisma.invoice.findFirst({
        where: { id: invoiceId, userId },
        include: { items: true, customer: true, payments: true, user: true }
    });
};

const updateInvoiceStatus = async (userId, invoiceId, status) => {
    const invoice = await getInvoiceById(userId, invoiceId);
    if (!invoice) throw new Error('Invoice not found');

    return prisma.invoice.update({
        where: { id: invoiceId },
        data: { status }
    });
};

const deleteInvoice = async (userId, invoiceId) => {
    const invoice = await getInvoiceById(userId, invoiceId);
    if (!invoice) throw new Error('Invoice not found');

    return prisma.invoice.delete({ where: { id: invoiceId } });
};

module.exports = { createInvoice, getInvoices, getInvoiceById, updateInvoiceStatus, deleteInvoice };
