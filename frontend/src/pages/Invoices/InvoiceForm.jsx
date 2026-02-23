import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Plus, Trash2, ArrowLeft, Loader2 } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

const InvoiceForm = () => {
    const navigate = useNavigate();
    const [customers, setCustomers] = useState([]);
    const [inventoryItems, setInventoryItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [formData, setFormData] = useState({
        customerId: '',
        issueDate: new Date().toISOString().split('T')[0],
        dueDate: new Date(new Date().setDate(new Date().getDate() + 30)).toISOString().split('T')[0],
        items: [{ itemName: '', quantity: 1, rate: 0, taxPercent: 0 }]
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [cRes, iRes] = await Promise.all([
                    api.get('/customers'),
                    api.get('/items')
                ]);
                setCustomers(cRes.data.data);
                setInventoryItems(iRes.data.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleItemChange = (index, field, value) => {
        const newItems = [...formData.items];
        if (field === 'inventoryId') {
            const selectedItem = inventoryItems.find(i => i.id === value);
            if (selectedItem) {
                newItems[index] = {
                    ...newItems[index],
                    itemName: selectedItem.name,
                    rate: Number(selectedItem.price),
                    taxPercent: Number(selectedItem.taxPercent || 0)
                };
            }
        } else {
            newItems[index][field] = value;
        }
        setFormData({ ...formData, items: newItems });
    };

    const addItemRow = () => {
        setFormData({
            ...formData,
            items: [...formData.items, { itemName: '', quantity: 1, rate: 0, taxPercent: 0 }]
        });
    };

    const removeItemRow = (index) => {
        const newItems = formData.items.filter((_, i) => i !== index);
        setFormData({ ...formData, items: newItems });
    };

    const calcSubtotal = () => formData.items.reduce((sum, item) => sum + (Number(item.quantity) * Number(item.rate)), 0);
    const calcTax = () => formData.items.reduce((sum, item) => sum + ((Number(item.quantity) * Number(item.rate) * Number(item.taxPercent || 0)) / 100), 0);
    const calcTotal = () => calcSubtotal() + calcTax();

    const handleSave = async (e) => {
        e.preventDefault();
        if (!formData.customerId) return alert('Please select a customer');
        if (formData.items.length === 0) return alert('Please add at least one item');

        // Ensure numeric fields
        const payload = {
            ...formData,
            items: formData.items.map(i => ({
                itemName: i.itemName,
                quantity: Number(i.quantity),
                rate: Number(i.rate),
                taxPercent: Number(i.taxPercent) || 0
            }))
        };

        setSaving(true);
        try {
            await api.post('/invoices', payload);
            navigate('/invoices');
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || 'Failed to create invoice');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="flex h-full items-center justify-center"><Loader2 className="animate-spin h-8 w-8 text-blue-500" /></div>;

    return (
        <div className="max-w-5xl mx-auto pb-12">
            <div className="flex items-center space-x-4 mb-6">
                <Link to="/invoices" className="p-2 bg-white rounded-full shadow-sm hover:bg-gray-50 text-gray-500 transition-colors">
                    <ArrowLeft size={20} />
                </Link>
                <h1 className="text-2xl font-bold text-gray-800">Create New Invoice</h1>
            </div>

            <form onSubmit={handleSave} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Customer</label>
                        <select required className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" value={formData.customerId} onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}>
                            <option value="">Select customer...</option>
                            {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Issue Date</label>
                        <input required type="date" className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" value={formData.issueDate} onChange={(e) => setFormData({ ...formData, issueDate: e.target.value })} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                        <input required type="date" className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" value={formData.dueDate} onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })} />
                    </div>
                </div>

                <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4 pb-2 border-b border-gray-100">Item Details</h3>
                    <div className="space-y-4">
                        {formData.items.map((item, index) => (
                            <div key={index} className="flex items-end space-x-4 bg-gray-50 p-4 rounded-xl border border-gray-100 relative">
                                <div className="flex-1">
                                    <label className="block text-xs font-medium text-gray-500 mb-1">Item from Inventory</label>
                                    <select className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" onChange={(e) => handleItemChange(index, 'inventoryId', e.target.value)}>
                                        <option value="">Select pre-saved item...</option>
                                        {inventoryItems.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                                    </select>
                                </div>
                                <div className="flex-2">
                                    <label className="block text-xs font-medium text-gray-500 mb-1">Item Name / Description</label>
                                    <input required type="text" className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" value={item.itemName} onChange={(e) => handleItemChange(index, 'itemName', e.target.value)} />
                                </div>
                                <div className="w-24">
                                    <label className="block text-xs font-medium text-gray-500 mb-1">Quantity</label>
                                    <input required type="number" min="1" className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" value={item.quantity} onChange={(e) => handleItemChange(index, 'quantity', e.target.value)} />
                                </div>
                                <div className="w-32">
                                    <label className="block text-xs font-medium text-gray-500 mb-1">Rate / Price</label>
                                    <input required type="number" step="0.01" className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" value={item.rate} onChange={(e) => handleItemChange(index, 'rate', e.target.value)} />
                                </div>
                                <div className="w-24">
                                    <label className="block text-xs font-medium text-gray-500 mb-1">Tax %</label>
                                    <input type="number" step="0.01" className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" value={item.taxPercent} onChange={(e) => handleItemChange(index, 'taxPercent', e.target.value)} />
                                </div>
                                <div className="w-32 text-right">
                                    <label className="block text-xs font-medium text-gray-500 mb-1">Amount</label>
                                    <div className="px-3 py-2 font-semibold text-gray-900 bg-gray-100 rounded-lg">${(Number(item.quantity) * Number(item.rate)).toFixed(2)}</div>
                                </div>
                                <button type="button" onClick={() => removeItemRow(index)} className="absolute right-[-40px] top-1/2 mt-1 text-red-400 hover:text-red-600 transition-colors p-2 bg-white rounded-full shadow-sm">
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))}
                    </div>

                    <button type="button" onClick={addItemRow} className="mt-4 flex items-center space-x-2 text-sm font-medium text-blue-600 hover:text-blue-700 bg-blue-50 px-4 py-2 rounded-lg transition-colors">
                        <Plus size={16} />
                        <span>Add Row</span>
                    </button>
                </div>

                <div className="flex justify-end pt-6 border-t border-gray-100">
                    <div className="w-1/3 space-y-3">
                        <div className="flex justify-between text-gray-600">
                            <span>Subtotal:</span>
                            <span className="font-medium">${calcSubtotal().toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-gray-600">
                            <span>Estimated Tax:</span>
                            <span className="font-medium">${calcTax().toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-xl font-bold border-t border-gray-200 pt-3">
                            <span>Total:</span>
                            <span className="text-gray-900">${calcTotal().toFixed(2)}</span>
                        </div>
                        <button type="submit" disabled={saving} className="w-full mt-6 flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-xl text-white bg-blue-600 hover:bg-blue-700 transition-colors disabled:opacity-70 shadow-md">
                            {saving ? <Loader2 className="animate-spin h-5 w-5" /> : 'Save Invoice'}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default InvoiceForm;
