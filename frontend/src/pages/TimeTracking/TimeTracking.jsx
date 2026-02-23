import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Plus, CheckCircle, Loader2 } from 'lucide-react';

const TimeTracking = () => {
    const [entries, setEntries] = useState([]);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [saving, setSaving] = useState(false);
    const [selectedIds, setSelectedIds] = useState([]);

    const [formData, setFormData] = useState({
        projectId: '',
        task: '',
        hours: '',
        rate: '',
        isBillable: true,
        date: new Date().toISOString().split('T')[0]
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [eRes, pRes] = await Promise.all([
                api.get('/time-entries'),
                api.get('/projects')
            ]);
            setEntries(eRes.data.entries || eRes.data.data?.entries || []);
            setProjects(pRes.data.data || []);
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
            const payload = { ...formData, hours: Number(formData.hours), rate: Number(formData.rate) };
            await api.post('/time-entries', payload);
            setShowModal(false);
            fetchData();
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.message || 'Failed to log time');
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
        if (selectedIds.length === 0) return alert('Select time entries to invoice');
        const firstEntry = entries.find(e => e.id === selectedIds[0]);

        if (!firstEntry || !firstEntry.project?.customerId) return alert('Customer not connected to project');

        try {
            await api.post('/time-entries/convert', {
                timeEntryIds: selectedIds,
                customerId: firstEntry.project.customerId
            });
            alert('Time entries converted to invoice!');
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
                <h1 className="text-2xl font-bold text-gray-800">Time Tracking</h1>
                <div className="flex space-x-3">
                    {selectedIds.length > 0 && (
                        <button onClick={convertToInvoice} className="flex items-center space-x-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg shadow-sm transition-colors">
                            <CheckCircle size={18} />
                            <span>Invoice Selected ({selectedIds.length})</span>
                        </button>
                    )}
                    <button
                        onClick={() => { setFormData({ projectId: '', task: '', hours: '', rate: '', isBillable: true, date: new Date().toISOString().split('T')[0] }); setShowModal(true); }}
                        className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow-sm transition-colors"
                    >
                        <Plus size={18} />
                        <span>Log Time</span>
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
                                <th className="px-6 py-4 font-medium">Project</th>
                                <th className="px-6 py-4 font-medium">Task</th>
                                <th className="px-6 py-4 font-medium">Hours</th>
                                <th className="px-6 py-4 font-medium">Amount</th>
                                <th className="px-6 py-4 font-medium">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {entries.length === 0 ? (
                                <tr><td colSpan="7" className="px-6 py-8 text-center text-gray-500">No time entries found.</td></tr>
                            ) : (
                                entries.map((t) => (
                                    <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            {t.isBillable && !t.invoiceId && (
                                                <input type="checkbox" checked={selectedIds.includes(t.id)} onChange={() => handleSelect(t.id)} />
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">{new Date(t.date).toLocaleDateString()}</td>
                                        <td className="px-6 py-4 font-medium text-gray-900">{t.project?.name}</td>
                                        <td className="px-6 py-4 text-gray-600">{t.task}</td>
                                        <td className="px-6 py-4 text-gray-900 font-semibold">{t.hours}h</td>
                                        <td className="px-6 py-4 text-gray-900 font-semibold">${(Number(t.hours) * Number(t.rate)).toFixed(2)}</td>
                                        <td className="px-6 py-4">
                                            {t.invoiceId ? (
                                                <span className="text-xs inline-flex px-2 py-1 rounded-full font-medium bg-green-100 text-green-700">Invoiced</span>
                                            ) : t.isBillable ? (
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
                            <h3 className="text-lg font-bold text-gray-800">Log Time</h3>
                        </div>
                        <form onSubmit={handleSave} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Project</label>
                                <select required className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" value={formData.projectId} onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}>
                                    <option value="">Select project...</option>
                                    {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Task</label>
                                <input required type="text" className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" value={formData.task} onChange={(e) => setFormData({ ...formData, task: e.target.value })} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Hours</label>
                                    <input required type="number" step="0.25" className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" value={formData.hours} onChange={(e) => setFormData({ ...formData, hours: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Hourly Rate</label>
                                    <input required type="number" step="0.01" className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" value={formData.rate} onChange={(e) => setFormData({ ...formData, rate: e.target.value })} />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                                <input required type="date" className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} />
                            </div>
                            <div className="flex items-center space-x-2 mt-2">
                                <input type="checkbox" id="isBillable" checked={formData.isBillable} onChange={(e) => setFormData({ ...formData, isBillable: e.target.checked })} />
                                <label htmlFor="isBillable" className="text-sm text-gray-700 cursor-pointer">Billable to customer</label>
                            </div>
                            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-100">
                                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
                                <button type="submit" disabled={saving} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-70">
                                    {saving ? 'Saving...' : 'Save Time'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TimeTracking;
