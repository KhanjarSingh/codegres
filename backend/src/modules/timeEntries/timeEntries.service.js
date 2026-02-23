const prisma = require('../../../prisma/prismaClient');

const createTimeEntry = async (userId, data) => {
    return prisma.timeEntry.create({
        data: { ...data, userId, date: new Date(data.date) }
    });
};

const getTimeEntries = async (userId, { projectId, isBillable, page = 1, limit = 10 }) => {
    const skip = (page - 1) * limit;
    const where = { userId };
    if (projectId) where.projectId = projectId;
    if (isBillable !== undefined) where.isBillable = isBillable === 'true';

    const [entries, total] = await Promise.all([
        prisma.timeEntry.findMany({
            where,
            skip,
            take: limit,
            include: { project: true }
        }),
        prisma.timeEntry.count({ where })
    ]);

    return { entries, total, page, totalPages: Math.ceil(total / limit) };
};

const convertToInvoice = async (userId, timeEntryIds, customerId) => {
    const entries = await prisma.timeEntry.findMany({
        where: { id: { in: timeEntryIds }, userId, invoiceId: null, isBillable: true }
    });

    if (entries.length === 0) throw new Error('No billable un-invoiced entries found');

    const count = await prisma.invoice.count({ where: { userId } });
    const invoiceNumber = `INV-${String(count + 1).padStart(4, '0')}`;

    let subtotal = 0;
    const itemsData = entries.map(entry => {
        const amount = Number(entry.hours) * Number(entry.rate);
        subtotal += amount;
        return {
            itemName: entry.task,
            quantity: entry.hours,
            rate: entry.rate,
            taxPercent: 0,
            amount
        };
    });

    return prisma.$transaction(async (tx) => {
        const invoice = await tx.invoice.create({
            data: {
                invoiceNumber,
                userId,
                customerId,
                issueDate: new Date(),
                dueDate: new Date(new Date().setDate(new Date().getDate() + 14)),
                subtotal,
                taxAmount: 0,
                totalAmount: subtotal
            }
        });

        const populatedItems = itemsData.map(item => ({ ...item, invoiceId: invoice.id }));
        await tx.invoiceItem.createMany({ data: populatedItems });

        await tx.timeEntry.updateMany({
            where: { id: { in: timeEntryIds } },
            data: { invoiceId: invoice.id }
        });

        return invoice;
    });
};

module.exports = { createTimeEntry, getTimeEntries, convertToInvoice };
