const prisma = require('../../../prisma/prismaClient');

const createCreditNote = async (userId, data) => {
    const { customerId, invoiceId, amount, currency, issueDate, reason } = data;

    const count = await prisma.creditNote.count({ where: { userId } });
    const creditNoteNumber = `CN-${String(count + 1).padStart(4, '0')}`;

    return prisma.creditNote.create({
        data: {
            creditNoteNumber,
            userId,
            customerId,
            invoiceId,
            amount: Number(amount),
            currency: currency || 'USD',
            issueDate: new Date(issueDate),
            reason
        },
        include: { customer: true, invoice: true }
    });
};

const getCreditNotes = async (userId) => {
    return prisma.creditNote.findMany({
        where: { userId },
        include: { customer: true, invoice: true },
        orderBy: { createdAt: 'desc' }
    });
};

const getCreditNoteById = async (userId, id) => {
    return prisma.creditNote.findFirst({
        where: { id, userId },
        include: { customer: true, invoice: true }
    });
};

const updateCreditNote = async (userId, id, data) => {
    const creditNote = await getCreditNoteById(userId, id);
    if (!creditNote) throw new Error('Credit Note not found');

    if (data.issueDate) data.issueDate = new Date(data.issueDate);
    if (data.amount) data.amount = Number(data.amount);

    return prisma.creditNote.update({
        where: { id },
        data,
        include: { customer: true, invoice: true }
    });
};

const deleteCreditNote = async (userId, id) => {
    const creditNote = await getCreditNoteById(userId, id);
    if (!creditNote) throw new Error('Credit Note not found');

    return prisma.creditNote.delete({ where: { id } });
};

module.exports = { createCreditNote, getCreditNotes, getCreditNoteById, updateCreditNote, deleteCreditNote };
