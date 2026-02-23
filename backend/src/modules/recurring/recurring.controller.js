const recurringService = require('./recurring.service');

const createRecurring = async (req, res, next) => {
    try {
        const data = await recurringService.createRecurring(req.user.id, req.body);
        res.status(201).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const getRecurring = async (req, res, next) => {
    try {
        const data = await recurringService.getRecurring(req.user.id);
        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const toggleStatus = async (req, res, next) => {
    try {
        const data = await recurringService.toggleStatus(req.user.id, req.params.id);
        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

module.exports = { createRecurring, getRecurring, toggleStatus };
