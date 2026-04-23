import React, { useEffect, useState, useMemo } from 'react';
import { Plus, ArrowDownToLine, TrendingUp, TrendingDown } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import PortfolioTable from '../components/tables/PortfolioTable';
import BitcoinChart from '../components/BitcoinChart';
import DepositModal from '../components/DepositModal';
import WithdrawModal from '../components/WithdrawModal';
import AnimatedNumber from '../components/AnimatedNumber';
import { walletAPI } from '../api/api';
import toast from 'react-hot-toast';

const Portfolio = () => {
  const [balances, setBalances] = useState({ BTC: 0, ETH: 0, USDT: 0, INR: 0 });
  const [rates, setRates] = useState({});
  const [loading, setLoading] = useState(true);
  const [depositOpen, setDepositOpen] = useState(false);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [modalCurrency, setModalCurrency] = useState('BTC');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [balanceRes, ratesRes] = await Promise.all([
        walletAPI.getBalance(),
        walletAPI.getRates()
      ]);
      setBalances(balanceRes.data.balances);
      setRates(ratesRes.data);
    } catch (error) {
      toast.error('Failed to load portfolio data');
    } finally {
      setLoading(false);
    }
  };

  const portfolioData = useMemo(() => {
    if (!rates.BTC) return { total: 0, change: 2.45 };
    const total =
      (balances.BTC || 0) * (rates.BTC?.USD || 0) +
      (balances.ETH || 0) * (rates.ETH?.USD || 0) +
      (balances.USDT || 0) * (rates.USDT?.USD || 0) +
      (balances.INR || 0) * (rates.INR?.USD || 0);
    return { total, change: 2.45 };
  }, [balances, rates]);

  const btcPrice = rates.BTC?.USD || 97245;

  const openDeposit = (currency = 'BTC') => {
    setModalCurrency(currency);
    setDepositOpen(true);
  };

  const openWithdraw = (currency = 'BTC') => {
    setModalCurrency(currency);
    setWithdrawOpen(true);
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary-500 border-t-transparent" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-[#111827] dark:text-white">Portfolio</h1>
          <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mt-1">Your crypto holdings overview</p>
        </div>
        <div className="flex gap-2.5">
          <button
            onClick={() => openDeposit('BTC')}
            className="px-4 py-2 rounded-md text-sm font-medium bg-[#3861FB] text-white hover:bg-blue-600 transition-colors flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Deposit
          </button>
          <button
            onClick={() => openWithdraw('BTC')}
            className="px-4 py-2 rounded-md text-sm font-medium border border-red-500 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors flex items-center gap-1.5"
          >
            <ArrowDownToLine className="w-4 h-4" /> Withdraw
          </button>
        </div>
      </div>

      {/* Top: Balance Card + Bitcoin Chart */}
      <div className="grid lg:grid-cols-3 gap-6 mb-8">
        {/* Balance Card */}
        <div className="lg:col-span-1 bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-[#1F2937] rounded-lg p-6">
          <p className="text-sm text-[#6B7280] dark:text-[#9CA3AF] mb-2">Total Portfolio Value</p>
          <h2 className="text-3xl font-semibold text-[#111827] dark:text-white tabular-nums">
            <AnimatedNumber value={portfolioData.total} prefix="$" decimals={2} duration={0.7} />
          </h2>
          <div className={`flex items-center gap-1.5 mt-2 text-sm font-medium ${portfolioData.change >= 0 ? 'text-[#16C784]' : 'text-[#EA3943]'}`}>
            {portfolioData.change >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
            {portfolioData.change >= 0 ? '+' : ''}{portfolioData.change.toFixed(2)}% (24h)
          </div>

          {/* Quick Balances */}
          <div className="mt-6 space-y-3 pt-5 border-t border-[#E5E7EB] dark:border-[#1F2937]">
            {[
              { symbol: 'BTC', name: 'Bitcoin', color: '#F7931A', icon: '₿' },
              { symbol: 'ETH', name: 'Ethereum', color: '#627EEA', icon: 'Ξ' },
              { symbol: 'USDT', name: 'Tether', color: '#26A17B', icon: '₮' },
              { symbol: 'INR', name: 'INR', color: '#FF9933', icon: '₹' },
            ].map(asset => {
              const bal = balances[asset.symbol] || 0;
              const usdVal = bal * (rates[asset.symbol]?.USD || 0);
              return (
                <div key={asset.symbol} className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-semibold"
                      style={{ backgroundColor: asset.color }}
                    >
                      {asset.icon}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#111827] dark:text-white">{asset.symbol}</p>
                      <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF]">{asset.name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-[#111827] dark:text-white tabular-nums">
                      {bal.toLocaleString(undefined, { maximumFractionDigits: 6 })}
                    </p>
                    {usdVal > 0 && (
                      <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] tabular-nums">
                        ${usdVal.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bitcoin Chart */}
        <div className="lg:col-span-2">
          <BitcoinChart btcPrice={btcPrice} />
        </div>
      </div>

      {/* Holdings Table */}
      <div className="bg-white dark:bg-[#111827] border border-[#E5E7EB] dark:border-[#1F2937] rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E5E7EB] dark:border-[#1F2937]">
          <h3 className="text-lg font-medium text-[#111827] dark:text-white">Holdings</h3>
        </div>
        <PortfolioTable
          balances={balances}
          rates={rates}
          showActions
          onDeposit={(currency) => openDeposit(currency)}
          onWithdraw={(currency) => openWithdraw(currency)}
        />
      </div>

      {/* Modals */}
      <DepositModal
        isOpen={depositOpen}
        onClose={() => setDepositOpen(false)}
        currency={modalCurrency}
        onSuccess={loadData}
      />
      <WithdrawModal
        isOpen={withdrawOpen}
        onClose={() => setWithdrawOpen(false)}
        currency={modalCurrency}
        balances={balances}
        onSuccess={loadData}
      />
    </DashboardLayout>
  );
};

export default Portfolio;
