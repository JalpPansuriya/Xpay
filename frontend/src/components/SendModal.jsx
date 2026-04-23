import React, { useState, useEffect } from 'react';
import { X, Send as SendIcon, User, ArrowRight, Check, Loader2, AlertCircle } from 'lucide-react';
import { transactionAPI, walletAPI } from '../api/api';
import toast from 'react-hot-toast';

const SendModal = ({ isOpen, onClose }) => {
    const [step, setStep] = useState(1); // 1 = form, 2 = confirm, 3 = pending/done
    const [balances, setBalances] = useState({});
    const [toEmail, setToEmail] = useState('');
    const [amount, setAmount] = useState('');
    const [currency, setCurrency] = useState('USDT');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [txStatus, setTxStatus] = useState('pending'); // pending | confirmed

    useEffect(() => {
        if (isOpen) {
            loadBalances();
            setStep(1);
            setToEmail('');
            setAmount('');
            setCurrency('USDT');
            setDescription('');
            setTxStatus('pending');
        }
    }, [isOpen]);

    const loadBalances = async () => {
        try {
            const res = await walletAPI.getBalance();
            setBalances(res.data.balances);
        } catch (err) {
            // silent
        }
    };

    const handleConfirm = async () => {
        setLoading(true);
        try {
            await transactionAPI.send({
                toEmail,
                amount: parseFloat(amount),
                currency,
                description,
            });
            setStep(3);
            setTxStatus('pending');

            // Auto-confirm after 5 seconds
            setTimeout(() => {
                setTxStatus('confirmed');
            }, 5000);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Transaction failed');
            setStep(1);
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    const quickAmounts = [100, 500, 1000, 5000];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

            {/* Modal */}
            <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between px-5 py-4 border-b border-[#EFF2F5]">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center">
                            <SendIcon className="w-4 h-4 text-primary-500" />
                        </div>
                        <h2 className="text-lg font-bold text-text-primary">
                            {step === 1 ? 'Send Crypto' : step === 2 ? 'Confirm Transaction' : 'Transaction Status'}
                        </h2>
                    </div>
                    <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
                        <X className="w-4 h-4 text-text-tertiary" />
                    </button>
                </div>

                {/* Step 1: Form */}
                {step === 1 && (
                    <div className="p-5 space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-text-primary mb-1.5">Recipient</label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
                                <input
                                    type="email"
                                    value={toEmail}
                                    onChange={(e) => setToEmail(e.target.value)}
                                    className="input pl-9"
                                    placeholder="recipient@example.com"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-text-primary mb-1.5">Currency</label>
                            <div className="grid grid-cols-4 gap-2">
                                {['BTC', 'ETH', 'USDT', 'INR'].map((curr) => (
                                    <button
                                        key={curr}
                                        onClick={() => setCurrency(curr)}
                                        className={`py-2 rounded-lg font-semibold text-sm transition-colors border ${currency === curr
                                                ? 'bg-primary-500 text-white border-primary-500'
                                                : 'bg-white text-text-primary border-[#EFF2F5] hover:bg-[#F8FAFD]'
                                            }`}
                                    >
                                        {curr}
                                    </button>
                                ))}
                            </div>
                            <p className="text-xs text-text-tertiary mt-1.5">
                                Available: {balances[currency]?.toLocaleString(undefined, { maximumFractionDigits: 8 }) || '0'} {currency}
                            </p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-text-primary mb-1.5">Amount</label>
                            <input
                                type="number"
                                step="any"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                className="input text-xl font-semibold"
                                placeholder="0.00"
                            />
                            {currency === 'USDT' && (
                                <div className="grid grid-cols-4 gap-2 mt-2">
                                    {quickAmounts.map((q) => (
                                        <button
                                            key={q}
                                            onClick={() => setAmount(q.toString())}
                                            className="py-1.5 rounded-lg text-xs font-medium border border-[#EFF2F5] hover:bg-[#F8FAFD] transition-colors"
                                        >
                                            {q}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-text-primary mb-1.5">Note (optional)</label>
                            <input
                                type="text"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                className="input"
                                placeholder="What's this for?"
                            />
                        </div>

                        <button
                            onClick={() => {
                                if (!toEmail || !amount || Number(amount) <= 0) {
                                    toast.error('Fill in all required fields');
                                    return;
                                }
                                setStep(2);
                            }}
                            className="btn-primary w-full py-2.5 flex items-center justify-center gap-2"
                        >
                            Review Transaction <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                )}

                {/* Step 2: Confirm */}
                {step === 2 && (
                    <div className="p-5 space-y-4">
                        <div className="bg-[#F8FAFD] rounded-lg p-4 space-y-3 border border-[#EFF2F5]">
                            <div className="flex justify-between text-sm">
                                <span className="text-text-secondary">Sending</span>
                                <span className="font-bold text-text-primary tabular-nums text-lg">{amount} {currency}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="text-text-secondary">To</span>
                                <span className="font-medium text-text-primary">{toEmail}</span>
                            </div>
                            {description && (
                                <div className="flex justify-between text-sm">
                                    <span className="text-text-secondary">Note</span>
                                    <span className="text-text-primary">{description}</span>
                                </div>
                            )}
                            <div className="pt-2 border-t border-[#EFF2F5] flex justify-between text-sm">
                                <span className="text-text-secondary">Fee</span>
                                <span className="font-medium text-up">Free</span>
                            </div>
                            <div className="flex justify-between text-sm">
                                <span className="font-semibold text-text-primary">Total</span>
                                <span className="font-bold text-text-primary tabular-nums">{amount} {currency}</span>
                            </div>
                        </div>

                        <div className="flex items-start gap-2 p-3 bg-amber-50 rounded-lg border border-amber-200">
                            <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                            <p className="text-xs text-amber-800">
                                Please verify all details before confirming. Transactions cannot be reversed.
                            </p>
                        </div>

                        <div className="flex gap-2">
                            <button
                                onClick={() => setStep(1)}
                                className="btn-secondary flex-1"
                            >
                                Back
                            </button>
                            <button
                                onClick={handleConfirm}
                                disabled={loading}
                                className="btn-primary flex-1 flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    <><Loader2 className="w-4 h-4 animate-spin" /> Sending...</>
                                ) : (
                                    <>Confirm & Send</>
                                )}
                            </button>
                        </div>
                    </div>
                )}

                {/* Step 3: Status */}
                {step === 3 && (
                    <div className="p-5">
                        {/* Pending Banner */}
                        {txStatus === 'pending' && (
                            <div className="flex items-center gap-3 p-4 bg-amber-50 rounded-lg border border-amber-200 mb-4">
                                <Loader2 className="w-5 h-5 text-amber-600 animate-spin" />
                                <div>
                                    <p className="text-sm font-semibold text-amber-800">Transaction Pending</p>
                                    <p className="text-xs text-amber-700">Confirming on the network...</p>
                                </div>
                            </div>
                        )}

                        {/* Confirmed Banner */}
                        {txStatus === 'confirmed' && (
                            <div className="flex items-center gap-3 p-4 bg-up-light rounded-lg border border-green-200 mb-4">
                                <div className="w-8 h-8 bg-up rounded-full flex items-center justify-center">
                                    <Check className="w-4 h-4 text-white" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-green-800">Transaction Confirmed</p>
                                    <p className="text-xs text-green-700">Successfully sent {amount} {currency}</p>
                                </div>
                            </div>
                        )}

                        <div className="bg-[#F8FAFD] rounded-lg p-4 space-y-2 text-sm border border-[#EFF2F5]">
                            <div className="flex justify-between">
                                <span className="text-text-secondary">Amount</span>
                                <span className="font-semibold text-text-primary">{amount} {currency}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-text-secondary">To</span>
                                <span className="font-medium text-text-primary">{toEmail}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-text-secondary">Status</span>
                                <span className={txStatus === 'confirmed' ? 'badge-success' : 'badge-warning'}>{txStatus}</span>
                            </div>
                        </div>

                        <button
                            onClick={onClose}
                            className="btn-primary w-full mt-4"
                        >
                            {txStatus === 'confirmed' ? 'Done' : 'Close'}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SendModal;
