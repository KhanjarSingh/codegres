const quotesService = require('./quotes.service');

const createQuote = async (req, res, next) => {
    try {
        const data = await quotesService.createQuote(req.user.id, req.body);
        res.status(201).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const getQuotes = async (req, res, next) => {
    try {
        const { status, page = 1, limit = 10 } = req.query;
        const data = await quotesService.getQuotes(req.user.id, { status, page: Number(page), limit: Number(limit) });
        res.status(200).json({ success: true, ...data });
    } catch (error) {
        next(error);
    }
};

const getQuoteById = async (req, res, next) => {
    try {
        const data = await quotesService.getQuoteById(req.user.id, req.params.id);
        if (!data) return res.status(404).json({ success: false, message: 'Quote not found' });
        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const convertToInvoice = async (req, res, next) => {
    try {
        const data = await quotesService.convertToInvoice(req.user.id, req.params.id);
        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const deleteQuote = async (req, res, next) => {
    try {
        await quotesService.deleteQuote(req.user.id, req.params.id);
        res.status(200).json({ success: true, message: 'Quote removed' });
    } catch (error) {
        next(error);
    }
};

module.exports = { createQuote, getQuotes, getQuoteById, convertToInvoice, deleteQuote };
