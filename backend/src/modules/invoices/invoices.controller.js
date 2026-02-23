const invoicesService = require('./invoices.service');
const pdfService = require('../../services/pdf.service');
const emailService = require('../../services/email.service');

const createInvoice = async (req, res, next) => {
    try {
        const data = await invoicesService.createInvoice(req.user.id, req.body);
        res.status(201).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const getInvoices = async (req, res, next) => {
    try {
        const { status, page = 1, limit = 10 } = req.query;
        const data = await invoicesService.getInvoices(req.user.id, { status, page: Number(page), limit: Number(limit) });
        res.status(200).json({ success: true, ...data });
    } catch (error) {
        next(error);
    }
};

const getInvoiceById = async (req, res, next) => {
    try {
        const data = await invoicesService.getInvoiceById(req.user.id, req.params.id);
        if (!data) return res.status(404).json({ success: false, message: 'Invoice not found' });
        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const updateInvoiceStatus = async (req, res, next) => {
    try {
        const { status } = req.body;
        const data = await invoicesService.updateInvoiceStatus(req.user.id, req.params.id, status);
        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const deleteInvoice = async (req, res, next) => {
    try {
        await invoicesService.deleteInvoice(req.user.id, req.params.id);
        res.status(200).json({ success: true, message: 'Invoice removed' });
    } catch (error) {
        next(error);
    }
};

const downloadInvoicePdf = async (req, res, next) => {
    try {
        const invoice = await invoicesService.getInvoiceById(req.user.id, req.params.id);
        if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=invoice-${invoice.invoiceNumber}.pdf`);

        pdfService.generateInvoicePDF(
            invoice,
            (chunk) => res.write(chunk),
            () => res.end()
        );
    } catch (error) {
        next(error);
    }
};

const emailInvoice = async (req, res, next) => {
    try {
        const invoice = await invoicesService.getInvoiceById(req.user.id, req.params.id);
        if (!invoice) return res.status(404).json({ success: false, message: 'Invoice not found' });
        if (!invoice.customer.email && !req.body.email) {
            return res.status(400).json({ success: false, message: 'No email address provided or found for customer' });
        }

        const targetEmail = req.body.email || invoice.customer.email;
        await emailService.sendInvoiceEmail(invoice, targetEmail);

        res.status(200).json({ success: true, message: 'Invoice sent successfully' });
    } catch (error) {
        next(error);
    }
};

module.exports = { createInvoice, getInvoices, getInvoiceById, updateInvoiceStatus, deleteInvoice, downloadInvoicePdf, emailInvoice };
