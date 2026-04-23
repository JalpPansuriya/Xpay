import React, { useState, useEffect, useCallback } from 'react';
import { X, Copy, Check, Loader2, CreditCard, Building2, Smartphone, Clock, ArrowRight, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { transactionAPI } from '../api/api';
import toast from 'react-hot-toast';

const MOCK_ADDRESSES = {
    BTC: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',
    ETH: '0x742d35Cc6634C0532925a3b844Bc9e7595f2bD08',
    USDT: 'TN3W4H6rK2ce4vX9YnFQHwKENnHjoxb3m9',
};

const INR_METHODS = [
    { key: 'upi', label: 'UPI', icon: Smartphone, desc: 'Instant via UPI ID' },
    { key: 'bank', label: 'Bank Transfer', icon: Building2, desc: 'NEFT / IMPS' },
    { key: 'card', label: 'Debit Card', icon: CreditCard, desc: 'Visa / Mastercard' },
];

const EXPIRY_SECONDS = 600; // 10 minutes

const DepositModal = ({ isOpen, onClose, currency: initCurrency = 'BTC', onSuccess }) => {
    // === ALL state resets every time modal opens ===
    const [currency, setCurrency] = useState(initCurrency);
    const [mode, setMode] = useState(initCurrency === 'INR' ? 'inr' : 'crypto');
    const [amount, setAmount] = useState('');
    const [payMethod, setPayMethod] = useState('upi');
    const [step, setStep] = useState(1); // 1=form, 2=payment, 3=confirm, 4=status
    const [copied, setCopied] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [confirming, setConfirming] = useState(false);
    const [txData, setTxData] = useState(null); // { txId, address, qrValue }
    const [txStatus, setTxStatus] = useState(null); // null | 'pending' | 'confirmed'
    const [countdown, setCountdown] = useState(EXPIRY_SECONDS);

    // Reset ALL state when modal opens or closes
    useEffect(() => {
        if (isOpen) {
            setCurrency(initCurrency);
            setMode(initCurrency === 'INR' ? 'inr' : 'crypto');
            setAmount('');
            setPayMethod('upi');
            setStep(1);
            setCopied(false);
            setProcessing(false);
            setConfirming(false);
            setTxData(null);
            setTxStatus(null);
            setCountdown(EXPIRY_SECONDS);
        }
    }, [isOpen, initCurrency]);

    // Countdown timer for payment step
    useEffect(() => {
        if (step !== 2 || countdown <= 0) return;
        const timer = setInterval(() => {
            setCountdown(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    toast.error('Payment window expired');
                    setStep(1);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, [step]);

    const handleCurrencyChange = (c) => {
        setCurrency(c);
        setMode(c === 'INR' ? 'inr' : 'crypto');
        setAmount('');
        setStep(1);
        setTxData(null);
        setTxStatus(null);
    };

    const copyAddress = () => {
        navigator.clipboard.writeText(txData?.address || MOCK_ADDRESSES[currency] || '');
        setCopied(true);
        toast.success('Address copied!');
        setTimeout(() => setCopied(false), 2000);
    };

    // === GENERATE PAYMENT (Step 1 → Step 2) ===
    const handleGeneratePayment = async () => {
        if (mode === 'inr' && (!amount || Number(amount) <= 0)) {
            toast.error('Enter a valid amount');
            return;
        }

        const depositAmount = mode === 'crypto'
            ? (Number(amount) || 0.001) // default small amount for crypto
            : Number(amount);

        if (depositAmount <= 0) {
            toast.error('Enter a valid amount');
            return;
        }

        setProcessing(true);
        try {
            // Create pending transaction in backend
            const res = await transactionAPI.deposit({
                amount: depositAmount,
                currency,
                description: mode === 'inr' ? `INR Deposit via ${payMethod.toUpperCase()}` : `${currency} Deposit`
            });

            const tx = res.data.transaction;
            const address = MOCK_ADDRESSES[currency] || '';

            // Build QR value
            let qrValue;
            if (mode === 'crypto') {
                if (currency === 'BTC') qrValue = `bitcoin:${address}?amount=${depositAmount}`;
                else if (currency === 'ETH') qrValue = `ethereum:${address}?value=${depositAmount}`;
                else qrValue = `${currency.toLowerCase()}:${address}?amount=${depositAmount}`;
            } else {
                qrValue = `upi://pay?pa=xpay@upi&pn=XPay&am=${depositAmount}&cu=INR&tn=Deposit-${tx.txId}`;
            }

            setTxData({ txId: tx.txId, address, qrValue, amount: depositAmount });
            setCountdown(EXPIRY_SECONDS);
            setStep(2);
            toast('Payment details generated', { icon: '📋' });
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to create deposit');
        } finally {
            setProcessing(false);
        }
    };

    // === "I HAVE PAID" → Confirmation dialog (Step 2 → Step 3) ===
    const handleIHavePaid = () => {
        setStep(3);
    };

    // === CONFIRM PAYMENT (Step 3 → Step 4) ===
    const handleConfirm = async () => {
        if (!txData?.txId) return;
        setConfirming(true);
        try {
            await transactionAPI.confirm(txData.txId);
            setTxStatus('confirmed');
            setStep(4);
            toast.success('Deposit confirmed!');
            onSuccess?.();
        } catch (err) {
            const msg = err.response?.data?.message || 'Confirmation failed';
            toast.error(msg);
            if (msg.includes('already')) {
                // Already confirmed, just close
                setTxStatus('confirmed');
                setStep(4);
            }
        } finally {
            setConfirming(false);
        }
    };

    const formatTime = (s) => {
        const m = Math.floor(s / 60);
        const sec = s % 60;
        return `${m}:${sec.toString().padStart(2, '0')}`;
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
                        className="relative bg-white dark:bg-[#1E2329] rounded-xl shadow-2xl w-full max-w-md mx-4 overflow-hidden max-h-[90vh] overflow-y-auto"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-5 py-4 border-b border-[#EFF2F5] sticky top-0 bg-white dark:bg-[#1E2329] z-10">
                            <h2 className="text-lg font-bold text-text-primary">
                                {step === 1 ? 'Deposit' : step === 2 ? 'Complete Payment' : step === 3 ? 'Confirm Payment' : 'Status'}
                            </h2>
                            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
                                <X className="w-4 h-4 text-text-tertiary" />
                            </button>
                        </div>

                        {/* =================== STEP 1: FORM =================== */}
                        {step === 1 && (
                            <div className="p-5 space-y-4">
                                {/* Currency Selection */}
                                <div>
                                    <label className="block text-xs font-medium text-text-secondary mb-1.5">Select Currency</label>
                                    <div className="grid grid-cols-4 gap-1.5">
                                        {['BTC', 'ETH', 'USDT', 'INR'].map(c => (
                                            <button
                                                key={c}
                                                onClick={() => handleCurrencyChange(c)}
                                                className={`py-2 rounded-lg text-xs font-semibold border transition-colors ${currency === c
                                                    ? 'bg-primary-500 text-white border-primary-500'
                                                    : 'bg-white text-text-primary border-[#EFF2F5] hover:bg-[#F8FAFD]'
                                                    }`}
                                            >
                                                {c}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Amount Input */}
                                <div>
                                    <label className="block text-xs font-medium text-text-secondary mb-1.5">
                                        Amount {mode === 'inr' ? '(₹)' : `(${currency})`}
                                    </label>
                                    <input
                                        type="number"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        className="input text-lg font-semibold"
                                        placeholder="0.00"
                                        step="any"
                                        min="0"
                                    />
                                    {mode === 'inr' && (
                                        <div className="grid grid-cols-4 gap-1.5 mt-2">
                                            {[500, 1000, 5000, 10000].map(q => (
                                                <button
                                                    key={q}
                                                    onClick={() => setAmount(q.toString())}
                                                    className="py-1.5 rounded-lg text-xs font-medium border border-[#EFF2F5] hover:bg-[#F8FAFD] transition-colors"
                                                >
                                                    ₹{q.toLocaleString()}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* INR Payment Method */}
                                {mode === 'inr' && (
                                    <div>
                                        <label className="block text-xs font-medium text-text-secondary mb-1.5">Payment Method</label>
                                        <div className="space-y-1.5">
                                            {INR_METHODS.map(m => (
                                                <button
                                                    key={m.key}
                                                    onClick={() => setPayMethod(m.key)}
                                                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg border transition-colors ${payMethod === m.key
                                                        ? 'border-primary-500 bg-primary-50'
                                                        : 'border-[#EFF2F5] hover:bg-[#F8FAFD]'
                                                        }`}
                                                >
                                                    <m.icon className={`w-4 h-4 ${payMethod === m.key ? 'text-primary-500' : 'text-text-tertiary'}`} />
                                                    <div className="text-left">
                                                        <p className="text-sm font-medium text-text-primary">{m.label}</p>
                                                        <p className="text-[10px] text-text-tertiary">{m.desc}</p>
                                                    </div>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                <button
                                    onClick={handleGeneratePayment}
                                    disabled={processing}
                                    className="btn-primary w-full py-2.5 flex items-center justify-center gap-2"
                                >
                                    {processing
                                        ? <><Loader2 className="w-4 h-4 animate-spin" /> Creating...</>
                                        : <>Generate Payment <ArrowRight className="w-4 h-4" /></>
                                    }
                                </button>
                            </div>
                        )}

                        {/* =================== STEP 2: PAYMENT DETAILS =================== */}
                        {step === 2 && txData && (
                            <div className="p-5 space-y-4">
                                {/* Timer + TxID */}
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-1.5 text-xs text-text-secondary">
                                        <span className="font-mono text-text-tertiary">ID: {txData.txId}</span>
                                    </div>
                                    <div className={`flex items-center gap-1 text-xs font-semibold ${countdown < 60 ? 'text-down' : 'text-amber-600'}`}>
                                        <Clock className="w-3.5 h-3.5" />
                                        {formatTime(countdown)}
                                    </div>
                                </div>

                                {/* Amount display */}
                                <div className="text-center bg-[#F8FAFD] rounded-lg py-3 border border-[#EFF2F5]">
                                    <p className="text-xs text-text-secondary">Amount to send</p>
                                    <p className="text-2xl font-bold text-text-primary tabular-nums mt-0.5">
                                        {mode === 'inr' ? '₹' : ''}{txData.amount} {mode !== 'inr' ? currency : ''}
                                    </p>
                                </div>

                                {/* QR Code */}
                                <div className="flex justify-center">
                                    <div className="bg-white p-3 rounded-xl border border-[#EFF2F5] shadow-sm">
                                        <QRCodeSVG
                                            value={txData.qrValue}
                                            size={160}
                                            level="M"
                                            bgColor="#FFFFFF"
                                            fgColor="#222531"
                                            includeMargin={false}
                                        />
                                    </div>
                                </div>

                                {/* Address (crypto only) */}
                                {mode === 'crypto' && (
                                    <div className="bg-[#F8FAFD] rounded-lg p-3 border border-[#EFF2F5]">
                                        <p className="text-[10px] text-text-tertiary mb-1.5">Send {currency} to:</p>
                                        <div className="flex items-center gap-2">
                                            <code className="flex-1 text-[11px] font-mono text-text-primary bg-white px-2 py-1.5 rounded border border-[#EFF2F5] break-all">
                                                {txData.address}
                                            </code>
                                            <button
                                                onClick={copyAddress}
                                                className="shrink-0 p-2 rounded-lg border border-[#EFF2F5] hover:bg-gray-100 transition-colors"
                                            >
                                                {copied ? <Check className="w-3.5 h-3.5 text-up" /> : <Copy className="w-3.5 h-3.5 text-text-tertiary" />}
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* UPI ID (INR only) */}
                                {mode === 'inr' && (
                                    <div className="bg-[#F8FAFD] rounded-lg p-3 border border-[#EFF2F5]">
                                        <p className="text-[10px] text-text-tertiary mb-1">UPI ID:</p>
                                        <div className="flex items-center gap-2">
                                            <code className="flex-1 text-sm font-mono text-text-primary">xpay@upi</code>
                                            <button
                                                onClick={() => {
                                                    navigator.clipboard.writeText('xpay@upi');
                                                    toast.success('UPI ID copied!');
                                                }}
                                                className="shrink-0 p-1.5 rounded-lg border border-[#EFF2F5] hover:bg-gray-100 transition-colors"
                                            >
                                                <Copy className="w-3 h-3 text-text-tertiary" />
                                            </button>
                                        </div>
                                    </div>
                                )}

                                <p className="text-[10px] text-text-tertiary text-center">
                                    {mode === 'crypto'
                                        ? `Only send ${currency} to this address. Incorrect transfers cannot be recovered.`
                                        : 'Scan the QR code or use the UPI ID above to complete payment.'
                                    }
                                </p>

                                <button
                                    onClick={handleIHavePaid}
                                    className="btn-primary w-full py-2.5"
                                >
                                    I Have Paid
                                </button>
                            </div>
                        )}

                        {/* =================== STEP 3: CONFIRMATION =================== */}
                        {step === 3 && (
                            <div className="p-5 space-y-4">
                                <div className="flex items-start gap-2 p-3.5 bg-amber-50 rounded-lg border border-amber-200">
                                    <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                                    <div>
                                        <p className="text-sm font-semibold text-amber-800">Are you sure?</p>
                                        <p className="text-xs text-amber-700 mt-0.5">
                                            Please confirm that you have completed the payment of{' '}
                                            <strong>{mode === 'inr' ? '₹' : ''}{txData?.amount} {mode !== 'inr' ? currency : ''}</strong>.
                                            Your balance will be updated after verification.
                                        </p>
                                    </div>
                                </div>

                                <div className="bg-[#F8FAFD] rounded-lg p-3 border border-[#EFF2F5] text-xs space-y-1.5">
                                    <div className="flex justify-between">
                                        <span className="text-text-secondary">Transaction ID</span>
                                        <span className="text-text-primary font-mono">{txData?.txId}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-text-secondary">Amount</span>
                                        <span className="text-text-primary font-semibold">{mode === 'inr' ? '₹' : ''}{txData?.amount} {mode !== 'inr' ? currency : ''}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-text-secondary">Currency</span>
                                        <span className="text-text-primary">{currency}</span>
                                    </div>
                                </div>

                                <div className="flex gap-2">
                                    <button onClick={() => setStep(2)} className="btn-secondary flex-1">Back</button>
                                    <button
                                        onClick={handleConfirm}
                                        disabled={confirming}
                                        className="btn-primary flex-1 flex items-center justify-center gap-2"
                                    >
                                        {confirming ? <><Loader2 className="w-4 h-4 animate-spin" /> Confirming...</> : 'Confirm Payment'}
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* =================== STEP 4: STATUS =================== */}
                        {step === 4 && (
                            <div className="p-5">
                                <div className="flex items-center gap-3 p-4 bg-up-light rounded-lg border border-green-200 mb-4">
                                    <div className="w-9 h-9 bg-up rounded-full flex items-center justify-center">
                                        <Check className="w-5 h-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-green-800">Deposit Confirmed</p>
                                        <p className="text-xs text-green-700">
                                            {mode === 'inr' ? '₹' : ''}{txData?.amount} {mode !== 'inr' ? currency : ''} added to your wallet
                                        </p>
                                        <p className="text-[10px] text-green-600 font-mono mt-0.5">ID: {txData?.txId}</p>
                                    </div>
                                </div>
                                <button onClick={onClose} className="btn-primary w-full">Done</button>
                            </div>
                        )}
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default DepositModal;
