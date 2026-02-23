const usersService = require('./users.service');

const getProfile = async (req, res, next) => {
    try {
        const data = await usersService.getProfile(req.user.id);
        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const updateProfile = async (req, res, next) => {
    try {
        const data = await usersService.updateProfile(req.user.id, req.body);
        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

module.exports = { getProfile, updateProfile };
