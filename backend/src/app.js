const express = require('express');
const path = require('path');
const cors = require('cors');
const errorHandler = require('./middlewares/errorHandler');

const authRoutes = require('./modules/auth/auth.routes');
const usersRoutes = require('./modules/users/users.routes');
const customerRoutes = require('./modules/customers/customers.routes');
const itemRoutes = require('./modules/items/items.routes');
const invoiceRoutes = require('./modules/invoices/invoices.routes');
const quoteRoutes = require('./modules/quotes/quotes.routes');
const paymentRoutes = require('./modules/payments/payments.routes');
const recurringRoutes = require('./modules/recurring/recurring.routes');
const projectRoutes = require('./modules/projects/projects.routes');
const timeEntryRoutes = require('./modules/timeEntries/timeEntries.routes');
const expenseRoutes = require('./modules/expenses/expenses.routes');
const reportRoutes = require('./modules/reports/reports.routes');
const creditNoteRoutes = require('./modules/creditNotes/creditNotes.routes');
const portalRoutes = require('./modules/portal/portal.routes');

const app = express();

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/quotes', quoteRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/recurring', recurringRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/time-entries', timeEntryRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/credit-notes', creditNoteRoutes);
app.use('/api/portal', portalRoutes);

app.use(errorHandler);

module.exports = app;
