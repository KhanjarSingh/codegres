const projectsService = require('./projects.service');

const createProject = async (req, res, next) => {
    try {
        const data = await projectsService.createProject(req.user.id, req.body);
        res.status(201).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const getProjects = async (req, res, next) => {
    try {
        const data = await projectsService.getProjects(req.user.id);
        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const getProjectById = async (req, res, next) => {
    try {
        const data = await projectsService.getProjectById(req.user.id, req.params.id);
        if (!data) return res.status(404).json({ success: false, message: 'Project not found' });
        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const updateProject = async (req, res, next) => {
    try {
        const data = await projectsService.updateProject(req.user.id, req.params.id, req.body);
        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const deleteProject = async (req, res, next) => {
    try {
        await projectsService.deleteProject(req.user.id, req.params.id);
        res.status(200).json({ success: true, message: 'Project removed' });
    } catch (error) {
        next(error);
    }
};

module.exports = { createProject, getProjects, getProjectById, updateProject, deleteProject };
