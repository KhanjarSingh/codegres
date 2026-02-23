import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Plus, Loader2 } from 'lucide-react';
import PaymentModal from '../../components/PaymentModal';

const Payments = () => {
    const [payments, setPayments] = useState([]);
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [payingInvoice, setPayingInvoice] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [pRes, iRes] = await Promise.all([
                api.get('/payments'),
                api.get('/invoices')
            ]);
            setPayments(pRes.data.data?.payments || pRes.data.payments || []);
            setInvoices(iRes.data.data?.invoices || iRes.data.invoices || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleRecordClick = () => {
        // Find the first unpaid invoice to set as default, or open the manual modal
        const unpaidInvoices = invoices.filter(i => i.status !== 'PAID');
        if (unpaidInvoices.length > 0) {
            setPayingInvoice(unpaidInvoices[0]);
        } else {
            alert('No unpaid invoices available to pay.');
        }
    };

    if (loading) return <div className="flex h-full items-center justify-center"><Loader2 className="animate-spin h-8 w-8 text-blue-500" /></div>;

    return (
        <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Payments Received</h1>
                <button
                    onClick={handleRecordClick}
                    className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow-sm transition-colors"
                >
                    <Plus size={18} />
                    <span>Record Payment</span>
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100 text-gray-500 text-sm uppercase">
                                <th className="px-6 py-4 font-medium">Date</th>
                                <th className="px-6 py-4 font-medium">Invoice #</th>
                                <th className="px-6 py-4 font-medium">Method</th>
                                <th className="px-6 py-4 font-medium">Amount</th>
                                <th className="px-6 py-4 font-medium">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {payments.length === 0 ? (
                                <tr><td colSpan="5" className="px-6 py-8 text-center text-gray-500">No payments found.</td></tr>
                            ) : (
                                payments.map((p) => (
                                    <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 text-gray-600">{new Date(p.paymentDate).toLocaleDateString()}</td>
                                        <td className="px-6 py-4 font-medium text-gray-900">{p.invoice?.invoiceNumber}</td>
                                        <td className="px-6 py-4 text-gray-600">{p.paymentMethod}</td>
                                        <td className="px-6 py-4 text-gray-900 font-semibold text-green-600">+${p.amount}</td>
                                        <td className="px-6 py-4">
                                            <span className="text-xs inline-flex px-2 py-1 rounded-full font-medium bg-green-100 text-green-700">{p.status}</span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {payingInvoice && (
                <div className="fixed inset-0 bg-black/50 flex flex-col items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden p-6 absolute">
                        <h3 className="text-lg font-bold mb-4">Select Invoice to Pay via Stripe</h3>
                        <select
                            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 mb-4"
                            onChange={(e) => {
                                const inv = invoices.find(i => i.id === e.target.value);
                                setPayingInvoice(inv);
                            }}
                            value={payingInvoice?.id || ''}
                        >
                            {invoices.filter(i => i.status !== 'PAID').map(i => (
                                <option key={i.id} value={i.id}>{i.invoiceNumber} - ${i.totalAmount}</option>
                            ))}
                        </select>
                        <PaymentModal
                            isOpen={true}
                            onClose={() => setPayingInvoice(null)}
                            invoice={payingInvoice}
                            onPaymentComplete={() => {
                                setPayingInvoice(null);
                                fetchData();
                            }}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};

export default Payments;
