import React, { useState } from 'react';
import { Copy, Download, Share2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import DashboardLayout from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Receive = () => {
  const { user } = useAuth();
  const [selectedCurrency, setSelectedCurrency] = useState('USDT');

  const currencies = [
    { symbol: 'BTC', name: 'Bitcoin' },
    { symbol: 'ETH', name: 'Ethereum' },
    { symbol: 'USDT', name: 'Tether' },
    { symbol: 'INR', name: 'Indian Rupee' },
  ];

  const mockAddress = `${selectedCurrency}_${user?.email.split('@')[0]}_${Date.now().toString(36)}`;

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  const handleDownloadQR = () => {
    const canvas = document.querySelector('canvas');
    if (canvas) {
      const url = canvas.toDataURL();
      const link = document.createElement('a');
      link.download = `xpay-${selectedCurrency}-qr.png`;
      link.href = url;
      link.click();
      toast.success('QR Code downloaded!');
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My XPay Address',
          text: `Send me ${selectedCurrency} at: ${user?.email}`,
        });
      } catch (error) {
        console.log('Share failed:', error);
      }
    } else {
      handleCopy(user?.email);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-text-primary">Receive Crypto</h1>
          <p className="text-sm text-text-secondary mt-1">Share your email or QR code to receive funds</p>
        </div>

        <div className="card">
          {/* Currency Selection */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-text-primary mb-2">Select Currency</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {currencies.map((currency) => (
                <button
                  key={currency.symbol}
                  onClick={() => setSelectedCurrency(currency.symbol)}
                  className={`py-3 px-3 rounded-lg text-center text-sm font-medium transition-colors border ${selectedCurrency === currency.symbol
                      ? 'bg-primary-500 text-white border-primary-500'
                      : 'bg-white text-text-primary border-border hover:bg-surface-light'
                    }`}
                >
                  <p className="font-semibold">{currency.symbol}</p>
                  <p className={`text-xs mt-0.5 ${selectedCurrency === currency.symbol ? 'text-white/80' : 'text-text-secondary'}`}>
                    {currency.name}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* QR Code */}
          <div className="text-center mb-6 p-6 bg-surface-light rounded-lg border border-border">
            <div className="inline-block p-4 bg-white rounded-xl border border-border mb-3">
              <QRCodeSVG
                value={user?.email || ''}
                size={180}
                level="H"
                includeMargin={true}
              />
            </div>
            <p className="text-xs text-text-secondary mb-3">Scan to send {selectedCurrency}</p>
            <button
              onClick={handleDownloadQR}
              className="btn-ghost flex items-center gap-1.5 mx-auto text-primary-500"
            >
              <Download className="w-4 h-4" />
              Download QR
            </button>
          </div>

          {/* Email Address */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-text-primary mb-1.5">Your XPay Email</label>
            <div className="flex gap-2">
              <input type="text" value={user?.email} readOnly className="input flex-1 bg-surface-light" />
              <button onClick={() => handleCopy(user?.email)} className="btn-secondary flex items-center gap-1.5">
                <Copy className="w-4 h-4" />
                Copy
              </button>
            </div>
          </div>

          {/* Mock Blockchain Address */}
          <div className="mb-5">
            <label className="block text-sm font-medium text-text-primary mb-1.5">{selectedCurrency} Address (Mock)</label>
            <div className="flex gap-2">
              <input type="text" value={mockAddress} readOnly className="input flex-1 text-xs bg-surface-light" />
              <button onClick={() => handleCopy(mockAddress)} className="btn-secondary flex items-center gap-1.5">
                <Copy className="w-4 h-4" />
                Copy
              </button>
            </div>
          </div>

          {/* Share Button */}
          <button
            onClick={handleShare}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            <Share2 className="w-4 h-4" />
            Share Address
          </button>

          {/* Warning */}
          <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-xs text-amber-700">
              ⚠️ Only send {selectedCurrency} to this address. Sending other currencies may result in loss of funds.
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Receive;
