const jwt = require('jsonwebtoken');
const prisma = require('../../../prisma/prismaClient');

const verifyPortalToken = (token) => {
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        return decoded.customerId;
    } catch (error) {
        return null;
    }
};

const generateMagicLink = async (req, res, next) => {
    try {
        const { customerId } = req.body;
        // Generate a 7-day magic link token for the customer
        const token = jwt.sign({ customerId }, process.env.JWT_SECRET, { expiresIn: '7d' });
        const link = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/portal/${token}`;

        res.status(200).json({ success: true, link });
    } catch (error) {
        next(error);
    }
};

const getCustomerInvoices = async (req, res, next) => {
    try {
        const customerId = verifyPortalToken(req.params.token);
        if (!customerId) return res.status(401).json({ success: false, message: 'Invalid or expired portal link' });

        const invoices = await prisma.invoice.findMany({
            where: { customerId },
            include: { items: true, payments: true },
            orderBy: { createdAt: 'desc' }
        });

        res.status(200).json({ success: true, invoices });
    } catch (error) {
        next(error);
    }
};

const getCustomerQuotes = async (req, res, next) => {
    try {
        const customerId = verifyPortalToken(req.params.token);
        if (!customerId) return res.status(401).json({ success: false, message: 'Invalid or expired portal link' });

        const quotes = await prisma.quote.findMany({
            where: { customerId },
            include: { items: true },
            orderBy: { createdAt: 'desc' }
        });

        res.status(200).json({ success: true, quotes });
    } catch (error) {
        next(error);
    }
};

const getCustomerStatement = async (req, res, next) => {
    try {
        const customerId = verifyPortalToken(req.params.token);
        if (!customerId) return res.status(401).json({ success: false, message: 'Invalid or expired portal link' });

        const [invoices, payments, customer] = await Promise.all([
            prisma.invoice.findMany({ where: { customerId } }),
            prisma.payment.findMany({ where: { invoice: { customerId } } }),
            prisma.customer.findUnique({ where: { id: customerId } })
        ]);

        const totalInvoiced = invoices.reduce((sum, inv) => sum + Number(inv.totalAmount), 0);
        const totalPaid = payments.reduce((sum, pay) => sum + Number(pay.amount), 0);
        const outstandingBalance = totalInvoiced - totalPaid;

        res.status(200).json({
            success: true,
            statement: { totalInvoiced, totalPaid, outstandingBalance, customer }
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { generateMagicLink, getCustomerInvoices, getCustomerQuotes, getCustomerStatement };
