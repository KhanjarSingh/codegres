import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Plus, CheckCircle, Loader2 } from 'lucide-react';

const Expenses = () => {
    const [expenses, setExpenses] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [saving, setSaving] = useState(false);
    const [selectedIds, setSelectedIds] = useState([]);

    const [formData, setFormData] = useState({
        customerId: '',
        category: '',
        amount: '',
        isBillable: true,
        expenseDate: new Date().toISOString().split('T')[0],
        receipt: null
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [eRes, cRes] = await Promise.all([
                api.get('/expenses'),
                api.get('/customers')
            ]);
            setExpenses(eRes.data.expenses || eRes.data.data?.expenses || []);
            setCustomers(cRes.data.data || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const data = new FormData();
            if (formData.customerId) data.append('customerId', formData.customerId);
            data.append('category', formData.category);
            data.append('amount', formData.amount);
            data.append('isBillable', formData.isBillable);
            data.append('expenseDate', formData.expenseDate);
            if (formData.receipt) {
                data.append('receipt', formData.receipt);
            }

            // Using multipart/form-data via api instance
            await api.post('/expenses', data, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setShowModal(false);
            fetchData();
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || 'Failed to record expense');
        } finally {
            setSaving(false);
        }
    };

    const handleSelect = (id) => {
        if (selectedIds.includes(id)) {
            setSelectedIds(selectedIds.filter(selectedId => selectedId !== id));
        } else {
            setSelectedIds([...selectedIds, id]);
        }
    };

    const convertToInvoice = async () => {
        if (selectedIds.length === 0) return alert('Select expenses to invoice');
        const firstExp = expenses.find(e => e.id === selectedIds[0]);
        if (!firstExp || !firstExp.customerId) return alert('Expense must have a customer related');

        try {
            await api.post('/expenses/convert', {
                expenseIds: selectedIds,
                customerId: firstExp.customerId
            });
            alert('Expenses converted to invoice!');
            setSelectedIds([]);
            fetchData();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to convert');
        }
    };

    if (loading) return <div className="flex h-full items-center justify-center"><Loader2 className="animate-spin h-8 w-8 text-blue-500" /></div>;

    return (
        <div className="max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Expenses</h1>
                <div className="flex space-x-3">
                    {selectedIds.length > 0 && (
                        <button onClick={convertToInvoice} className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg shadow-sm transition-colors">
                            <CheckCircle size={18} />
                            <span>Invoice Selected ({selectedIds.length})</span>
                        </button>
                    )}
                    <button
                        onClick={() => { setFormData({ customerId: '', category: '', amount: '', isBillable: true, expenseDate: new Date().toISOString().split('T')[0] }); setShowModal(true); }}
                        className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow-sm transition-colors"
                    >
                        <Plus size={18} />
                        <span>Record Expense</span>
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-100 text-gray-500 text-sm uppercase">
                                <th className="px-6 py-4 font-medium"></th>
                                <th className="px-6 py-4 font-medium">Date</th>
                                <th className="px-6 py-4 font-medium">Customer</th>
                                <th className="px-6 py-4 font-medium">Category</th>
                                <th className="px-6 py-4 font-medium">Amount</th>
                                <th className="px-6 py-4 font-medium">Receipt</th>
                                <th className="px-6 py-4 font-medium">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {expenses.length === 0 ? (
                                <tr><td colSpan="6" className="px-6 py-8 text-center text-gray-500">No expenses found.</td></tr>
                            ) : (
                                expenses.map((ex) => (
                                    <tr key={ex.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            {ex.isBillable && !ex.invoiceId && (
                                                <input type="checkbox" checked={selectedIds.includes(ex.id)} onChange={() => handleSelect(ex.id)} />
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">{new Date(ex.expenseDate).toLocaleDateString()}</td>
                                        <td className="px-6 py-4 font-medium text-gray-900">{ex.customer?.name || '-'}</td>
                                        <td className="px-6 py-4 text-gray-600">{ex.category}</td>
                                        <td className="px-6 py-4 text-gray-900 font-semibold">${ex.amount}</td>
                                        <td className="px-6 py-4 text-sm">
                                            {ex.receiptUrl ? (
                                                <a href={`http://localhost:3000${ex.receiptUrl}`} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 underline">
                                                    View
                                                </a>
                                            ) : (
                                                <span className="text-gray-400">-</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            {ex.invoiceId ? (
                                                <span className="text-xs inline-flex px-2 py-1 rounded-full font-medium bg-green-100 text-green-700">Invoiced</span>
                                            ) : ex.isBillable ? (
                                                <span className="text-xs inline-flex px-2 py-1 rounded-full font-medium bg-blue-100 text-blue-700">Uninvoiced</span>
                                            ) : (
                                                <span className="text-xs inline-flex px-2 py-1 rounded-full font-medium bg-gray-100 text-gray-700">Non-billable</span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100">
                            <h3 className="text-lg font-bold text-gray-800">Record Expense</h3>
                        </div>
                        <form onSubmit={handleSave} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Customer (Optional)</label>
                                <select className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" value={formData.customerId} onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}>
                                    <option value="">No Customer</option>
                                    {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                                <input required type="text" placeholder="e.g. Travel, Software" className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
                                <input required type="number" step="0.01" className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" value={formData.amount} onChange={(e) => setFormData({ ...formData, amount: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                                <input required type="date" className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" value={formData.expenseDate} onChange={(e) => setFormData({ ...formData, expenseDate: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Receipt (Optional)</label>
                                <input type="file" accept="image/*,.pdf" className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" onChange={(e) => setFormData({ ...formData, receipt: e.target.files[0] })} />
                            </div>
                            <div className="flex items-center space-x-2 mt-2">
                                <input type="checkbox" id="isBillable" checked={formData.isBillable} onChange={(e) => setFormData({ ...formData, isBillable: e.target.checked })} />
                                <label htmlFor="isBillable" className="text-sm text-gray-700 cursor-pointer">Billable to customer</label>
                            </div>
                            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-100">
                                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
                                <button type="submit" disabled={saving} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-70">
                                    {saving ? 'Saving...' : 'Save Expense'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Expenses;
