const prisma = require('../../../prisma/prismaClient');

const createRecurring = async (userId, data) => {
    const { customerId, templateInvoiceId, interval, nextRunDate } = data;

    return prisma.recurringInvoice.create({
        data: {
            userId,
            customerId,
            templateInvoiceId,
            interval,   // 'weekly', 'monthly', 'yearly'
            nextRunDate: new Date(nextRunDate),
            isActive: true
        }
    });
};

const getRecurring = async (userId) => {
    return prisma.recurringInvoice.findMany({
        where: { userId },
        include: { customer: true, templateInvoice: true },
        orderBy: { createdAt: 'desc' }
    });
};

const toggleStatus = async (userId, id) => {
    const profile = await prisma.recurringInvoice.findFirst({ where: { id, userId } });
    if (!profile) throw new Error('Recurring profile not found');

    return prisma.recurringInvoice.update({
        where: { id },
        data: { isActive: !profile.isActive }
    });
};

const getNextRunDate = (interval, currentDate) => {
    const d = new Date(currentDate);
    if (interval === 'weekly') d.setDate(d.getDate() + 7);
    else if (interval === 'monthly') d.setMonth(d.getMonth() + 1);
    else if (interval === 'yearly') d.setFullYear(d.getFullYear() + 1);
    return d;
};

const autoCreateInvoices = async () => {
    const today = new Date();
    const activeProfiles = await prisma.recurringInvoice.findMany({
        where: {
            isActive: true,
            nextRunDate: { lte: today }
        },
        include: { templateInvoice: { include: { items: true } } }
    });

    for (const profile of activeProfiles) {
        const issueDate = new Date();
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 30);

        const count = await prisma.invoice.count({ where: { userId: profile.userId } });
        const invoiceNumber = `INV-${String(count + 1).padStart(4, '0')}`;

        await prisma.$transaction(async (tx) => {
            const invoice = await tx.invoice.create({
                data: {
                    invoiceNumber,
                    userId: profile.userId,
                    customerId: profile.customerId,
                    issueDate,
                    dueDate,
                    subtotal: profile.templateInvoice.subtotal,
                    taxAmount: profile.templateInvoice.taxAmount,
                    totalAmount: profile.templateInvoice.totalAmount,
                }
            });

            const invoiceItemsData = profile.templateInvoice.items.map(item => ({
                invoiceId: invoice.id,
                itemName: item.itemName,
                quantity: item.quantity,
                rate: item.rate,
                taxPercent: item.taxPercent,
                amount: item.amount
            }));

            await tx.invoiceItem.createMany({ data: invoiceItemsData });

            const nextDate = getNextRunDate(profile.interval, profile.nextRunDate);
            await tx.recurringInvoice.update({
                where: { id: profile.id },
                data: { nextRunDate: nextDate }
            });
        });
    }
};

module.exports = { createRecurring, getRecurring, toggleStatus, autoCreateInvoices };
