import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Plus, Edit2, Trash2, Eye, Loader2, DollarSign } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import PaymentModal from '../../components/PaymentModal';

const Invoices = () => {
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [payingInvoice, setPayingInvoice] = useState(null);

    const fetchInvoices = async () => {
        try {
            const res = await api.get('/invoices');
            setInvoices(res.data.invoices || res.data.data?.invoices || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInvoices();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this invoice?')) {
            try {
                await api.delete(`/invoices/${id}`);
                fetchInvoices();
            } catch (err) {
                console.error(err);
            }
        }
    };

    const handleStatusChange = async (id, status) => {
        try {
            await api.patch(`/invoices/${id}/status`, { status });
            fetchInvoices();
        } catch (err) {
            console.error('Failed to change status', err);
        }
    };

    if (loading) return <div className="flex h-full items-center justify-center"><Loader2 className="animate-spin h-8 w-8 text-blue-500" /></div>;

    return (
        <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Invoices</h1>
                <Link
                    to="/invoices/new"
                    className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow-sm transition-colors"
                >
                    <Plus size={18} />
                    <span>New Invoice</span>
                </Link>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100 text-gray-500 text-sm uppercase">
                                <th className="px-6 py-4 font-medium">Invoice #</th>
                                <th className="px-6 py-4 font-medium">Customer</th>
                                <th className="px-6 py-4 font-medium">Issue Date</th>
                                <th className="px-6 py-4 font-medium">Amount</th>
                                <th className="px-6 py-4 font-medium">Status</th>
                                <th className="px-6 py-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {invoices.length === 0 ? (
                                <tr><td colSpan="6" className="px-6 py-8 text-center text-gray-500">No invoices found.</td></tr>
                            ) : (
                                invoices.map((i) => (
                                    <tr key={i.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 font-medium text-gray-900">{i.invoiceNumber}</td>
                                        <td className="px-6 py-4 text-gray-600">{i.customer?.name}</td>
                                        <td className="px-6 py-4 text-gray-600">{new Date(i.issueDate).toLocaleDateString()}</td>
                                        <td className="px-6 py-4 text-gray-900 font-semibold">${i.totalAmount}</td>
                                        <td className="px-6 py-4">
                                            <select
                                                value={i.status}
                                                onChange={(e) => handleStatusChange(i.id, e.target.value)}
                                                className={`text-xs px-2 py-1 rounded-full font-medium cursor-pointer border-none outline-none ${i.status === 'PAID' ? 'bg-green-100 text-green-700' :
                                                    i.status === 'DRAFT' ? 'bg-gray-100 text-gray-700' :
                                                        'bg-yellow-100 text-yellow-700'
                                                    }`}>
                                                <option value="DRAFT">DRAFT</option>
                                                <option value="SENT">SENT</option>
                                                <option value="PAID">PAID</option>
                                                <option value="OVERDUE">OVERDUE</option>
                                                <option value="CANCELLED">CANCELLED</option>
                                            </select>
                                        </td>
                                        <td className="px-6 py-4 text-right flex justify-end space-x-3 items-center">
                                            {i.status !== 'PAID' && (
                                                <button onClick={() => setPayingInvoice(i)} className="text-green-600 hover:text-green-800 flex items-center" title="Record Payment (Stripe/PayPal)">
                                                    <DollarSign size={18} />
                                                </button>
                                            )}
                                            <button onClick={() => handleDelete(i.id)} className="text-red-500 hover:text-red-700">
                                                <Trash2 size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <PaymentModal
                isOpen={!!payingInvoice}
                onClose={() => setPayingInvoice(null)}
                invoice={payingInvoice}
                onPaymentComplete={fetchInvoices}
            />
        </div>
    );
};

export default Invoices;
