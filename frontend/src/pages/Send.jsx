import React, { useState, useEffect } from 'react';
import { Send as SendIcon, User, ArrowRight } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { transactionAPI, walletAPI } from '../api/api';
import toast from 'react-hot-toast';

const Send = () => {
  const [balances, setBalances] = useState({});
  const [toEmail, setToEmail] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('USDT');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadBalances();
  }, []);

  const loadBalances = async () => {
    try {
      const response = await walletAPI.getBalance();
      setBalances(response.data.balances);
    } catch (error) {
      toast.error('Failed to load balances');
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await transactionAPI.send({ toEmail, amount: parseFloat(amount), currency, description });
      toast.success('Transaction sent successfully!');
      setToEmail('');
      setAmount('');
      setDescription('');
      setTimeout(() => loadBalances(), 1000);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Transaction failed');
    } finally {
      setLoading(false);
    }
  };

  const quickAmounts = [100, 500, 1000, 5000];

  return (
    <DashboardLayout>
      <div className="max-w-xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-text-primary">Send Crypto</h1>
          <p className="text-sm text-text-secondary mt-1">Transfer funds to another XPay user</p>
        </div>

        <div className="card">
          <form onSubmit={handleSend} className="space-y-5">
            {/* Recipient */}
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1.5">Recipient Email</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
                <input
                  type="email"
                  value={toEmail}
                  onChange={(e) => setToEmail(e.target.value)}
                  className="input pl-9"
                  placeholder="recipient@example.com"
                  required
                />
              </div>
            </div>

            {/* Currency Selection */}
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1.5">Currency</label>
              <div className="grid grid-cols-4 gap-2">
                {['BTC', 'ETH', 'USDT', 'INR'].map((curr) => (
                  <button
                    key={curr}
                    type="button"
                    onClick={() => setCurrency(curr)}
                    className={`py-2.5 rounded-lg font-semibold text-sm transition-colors border ${currency === curr
                        ? 'bg-primary-500 text-white border-primary-500'
                        : 'bg-white text-text-primary border-border hover:bg-surface-light'
                      }`}
                  >
                    {curr}
                  </button>
                ))}
              </div>
              <p className="text-xs text-text-secondary mt-1.5">
                Available: {balances[currency]?.toLocaleString(undefined, { maximumFractionDigits: 8 }) || '0'} {currency}
              </p>
            </div>

            {/* Amount */}
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1.5">Amount</label>
              <input
                type="number"
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="input text-xl font-semibold"
                placeholder="0.00"
                required
              />
              {currency === 'USDT' && (
                <div className="grid grid-cols-4 gap-2 mt-2">
                  {quickAmounts.map((quick) => (
                    <button
                      key={quick}
                      type="button"
                      onClick={() => setAmount(quick.toString())}
                      className="py-1.5 rounded-lg text-xs font-medium border border-border hover:bg-surface-light transition-colors"
                    >
                      {quick}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-text-primary mb-1.5">Description (Optional)</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="input"
                placeholder="What's this for?"
              />
            </div>

            {/* Summary */}
            <div className="bg-surface-light rounded-lg p-4 space-y-2 text-sm border border-border">
              <div className="flex justify-between">
                <span className="text-text-secondary">You're sending</span>
                <span className="font-semibold text-text-primary tabular-nums">{amount || '0'} {currency}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-secondary">To</span>
                <span className="font-medium text-text-primary">{toEmail || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-secondary">Fee</span>
                <span className="font-medium text-up">Free</span>
              </div>
              <div className="pt-2 border-t border-border flex justify-between">
                <span className="font-semibold text-text-primary">Total</span>
                <span className="font-bold text-text-primary tabular-nums">{amount || '0'} {currency}</span>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 text-base py-3"
            >
              {loading ? 'Sending...' : (
                <>
                  Send Now
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Send;
