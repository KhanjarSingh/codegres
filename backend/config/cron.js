const { startCronJobs } = require('../src/services/cron.service');

const start = () => {
    startCronJobs();
};

module.exports = { start };
