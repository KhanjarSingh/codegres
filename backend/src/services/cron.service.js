const cron = require('node-cron');
const prisma = require('../../prisma/prismaClient');
const emailService = require('./email.service');
const { autoCreateInvoices } = require('../modules/recurring/recurring.service');

const startCronJobs = () => {
    // Run every day at midnight
    cron.schedule('0 0 * * *', async () => {
        console.log('Running daily cron jobs...');
        try {
            // 1. Auto Create Recurring Invoices
            await autoCreateInvoices();
            console.log('Processed recurring invoices.');

            const today = new Date();

            // Find invoices that are SENT and past due date
            const overdueInvoices = await prisma.invoice.findMany({
                where: {
                    status: 'SENT',
                    dueDate: { lt: today }
                },
                include: { customer: true, items: true, user: true }
            });

            for (const invoice of overdueInvoices) {
                // Update status to OVERDUE
                await prisma.invoice.update({
                    where: { id: invoice.id },
                    data: { status: 'OVERDUE' }
                });

                // Send email reminder
                if (invoice.customer.email) {
                    await emailService.sendInvoiceEmail(invoice, invoice.user.id);
                }
            }

            console.log(`Updated ${overdueInvoices.length} invoices to OVERDUE and sent reminders.`);
        } catch (error) {
            console.error('Error running cron job for overdue invoices:', error);
        }
    });
};

module.exports = { startCronJobs };
