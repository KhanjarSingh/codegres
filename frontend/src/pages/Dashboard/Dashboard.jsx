import React, { useEffect, useState, useContext } from 'react';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { DollarSign, FileText, Users, Building, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
    const [metrics, setMetrics] = useState(null);
    const [loading, setLoading] = useState(true);
    const { user } = useContext(AuthContext);

    useEffect(() => {
        const fetchMetrics = async () => {
            try {
                const res = await api.get('/reports/dashboard');
                setMetrics(res.data.data);
            } catch (err) {
                console.error('Failed to fetch metrics', err);
            } finally {
                setLoading(false);
            }
        };
        fetchMetrics();
    }, []);

    if (loading) {
        return (
            <div className="flex h-full items-center justify-center">
                <Loader2 className="animate-spin h-8 w-8 text-blue-500" />
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-800">Welcome back, {user?.name}</h1>
                <div className="text-sm text-gray-500">Overview of your business</div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <MetricCard title="Total Revenue" value={`$${metrics.totalRevenue}`} icon={<DollarSign size={24} className="text-green-600" />} bg="bg-green-100" />
                <MetricCard title="Total Invoices" value={metrics.totalInvoices} icon={<FileText size={24} className="text-blue-600" />} bg="bg-blue-100" />
                <MetricCard title="Total Customers" value={metrics.totalCustomers} icon={<Users size={24} className="text-purple-600" />} bg="bg-purple-100" />
                <MetricCard title="Active Projects" value={metrics.activeProjects} icon={<Building size={24} className="text-orange-600" />} bg="bg-orange-100" />
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mt-8">
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                    <h2 className="text-lg font-semibold text-gray-800">Recent Invoices</h2>
                    <Link to="/invoices" className="text-sm font-medium text-blue-600 hover:text-blue-500">View all</Link>
                </div>
                <div className="divide-y divide-gray-100">
                    {metrics.recentInvoices.length === 0 ? (
                        <div className="p-6 text-center text-gray-500">No recent invoices found.</div>
                    ) : (
                        metrics.recentInvoices.map((inv) => (
                            <div key={inv.id} className="p-4 px-6 flex items-center justify-between hover:bg-gray-50 transition-colors">
                                <div>
                                    <div className="font-medium text-gray-900">{inv.invoiceNumber}</div>
                                    <div className="text-sm text-gray-500">{inv.customer.name}</div>
                                </div>
                                <div className="text-right">
                                    <div className="font-semibold text-gray-900">${inv.totalAmount}</div>
                                    <div className={`text-xs inline-flex px-2 py-1 mt-1 rounded-full font-medium ${inv.status === 'PAID' ? 'bg-green-100 text-green-700' :
                                            inv.status === 'DRAFT' ? 'bg-gray-100 text-gray-700' :
                                                'bg-yellow-100 text-yellow-700'
                                        }`}>
                                        {inv.status}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

const MetricCard = ({ title, value, icon, bg }) => (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 flex items-center space-x-4">
        <div className={`p-4 rounded-full ${bg}`}>{icon}</div>
        <div>
            <div className="text-sm font-medium text-gray-500">{title}</div>
            <div className="text-2xl font-bold text-gray-900">{value}</div>
        </div>
    </div>
);

export default Dashboard;
