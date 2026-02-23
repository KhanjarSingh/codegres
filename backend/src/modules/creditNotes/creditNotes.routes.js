const express = require('express');
const { createCreditNote, getCreditNotes, getCreditNoteById, updateCreditNote, deleteCreditNote } = require('./creditNotes.controller');
const { protect } = require('../../middlewares/auth');
const router = express.Router();

router.use(protect);
router.route('/').post(createCreditNote).get(getCreditNotes);
router.route('/:id').get(getCreditNoteById).put(updateCreditNote).delete(deleteCreditNote);

module.exports = router;
