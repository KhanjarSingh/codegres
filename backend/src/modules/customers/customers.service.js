const prisma = require('../../../prisma/prismaClient');

const createCustomer = async (userId, data) => {
    const { id, ...rest } = data;
    return prisma.customer.create({
        data: { ...rest, userId }
    });
};

const getCustomers = async (userId) => {
    return prisma.customer.findMany({ where: { userId } });
};

const getCustomerById = async (userId, customerId) => {
    return prisma.customer.findFirst({ where: { id: customerId, userId } });
};

const updateCustomer = async (userId, customerId, data) => {
    const { id, ...rest } = data;
    const customer = await getCustomerById(userId, customerId);
    if (!customer) throw new Error('Customer not found');

    return prisma.customer.update({
        where: { id: customerId },
        data: rest
    });
};

const deleteCustomer = async (userId, customerId) => {
    const customer = await getCustomerById(userId, customerId);
    if (!customer) throw new Error('Customer not found');

    return prisma.customer.delete({ where: { id: customerId } });
};

module.exports = { createCustomer, getCustomers, getCustomerById, updateCustomer, deleteCustomer };
