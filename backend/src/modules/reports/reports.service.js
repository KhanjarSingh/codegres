const prisma = require('../../../prisma/prismaClient');

const getDashboardMetrics = async (userId) => {
    const [totalInvoices, totalCustomers, totalRevenueData, activeProjects] = await Promise.all([
        prisma.invoice.count({ where: { userId } }),
        prisma.customer.count({ where: { userId } }),
        prisma.payment.aggregate({
            where: { userId, status: 'COMPLETED' },
            _sum: { amount: true }
        }),
        prisma.project.count({ where: { userId } })
    ]);

    const recentInvoices = await prisma.invoice.findMany({
        where: { userId },
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { customer: true }
    });

    return {
        totalInvoices,
        totalCustomers,
        totalRevenue: totalRevenueData._sum.amount || 0,
        activeProjects,
        recentInvoices
    };
};

const getSalesReport = async (userId, { startDate, endDate }) => {
    const where = { userId, status: 'COMPLETED' };

    if (startDate && endDate) {
        where.paymentDate = {
            gte: new Date(startDate),
            lte: new Date(endDate)
        };
    }

    const payments = await prisma.payment.findMany({
        where,
        orderBy: { paymentDate: 'asc' },
        include: { invoice: { select: { invoiceNumber: true, customer: { select: { name: true } } } } }
    });

    const totalSales = payments.reduce((sum, p) => sum + Number(p.amount), 0);

    return { totalSales, payments };
};

module.exports = { getDashboardMetrics, getSalesReport };
