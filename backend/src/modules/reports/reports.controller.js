const reportsService = require('./reports.service');

const getDashboardMetrics = async (req, res, next) => {
    try {
        const data = await reportsService.getDashboardMetrics(req.user.id);
        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

const getSalesReport = async (req, res, next) => {
    try {
        const data = await reportsService.getSalesReport(req.user.id, req.query);
        res.status(200).json({ success: true, data });
    } catch (error) {
        next(error);
    }
};

module.exports = { getDashboardMetrics, getSalesReport };
