import React, { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import api from '../../services/api';
import { Loader2 } from 'lucide-react';

const PortalStatement = () => {
    const { token } = useOutletContext();
    const [statement, setStatement] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchStatement();
    }, [token]);

    const fetchStatement = async () => {
        try {
            const res = await api.get(`/portal/${token}/statement`);
            setStatement(res.data.data);
        } catch (err) {
            console.error(err);
            setError('Failed to load statement. Magic link may be expired.');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin h-8 w-8 text-blue-500" /></div>;
    if (error) return <div className="bg-red-50 text-red-700 p-6 rounded-lg text-center">{error}</div>;
    if (!statement) return null;

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 md:p-8">
                <h2 className="text-xl font-bold text-gray-800 mb-6 border-b pb-4">Account Statement</h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-blue-50 rounded-lg p-6 border border-blue-100">
                        <p className="text-sm font-medium text-blue-600 mb-1">Total Invoiced</p>
                        <p className="text-3xl font-bold text-gray-900">${statement.totalInvoiced.toFixed(2)}</p>
                    </div>
                    <div className="bg-green-50 rounded-lg p-6 border border-green-100">
                        <p className="text-sm font-medium text-green-600 mb-1">Total Paid</p>
                        <p className="text-3xl font-bold text-gray-900">${statement.totalPaid.toFixed(2)}</p>
                    </div>
                    <div className="bg-yellow-50 rounded-lg p-6 border border-yellow-100">
                        <p className="text-sm font-medium text-yellow-600 mb-1">Outstanding Balance</p>
                        <p className="text-3xl font-bold text-gray-900">${statement.balance.toFixed(2)}</p>
                    </div>
                </div>

                <div className="text-sm text-gray-500 bg-gray-50 p-4 rounded-lg">
                    This statement reflects your current standing based on all issued invoices and received payments up to the current date. Please review the 'My Invoices' tab for a detailed breakdown of individual transactions.
                </div>
            </div>
        </div>
    );
};

export default PortalStatement;
