const prisma = require('../../../prisma/prismaClient');

const calculateTotals = (items) => {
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

const createQuote = async (userId, data) => {
    const { customerId, issueDate, expiryDate, items } = data;

    if (!items || items.length === 0) {
        throw new Error('Quote must have at least one item');
    }

    const count = await prisma.quote.count({ where: { userId } });
    const quoteNumber = `QT-${String(count + 1).padStart(4, '0')}`;

    const { subtotal, taxAmount, totalAmount } = calculateTotals(items);

    return prisma.$transaction(async (tx) => {
        const quote = await tx.quote.create({
            data: {
                quoteNumber,
                userId,
                customerId,
                issueDate: new Date(issueDate),
                expiryDate: expiryDate ? new Date(expiryDate) : null,
                subtotal,
                taxAmount,
                totalAmount,
            }
        });

        const quoteItemsData = items.map(item => ({
            quoteId: quote.id,
            itemName: item.itemName,
            quantity: item.quantity,
            rate: item.rate,
            taxPercent: item.taxPercent || 0,
            amount: Number(item.quantity) * Number(item.rate)
        }));

        await tx.quoteItem.createMany({
            data: quoteItemsData
        });

        return tx.quote.findUnique({
            where: { id: quote.id },
            include: { items: true, customer: true }
        });
    });
};

const getQuotes = async (userId, { status, page, limit }) => {
    const skip = (page - 1) * limit;
    const where = { userId };
    if (status) where.status = status;

    const [quotes, total] = await Promise.all([
        prisma.quote.findMany({
            where,
            skip,
            take: limit,
            include: { customer: true },
            orderBy: { createdAt: 'desc' }
        }),
        prisma.quote.count({ where })
    ]);

    return { quotes, total, page, totalPages: Math.ceil(total / limit) };
};

const getQuoteById = async (userId, quoteId) => {
    return prisma.quote.findFirst({
        where: { id: quoteId, userId },
        include: { items: true, customer: true }
    });
};

const convertToInvoice = async (userId, quoteId) => {
    const quote = await getQuoteById(userId, quoteId);
    if (!quote) throw new Error('Quote not found');

    const count = await prisma.invoice.count({ where: { userId } });
    const invoiceNumber = `INV-${String(count + 1).padStart(4, '0')}`;

    return prisma.$transaction(async (tx) => {
        const invoice = await tx.invoice.create({
            data: {
                invoiceNumber,
                userId,
                customerId: quote.customerId,
                issueDate: new Date(),
                dueDate: new Date(new Date().setDate(new Date().getDate() + 14)),
                subtotal: quote.subtotal,
                taxAmount: quote.taxAmount,
                totalAmount: quote.totalAmount,
            }
        });

        const invoiceItemsData = quote.items.map(item => ({
            invoiceId: invoice.id,
            itemName: item.itemName,
            quantity: item.quantity,
            rate: item.rate,
            taxPercent: item.taxPercent,
            amount: item.amount
        }));

        await tx.invoiceItem.createMany({
            data: invoiceItemsData
        });

        await tx.quote.update({
            where: { id: quoteId },
            data: { status: 'ACCEPTED' }
        });

        return tx.invoice.findUnique({
            where: { id: invoice.id },
            include: { items: true }
        });
    });
};

const deleteQuote = async (userId, quoteId) => {
    const quote = await getQuoteById(userId, quoteId);
    if (!quote) throw new Error('Quote not found');

    return prisma.quote.delete({ where: { id: quoteId } });
};

module.exports = { createQuote, getQuotes, getQuoteById, convertToInvoice, deleteQuote };
