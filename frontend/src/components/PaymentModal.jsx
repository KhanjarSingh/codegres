import React, { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { X, CreditCard, Loader2 } from 'lucide-react';
import api from '../services/api';

// Use a real test key in development, or keep a fallback placeholder for styling.
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || 'pk_test_placeholder_key');

const StripeCheckoutForm = ({ clientSecret, invoice, onSuccess, onError }) => {
    const stripe = useStripe();
    const elements = useElements();
    const [processing, setProcessing] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!stripe || !elements || !clientSecret) return;

        setProcessing(true);
        const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
            payment_method: {
                card: elements.getElement(CardElement),
                billing_details: {
                    name: invoice.customer?.name,
                    email: invoice.customer?.email,
                },
            },
        });

        if (error) {
            onError(error.message);
            setProcessing(false);
        } else if (paymentIntent && paymentIntent.status === 'succeeded') {
            onSuccess(paymentIntent);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="p-4 border border-gray-200 rounded-lg bg-white">
                <CardElement options={{
                    style: { base: { fontSize: '16px', color: '#424770', '::placeholder': { color: '#aab7c4' } }, invalid: { color: '#9e2146' } }
                }} />
            </div>
            <button
                type="submit"
                disabled={!stripe || processing}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition flex items-center justify-center space-x-2 disabled:opacity-70"
            >
                {processing ? <Loader2 className="animate-spin h-5 w-5" /> : <CreditCard className="h-5 w-5" />}
                <span>{processing ? 'Processing...' : `Pay ${invoice.currency} ${invoice.totalAmount}`}</span>
            </button>
        </form>
    );
};

const PaymentModal = ({ isOpen, onClose, invoice, onPaymentComplete }) => {
    const [clientSecret, setClientSecret] = useState(null);
    const [error, setError] = useState(null);

    // If Stripe is selected, prep the intent.
    useEffect(() => {
        if (isOpen && invoice && !clientSecret) {
            const prepStripe = async () => {
                try {
                    const res = await api.post('/payments/stripe/create-intent', { invoiceId: invoice.id });
                    setClientSecret(res.data.clientSecret);
                } catch (err) {
                    setError('Failed to initialize Stripe checkout. Check API keys.');
                }
            };
            prepStripe();
        }
    }, [isOpen, invoice, clientSecret]);

    if (!isOpen || !invoice) return null;

    const handleStripeSuccess = (paymentIntent) => {
        alert('Payment successful! Invoice marked as paid.');
        onPaymentComplete();
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex flex-col items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden relative">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:bg-gray-100 p-1 rounded-md transition border-0">
                    <X size={20} />
                </button>

                <div className="px-6 py-5 border-b border-gray-100">
                    <h3 className="text-xl font-bold text-gray-800">Complete Payment</h3>
                    <p className="text-sm text-gray-500 mt-1">Invoice #{invoice.invoiceNumber}</p>
                </div>

                <div className="p-6">

                    {error && <div className="mb-4 text-sm text-red-600 bg-red-50 p-3 rounded-lg">{error}</div>}

                    {clientSecret ? (
                        <Elements stripe={stripePromise} options={{ clientSecret }}>
                            <StripeCheckoutForm clientSecret={clientSecret} invoice={invoice} onSuccess={handleStripeSuccess} onError={setError} />
                        </Elements>
                    ) : (
                        <div className="flex justify-center p-8"><Loader2 className="animate-spin h-6 w-6 text-gray-400" /></div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PaymentModal;
