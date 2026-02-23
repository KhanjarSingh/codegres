import { useOutletContext } from 'react-router-dom';
import api from '../../services/api';
import { Loader2 } from 'lucide-react';
import PaymentModal from '../../components/PaymentModal';

const PortalInvoices = () => {
    const { token } = useOutletContext();
    const [invoices, setInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [payingInvoice, setPayingInvoice] = useState(null);

    useEffect(() => {
        fetchInvoices();
    }, [token]);

    const fetchInvoices = async () => {
        try {
            const res = await api.get(`/portal/${token}/invoices`);
            setInvoices(res.data.data);
        } catch (err) {
            console.error(err);
            setError('Failed to load invoices. Magic link may be expired.');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin h-8 w-8 text-blue-500" /></div>;
    if (error) return <div className="bg-red-50 text-red-700 p-6 rounded-lg text-center">{error}</div>;

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                <h2 className="text-lg font-bold text-gray-800">My Invoices</h2>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-white border-b border-gray-100 text-gray-500 text-sm uppercase">
                            <th className="px-6 py-4 font-medium">Invoice #</th>
                            <th className="px-6 py-4 font-medium">Date</th>
                            <th className="px-6 py-4 font-medium">Amount</th>
                            <th className="px-6 py-4 font-medium">Status</th>
                            <th className="px-6 py-4 font-medium text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {invoices.length === 0 ? (
                            <tr><td colSpan="5" className="px-6 py-8 text-center text-gray-500">No invoices found.</td></tr>
                        ) : (
                            invoices.map((i) => (
                                <tr key={i.id} className="hover:bg-gray-50 transition-colors">
                                    <td className="px-6 py-4 font-medium text-gray-900">{i.invoiceNumber}</td>
                                    <td className="px-6 py-4 text-gray-600">{new Date(i.issueDate).toLocaleDateString()}</td>
                                    <td className="px-6 py-4 text-gray-900 font-semibold">{i.currency} {i.totalAmount}</td>
                                    <td className="px-6 py-4">
                                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${i.status === 'PAID' ? 'bg-green-100 text-green-700' :
                                            i.status === 'OVERDUE' ? 'bg-red-100 text-red-700' :
                                                'bg-yellow-100 text-yellow-700'
                                            }`}>
                                            {i.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right space-x-3">
                                        <a href={`http://localhost:3000/api/invoices/${i.id}/pdf`} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                                            PDF
                                        </a>
                                        {i.status !== 'PAID' && (
                                            <button
                                                onClick={() => setPayingInvoice(i)}
                                                className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
                                            >
                                                Pay Now
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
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

export default PortalInvoices;
