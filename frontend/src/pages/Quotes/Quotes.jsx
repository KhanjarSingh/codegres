import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Plus, Trash2, CheckCircle, Loader2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const Quotes = () => {
    const [quotes, setQuotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const fetchQuotes = async () => {
        try {
            const res = await api.get('/quotes');
            setQuotes(res.data.data?.quotes || res.data.quotes || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchQuotes();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this quote?')) {
            try {
                await api.delete(`/quotes/${id}`);
                fetchQuotes();
            } catch (err) {
                console.error(err);
            }
        }
    };

    const handleConvertToInvoice = async (id) => {
        if (window.confirm('Convert this quote to an invoice?')) {
            try {
                await api.post(`/quotes/${id}/convert`);
                alert('Converted successfully! Check your invoices.');
                navigate('/invoices');
            } catch (err) {
                console.error(err);
                alert(err.response?.data?.message || 'Failed to convert quote');
            }
        }
    };

    if (loading) return <div className="flex h-full items-center justify-center"><Loader2 className="animate-spin h-8 w-8 text-blue-500" /></div>;

    return (
        <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Quotes & Estimates</h1>
                <Link
                    to="/quotes/new"
                    className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow-sm transition-colors"
                >
                    <Plus size={18} />
                    <span>New Quote</span>
                </Link>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100 text-gray-500 text-sm uppercase">
                                <th className="px-6 py-4 font-medium">Quote #</th>
                                <th className="px-6 py-4 font-medium">Customer</th>
                                <th className="px-6 py-4 font-medium">Date</th>
                                <th className="px-6 py-4 font-medium">Amount</th>
                                <th className="px-6 py-4 font-medium">Status</th>
                                <th className="px-6 py-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {quotes.length === 0 ? (
                                <tr><td colSpan="6" className="px-6 py-8 text-center text-gray-500">No quotes found.</td></tr>
                            ) : (
                                quotes.map((q) => (
                                    <tr key={q.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 font-medium text-gray-900">{q.quoteNumber}</td>
                                        <td className="px-6 py-4 text-gray-600">{q.customer?.name}</td>
                                        <td className="px-6 py-4 text-gray-600">{new Date(q.issueDate).toLocaleDateString()}</td>
                                        <td className="px-6 py-4 text-gray-900 font-semibold">${q.totalAmount}</td>
                                        <td className="px-6 py-4">
                                            <div className={`text-xs inline-flex px-2 py-1 rounded-full font-medium ${q.status === 'ACCEPTED' ? 'bg-green-100 text-green-700' :
                                                    q.status === 'DRAFT' ? 'bg-gray-100 text-gray-700' :
                                                        'bg-yellow-100 text-yellow-700'
                                                }`}>
                                                {q.status}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right flex justify-end items-center space-x-3">
                                            {q.status !== 'ACCEPTED' && (
                                                <button onClick={() => handleConvertToInvoice(q.id)} className="text-green-600 hover:text-green-800 flex items-center bg-green-50 px-3 py-1.5 rounded-md text-xs font-semibold">
                                                    <CheckCircle size={14} className="mr-1" /> Convert
                                                </button>
                                            )}
                                            <button onClick={() => handleDelete(q.id)} className="text-red-500 hover:text-red-700 p-1">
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
        </div>
    );
};

export default Quotes;
