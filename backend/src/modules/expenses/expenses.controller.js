const expensesService = require('./expenses.service');

const createExpense = async (req, res, next) => {
    try {
        if (req.file) {
            req.body.receiptUrl = `/uploads/${req.file.filename}`;
        }
        if (typeof req.body.isBillable === 'string') {
            req.body.isBillable = req.body.isBillable === 'true';
        }
        const data = await expensesService.createExpense(req.user.id, req.body);
        res.status(201).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const getExpenses = async (req, res, next) => {
    try {
        const data = await expensesService.getExpenses(req.user.id, req.query);
        res.status(200).json({ success: true, ...data });
    } catch (error) {
        next(error);
    }
};

const getExpenseById = async (req, res, next) => {
    try {
        const data = await expensesService.getExpenseById(req.user.id, req.params.id);
        if (!data) return res.status(404).json({ success: false, message: 'Expense not found' });
        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const updateExpense = async (req, res, next) => {
    try {
        if (req.file) {
            req.body.receiptUrl = `/uploads/${req.file.filename}`;
        }
        if (typeof req.body.isBillable === 'string') {
            req.body.isBillable = req.body.isBillable === 'true';
        }
        const data = await expensesService.updateExpense(req.user.id, req.params.id, req.body);
        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const deleteExpense = async (req, res, next) => {
    try {
        await expensesService.deleteExpense(req.user.id, req.params.id);
        res.status(200).json({ success: true, message: 'Expense removed' });
    } catch (error) {
        next(error);
    }
};

const convertToInvoice = async (req, res, next) => {
    try {
        const { expenseIds, customerId } = req.body;
        const data = await expensesService.convertToInvoice(req.user.id, expenseIds, customerId);
        res.status(201).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

module.exports = { createExpense, getExpenses, getExpenseById, updateExpense, deleteExpense, convertToInvoice };
