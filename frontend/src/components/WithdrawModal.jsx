import React, { useState } from 'react';
import { X, AlertTriangle, Loader2, Check, ArrowRight, Wallet } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { walletAPI } from '../api/api';
import toast from 'react-hot-toast';

const NETWORK_FEES = { BTC: 0.00005, ETH: 0.002, USDT: 1.5 };

const WithdrawModal = ({ isOpen, onClose, currency: initCurrency = 'BTC', balances = {}, onSuccess }) => {
    const [currency, setCurrency] = useState(initCurrency);
    const [mode, setMode] = useState(initCurrency === 'INR' ? 'inr' : 'crypto');
    const [amount, setAmount] = useState('');
    const [address, setAddress] = useState('');
    const [bankName, setBankName] = useState('');
    const [accountNo, setAccountNo] = useState('');
    const [ifsc, setIfsc] = useState('');
    const [step, setStep] = useState(1); // 1=form, 2=confirm, 3=status
    const [processing, setProcessing] = useState(false);
    const [txStatus, setTxStatus] = useState('pending');

    const resetState = () => {
        setStep(1);
        setAmount('');
        setAddress('');
        setTxStatus('pending');
    };

    const handleCurrencyChange = (c) => {
        setCurrency(c);
        setMode(c === 'INR' ? 'inr' : 'crypto');
        resetState();
    };

    const fee = NETWORK_FEES[currency] || 0;
    const balance = balances[currency] || 0;
    const amtNum = Number(amount) || 0;
    const totalDeduct = mode === 'crypto' ? amtNum + fee : amtNum;

    const validateAndProceed = () => {
        if (!amount || amtNum <= 0) { toast.error('Enter a valid amount'); return; }
        if (totalDeduct > balance) { toast.error(`Insufficient ${currency} balance`); return; }
        if (mode === 'crypto' && !address.trim()) { toast.error('Enter recipient address'); return; }
        if (mode === 'inr' && (!bankName || !accountNo)) { toast.error('Enter bank details'); return; }
        setStep(2);
    };

    const handleWithdraw = async () => {
        setProcessing(true);
        try {
            await walletAPI.withdraw({ currency, amount: amtNum });
            setStep(3);
            setTxStatus('pending');
            toast('Withdraw pending...', { icon: '⏳' });

            const delay = mode === 'inr' ? 3000 : 5000;
            setTimeout(() => {
                setTxStatus('confirmed');
                toast.success('Withdraw confirmed!');
                onSuccess?.();
            }, delay);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Withdraw failed');
            setStep(1);
        } finally {
            setProcessing(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                        onClick={onClose}
                    />
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2, ease: 'easeOut' }}
                        className="relative bg-white dark:bg-[#1E2329] rounded-xl shadow-2xl w-full max-w-md mx-4 overflow-hidden"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-5 py-4 border-b border-[#EFF2F5] dark:border-[#1F2937]">
                            <h2 className="text-lg font-bold text-text-primary">
                                {step === 1 ? 'Withdraw' : step === 2 ? 'Confirm Withdrawal' : 'Status'}
                            </h2>
                            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
                                <X className="w-4 h-4 text-text-tertiary" />
                            </button>
                        </div>

                        {/* Step 1: Form */}
                        {step === 1 && (
                            <div className="p-5 space-y-4">
                                {/* Currency */}
                                <div>
                                    <label className="block text-xs font-medium text-text-secondary mb-1.5">Asset</label>
                                    <div className="grid grid-cols-4 gap-1.5">
                                        {['BTC', 'ETH', 'USDT', 'INR'].map(c => (
                                            <button
                                                key={c}
                                                onClick={() => handleCurrencyChange(c)}
                                                className={`py-2 rounded-lg text-xs font-semibold border transition-colors ${currency === c
                                                    ? 'border-down text-down bg-down-light'
                                                    : 'bg-white text-text-primary border-[#EFF2F5] hover:bg-[#F8FAFD]'
                                                    }`}
                                            >
                                                {c}
                                            </button>
                                        ))}
                                    </div>
                                    <p className="text-[10px] text-text-tertiary mt-1">
                                        Available: {balance.toLocaleString(undefined, { maximumFractionDigits: 8 })} {currency}
                                    </p>
                                </div>

                                {/* Crypto Address */}
                                {mode === 'crypto' && (
                                    <div>
                                        <label className="block text-xs font-medium text-text-secondary mb-1.5">Recipient Address</label>
                                        <input
                                            type="text"
                                            value={address}
                                            onChange={(e) => setAddress(e.target.value)}
                                            className="input font-mono text-xs"
                                            placeholder={`Enter ${currency} wallet address`}
                                        />
                                    </div>
                                )}

                                {/* INR Bank Details */}
                                {mode === 'inr' && (
                                    <div className="space-y-3">
                                        <div>
                                            <label className="block text-xs font-medium text-text-secondary mb-1">Bank Name</label>
                                            <input type="text" value={bankName} onChange={(e) => setBankName(e.target.value)} className="input" placeholder="e.g. State Bank of India" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-text-secondary mb-1">Account Number</label>
                                            <input type="text" value={accountNo} onChange={(e) => setAccountNo(e.target.value)} className="input font-mono" placeholder="Account number" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-text-secondary mb-1">IFSC Code</label>
                                            <input type="text" value={ifsc} onChange={(e) => setIfsc(e.target.value)} className="input font-mono" placeholder="SBIN0001234" />
                                        </div>
                                    </div>
                                )}

                                {/* Amount */}
                                <div>
                                    <label className="block text-xs font-medium text-text-secondary mb-1.5">Amount</label>
                                    <input
                                        type="number"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        className="input text-lg font-semibold"
                                        placeholder="0.00"
                                        step="any"
                                        min="0"
                                    />
                                    <button
                                        onClick={() => setAmount((balance - (mode === 'crypto' ? fee : 0)).toString())}
                                        className="text-[10px] text-primary-500 font-medium mt-1 hover:text-primary-600"
                                    >
                                        Use Max
                                    </button>
                                </div>

                                {/* Fee Preview */}
                                {mode === 'crypto' && (
                                    <div className="bg-[#F8FAFD] rounded-lg p-3 border border-[#EFF2F5] space-y-1.5 text-xs">
                                        <div className="flex justify-between">
                                            <span className="text-text-secondary">Network Fee</span>
                                            <span className="text-text-primary font-medium">{fee} {currency}</span>
                                        </div>
                                        <div className="flex justify-between pt-1.5 border-t border-[#EFF2F5]">
                                            <span className="text-text-primary font-semibold">Total Deducted</span>
                                            <span className="text-text-primary font-bold">{totalDeduct.toFixed(8)} {currency}</span>
                                        </div>
                                    </div>
                                )}

                                <button
                                    onClick={validateAndProceed}
                                    className="w-full py-2.5 rounded-lg text-sm font-semibold border-2 border-down text-down hover:bg-down hover:text-white transition-colors flex items-center justify-center gap-2"
                                >
                                    Review Withdrawal <ArrowRight className="w-4 h-4" />
                                </button>
                            </div>
                        )}

                        {/* Step 2: Confirmation */}
                        {step === 2 && (
                            <div className="p-5 space-y-4">
                                <div className="bg-[#F8FAFD] rounded-lg p-4 border border-[#EFF2F5] space-y-2.5 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-text-secondary">Withdrawing</span>
                                        <span className="text-text-primary font-bold text-lg">{amount} {currency}</span>
                                    </div>
                                    {mode === 'crypto' && (
                                        <div className="flex justify-between">
                                            <span className="text-text-secondary">To</span>
                                            <span className="text-text-primary font-mono text-xs truncate max-w-[200px]">{address}</span>
                                        </div>
                                    )}
                                    {mode === 'inr' && (
                                        <div className="flex justify-between">
                                            <span className="text-text-secondary">Bank</span>
                                            <span className="text-text-primary">{bankName} - {accountNo}</span>
                                        </div>
                                    )}
                                    {mode === 'crypto' && (
                                        <div className="flex justify-between">
                                            <span className="text-text-secondary">Fee</span>
                                            <span className="text-text-primary">{fee} {currency}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Warning */}
                                <div className="flex items-start gap-2 p-3 bg-down-light rounded-lg border border-red-200">
                                    <AlertTriangle className="w-4 h-4 text-down mt-0.5 shrink-0" />
                                    <p className="text-xs text-red-800">
                                        This transaction is irreversible. Please verify all details before confirming.
                                    </p>
                                </div>

                                <div className="flex gap-2">
                                    <button onClick={() => setStep(1)} className="btn-secondary flex-1">Back</button>
                                    <button
                                        onClick={handleWithdraw}
                                        disabled={processing}
                                        className="flex-1 py-2.5 rounded-lg text-sm font-semibold bg-down text-white hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
                                    >
                                        {processing ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending...</> : 'Confirm Withdraw'}
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Step 3: Status */}
                        {step === 3 && (
                            <div className="p-5">
                                {txStatus === 'pending' && (
                                    <div className="flex items-center gap-3 p-4 bg-amber-50 rounded-lg border border-amber-200 mb-4">
                                        <Loader2 className="w-5 h-5 text-amber-600 animate-spin" />
                                        <div>
                                            <p className="text-sm font-semibold text-amber-800">Withdrawal Pending</p>
                                            <p className="text-xs text-amber-700">Processing on the network...</p>
                                        </div>
                                    </div>
                                )}
                                {txStatus === 'confirmed' && (
                                    <div className="flex items-center gap-3 p-4 bg-up-light rounded-lg border border-green-200 mb-4">
                                        <div className="w-8 h-8 bg-up rounded-full flex items-center justify-center">
                                            <Check className="w-4 h-4 text-white" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-green-800">Withdrawal Confirmed</p>
                                            <p className="text-xs text-green-700">{amount} {currency} sent successfully</p>
                                        </div>
                                    </div>
                                )}
                                <button onClick={onClose} className="btn-primary w-full">
                                    {txStatus === 'confirmed' ? 'Done' : 'Close'}
                                </button>
                            </div>
                        )}
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default WithdrawModal;
