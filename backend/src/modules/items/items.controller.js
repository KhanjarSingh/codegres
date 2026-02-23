const itemsService = require('./items.service');

const createItem = async (req, res, next) => {
    try {
        const data = await itemsService.createItem(req.user.id, req.body);
        res.status(201).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const getItems = async (req, res, next) => {
    try {
        const data = await itemsService.getItems(req.user.id);
        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const getItemById = async (req, res, next) => {
    try {
        const data = await itemsService.getItemById(req.user.id, req.params.id);
        if (!data) return res.status(404).json({ success: false, message: 'Item not found' });
        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const updateItem = async (req, res, next) => {
    try {
        const data = await itemsService.updateItem(req.user.id, req.params.id, req.body);
        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const deleteItem = async (req, res, next) => {
    try {
        await itemsService.deleteItem(req.user.id, req.params.id);
        res.status(200).json({ success: true, message: 'Item removed' });
    } catch (error) {
        next(error);
    }
};

module.exports = { createItem, getItems, getItemById, updateItem, deleteItem };
