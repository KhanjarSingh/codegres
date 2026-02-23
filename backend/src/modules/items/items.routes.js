const express = require('express');
const { createItem, getItems, getItemById, updateItem, deleteItem } = require('./items.controller');
const { protect } = require('../../middlewares/auth');
const router = express.Router();

router.use(protect);
router.route('/').post(createItem).get(getItems);
router.route('/:id').get(getItemById).put(updateItem).delete(deleteItem);

module.exports = router;
