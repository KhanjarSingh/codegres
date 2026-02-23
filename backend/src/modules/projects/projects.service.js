const prisma = require('../../../prisma/prismaClient');

const createProject = async (userId, data) => {
    const { id, ...rest } = data;
    return prisma.project.create({
        data: { ...rest, userId }
    });
};

const getProjects = async (userId) => {
    return prisma.project.findMany({
        where: { userId },
        include: { customer: true }
    });
};

const getProjectById = async (userId, projectId) => {
    return prisma.project.findFirst({
        where: { id: projectId, userId },
        include: { customer: true, timeEntries: true }
    });
};

const updateProject = async (userId, projectId, data) => {
    const { id, ...rest } = data;
    const project = await getProjectById(userId, projectId);
    if (!project) throw new Error('Project not found');

    return prisma.project.update({
        where: { id: projectId },
        data: rest
    });
};

const deleteProject = async (userId, projectId) => {
    const project = await getProjectById(userId, projectId);
    if (!project) throw new Error('Project not found');

    return prisma.project.delete({ where: { id: projectId } });
};

module.exports = { createProject, getProjects, getProjectById, updateProject, deleteProject };
