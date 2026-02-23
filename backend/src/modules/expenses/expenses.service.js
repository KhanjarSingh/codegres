const prisma = require('../../../prisma/prismaClient');

const createExpense = async (userId, data) => {
    return prisma.expense.create({
        data: { ...data, userId, expenseDate: new Date(data.expenseDate) }
    });
};

const getExpenses = async (userId, { category, isBillable, page = 1, limit = 10 }) => {
    const skip = (page - 1) * limit;
    const where = { userId };
    if (category) where.category = category;
    if (isBillable !== undefined) where.isBillable = isBillable === 'true';

    const [expenses, total] = await Promise.all([
        prisma.expense.findMany({
            where,
            skip,
            take: limit,
            include: { customer: true }
        }),
        prisma.expense.count({ where })
    ]);

    return { expenses, total, page, totalPages: Math.ceil(total / limit) };
};

const getExpenseById = async (userId, expenseId) => {
    return prisma.expense.findFirst({
        where: { id: expenseId, userId },
        include: { customer: true }
    });
};

const updateExpense = async (userId, expenseId, data) => {
    const expense = await getExpenseById(userId, expenseId);
    if (!expense) throw new Error('Expense not found');

    return prisma.expense.update({
        where: { id: expenseId },
        data
    });
};

const deleteExpense = async (userId, expenseId) => {
    const expense = await getExpenseById(userId, expenseId);
    if (!expense) throw new Error('Expense not found');

    return prisma.expense.delete({ where: { id: expenseId } });
};

const convertToInvoice = async (userId, expenseIds, customerId) => {
    const expenses = await prisma.expense.findMany({
        where: { id: { in: expenseIds }, userId, invoiceId: null, isBillable: true }
    });

    if (expenses.length === 0) throw new Error('No billable un-invoiced expenses found');

    const count = await prisma.invoice.count({ where: { userId } });
    const invoiceNumber = `INV-${String(count + 1).padStart(4, '0')}`;

    let subtotal = 0;
    const itemsData = expenses.map(exp => {
        subtotal += Number(exp.amount);
        return {
            itemName: `Expense: ${exp.category}`,
            quantity: 1,
            rate: exp.amount,
            taxPercent: 0,
            amount: exp.amount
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

        await tx.expense.updateMany({
            where: { id: { in: expenseIds } },
            data: { invoiceId: invoice.id }
        });

        return invoice;
    });
};

module.exports = { createExpense, getExpenses, getExpenseById, updateExpense, deleteExpense, convertToInvoice };
