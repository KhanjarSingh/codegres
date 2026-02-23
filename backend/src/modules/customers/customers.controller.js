const customersService = require('./customers.service');

const createCustomer = async (req, res, next) => {
    try {
        const data = await customersService.createCustomer(req.user.id, req.body);
        res.status(201).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const getCustomers = async (req, res, next) => {
    try {
        const data = await customersService.getCustomers(req.user.id);
        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const getCustomerById = async (req, res, next) => {
    try {
        const data = await customersService.getCustomerById(req.user.id, req.params.id);
        if (!data) return res.status(404).json({ success: false, message: 'Customer not found' });
        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const updateCustomer = async (req, res, next) => {
    try {
        const data = await customersService.updateCustomer(req.user.id, req.params.id, req.body);
        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const deleteCustomer = async (req, res, next) => {
    try {
        await customersService.deleteCustomer(req.user.id, req.params.id);
        res.status(200).json({ success: true, message: 'Customer removed' });
    } catch (error) {
        next(error);
    }
};

module.exports = { createCustomer, getCustomers, getCustomerById, updateCustomer, deleteCustomer };
