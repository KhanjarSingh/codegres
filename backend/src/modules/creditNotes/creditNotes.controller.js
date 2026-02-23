const creditNotesService = require('./creditNotes.service');

const createCreditNote = async (req, res, next) => {
    try {
        const data = await creditNotesService.createCreditNote(req.user.id, req.body);
        res.status(201).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const getCreditNotes = async (req, res, next) => {
    try {
        const data = await creditNotesService.getCreditNotes(req.user.id);
        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const getCreditNoteById = async (req, res, next) => {
    try {
        const data = await creditNotesService.getCreditNoteById(req.user.id, req.params.id);
        if (!data) return res.status(404).json({ success: false, message: 'Credit Note not found' });
        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const updateCreditNote = async (req, res, next) => {
    try {
        const data = await creditNotesService.updateCreditNote(req.user.id, req.params.id, req.body);
        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const deleteCreditNote = async (req, res, next) => {
    try {
        await creditNotesService.deleteCreditNote(req.user.id, req.params.id);
        res.status(200).json({ success: true, message: 'Credit Note removed' });
    } catch (error) {
        next(error);
    }
};

module.exports = { createCreditNote, getCreditNotes, getCreditNoteById, updateCreditNote, deleteCreditNote };
