const timeEntriesService = require('./timeEntries.service');

const createTimeEntry = async (req, res, next) => {
    try {
        const data = await timeEntriesService.createTimeEntry(req.user.id, req.body);
        res.status(201).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const getTimeEntries = async (req, res, next) => {
    try {
        const data = await timeEntriesService.getTimeEntries(req.user.id, req.query);
        res.status(200).json({ success: true, ...data });
    } catch (error) {
        next(error);
    }
};

const convertToInvoice = async (req, res, next) => {
    try {
        const { timeEntryIds, customerId } = req.body;
        const data = await timeEntriesService.convertToInvoice(req.user.id, timeEntryIds, customerId);
        res.status(201).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

module.exports = { createTimeEntry, getTimeEntries, convertToInvoice };
