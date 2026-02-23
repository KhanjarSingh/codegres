const app = require('./src/app');
const cron = require('./config/cron');
require('dotenv').config();

const PORT = process.env.PORT || 3000;

cron.start();

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
