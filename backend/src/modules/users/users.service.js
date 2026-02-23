const prisma = require('../../../prisma/prismaClient');

const getProfile = async (userId) => {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, name: true, email: true, role: true, isActive: true }
    });
    return user;
};

const updateProfile = async (userId, updateData) => {
    // Prevent changing password or email through this route
    delete updateData.password;
    delete updateData.email;
    const user = await prisma.user.update({
        where: { id: userId },
        data: updateData,
        select: { id: true, name: true, email: true, role: true, isActive: true }
    });
    return user;
};

module.exports = { getProfile, updateProfile };
