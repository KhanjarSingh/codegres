const prisma = require('../../../prisma/prismaClient');

const createItem = async (userId, data) => {
    const { id, ...rest } = data;
    return prisma.item.create({
        data: { ...rest, userId }
    });
};

const getItems = async (userId) => {
    return prisma.item.findMany({ where: { userId } });
};

const getItemById = async (userId, itemId) => {
    return prisma.item.findFirst({ where: { id: itemId, userId } });
};

const updateItem = async (userId, itemId, data) => {
    const { id, ...rest } = data;
    const item = await getItemById(userId, itemId);
    if (!item) throw new Error('Item not found');

    return prisma.item.update({
        where: { id: itemId },
        data: rest
    });
};

const deleteItem = async (userId, itemId) => {
    const item = await getItemById(userId, itemId);
    if (!item) throw new Error('Item not found');

    return prisma.item.delete({ where: { id: itemId } });
};

module.exports = { createItem, getItems, getItemById, updateItem, deleteItem };
