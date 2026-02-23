const express = require('express');
const { createExpense, getExpenses, getExpenseById, updateExpense, deleteExpense, convertToInvoice } = require('./expenses.controller');
const { protect } = require('../../middlewares/auth');
const upload = require('../../middlewares/upload');
const router = express.Router();

router.use(protect);
router.route('/')
    .post(upload.single('receipt'), createExpense)
    .get(getExpenses);
router.route('/convert').post(convertToInvoice);
router.route('/:id')
    .get(getExpenseById)
    .put(upload.single('receipt'), updateExpense)
    .delete(deleteExpense);

module.exports = router;
