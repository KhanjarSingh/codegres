import React, { useState, useEffect, useContext } from 'react';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { Save, Loader2 } from 'lucide-react';

const Settings = () => {
    const { user, login } = useContext(AuthContext);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });

    const [formData, setFormData] = useState({
        name: '',
        themeColor: '#000000',
        templateType: 'standard',
        baseCurrency: 'USD',
        language: 'en'
    });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const res = await api.get('/users/profile');
            const data = res.data.data;
            if (data) {
                setFormData({
                    name: data.name || '',
                    themeColor: data.themeColor || '#000000',
                    templateType: data.templateType || 'standard',
                    baseCurrency: data.baseCurrency || 'USD',
                    language: data.language || 'en'
                });
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage({ text: '', type: '' });
        try {
            const res = await api.put('/users/profile', formData);
            // Update auth context state with new user info
            if (res.data.data) {
                login(res.data.data, localStorage.getItem('token'));
            }
            setMessage({ text: 'Settings updated successfully', type: 'success' });
        } catch (err) {
            console.error(err);
            setMessage({ text: err.response?.data?.message || 'Failed to update settings', type: 'error' });
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <div className="flex h-full items-center justify-center"><Loader2 className="animate-spin h-8 w-8 text-blue-500" /></div>;

    return (
        <div className="max-w-4xl mx-auto p-6">
            <h1 className="text-2xl font-bold text-gray-800 mb-6">Company Settings</h1>

            {message.text && (
                <div className={`mb-6 p-4 rounded-lg ${message.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
                    {message.text}
                </div>
            )}

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <form onSubmit={handleSave} className="p-6 md:p-8 space-y-8">
                    {/* General Settings */}
                    <div>
                        <h2 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-4">General</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors outline-none"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Base Currency</label>
                                <select
                                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors outline-none"
                                    value={formData.baseCurrency}
                                    onChange={(e) => setFormData({ ...formData, baseCurrency: e.target.value })}
                                >
                                    <option value="USD">USD ($)</option>
                                    <option value="EUR">EUR (€)</option>
                                    <option value="GBP">GBP (£)</option>
                                    <option value="INR">INR (₹)</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* PDF Settings */}
                    <div>
                        <h2 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-4">Invoice PDF Styling</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Theme Color</label>
                                <div className="flex items-center space-x-3">
                                    <input
                                        type="color"
                                        className="h-10 w-10 rounded cursor-pointer border-0 p-0"
                                        value={formData.themeColor}
                                        onChange={(e) => setFormData({ ...formData, themeColor: e.target.value })}
                                    />
                                    <input
                                        type="text"
                                        className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors outline-none font-mono"
                                        value={formData.themeColor}
                                        onChange={(e) => setFormData({ ...formData, themeColor: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Template Style</label>
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, templateType: 'standard' })}
                                        className={`px-4 py-3 rounded-lg border-2 text-sm font-medium transition-all ${formData.templateType === 'standard' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'}`}
                                    >
                                        Standard Layout
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, templateType: 'modern' })}
                                        className={`px-4 py-3 rounded-lg border-2 text-sm font-medium transition-all ${formData.templateType === 'modern' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'}`}
                                    >
                                        Modern Layout
                                    </button>
                                </div>
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Default Language</label>
                                <select
                                    className="w-full md:w-1/2 px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors outline-none"
                                    value={formData.language}
                                    onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                                >
                                    <option value="en">English</option>
                                    <option value="es">Spanish</option>
                                    <option value="fr">French</option>
                                    <option value="de">German</option>
                                </select>
                                <p className="text-xs text-gray-500 mt-1">This sets the default UI language on PDFs. Customers can override this in their profile.</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end pt-4 border-t">
                        <button
                            type="submit"
                            disabled={saving}
                            className="flex items-center space-x-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {saving ? <Loader2 className="animate-spin h-5 w-5" /> : <Save className="h-5 w-5" />}
                            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Settings;
