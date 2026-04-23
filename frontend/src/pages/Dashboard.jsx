import React, { useEffect, useState } from 'react';
import { TrendingUp, Wallet as WalletIcon } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import DashboardLayout from '../components/DashboardLayout';
import PortfolioTable from '../components/tables/PortfolioTable';
import TransactionsTable from '../components/tables/TransactionsTable';
import MarketsTable from '../components/tables/MarketsTable';
import { useAuth } from '../context/AuthContext';
import { transactionAPI, walletAPI } from '../api/api';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user } = useAuth();
  const [balances, setBalances] = useState({ BTC: 0, ETH: 0, USDT: 0, INR: 0 });
  const [stats, setStats] = useState({});
  const [transactions, setTransactions] = useState([]);
  const [rates, setRates] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [balanceRes, statsRes, txRes, ratesRes] = await Promise.all([
        walletAPI.getBalance(),
        transactionAPI.getStats(),
        transactionAPI.getAll(),
        walletAPI.getRates()
      ]);

      setBalances(balanceRes.data.balances);
      setStats(statsRes.data);
      setTransactions(txRes.data);
      setRates(ratesRes.data);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const calculateTotalBalance = () => {
    if (!rates.BTC || !rates.ETH || !rates.USDT) return 0;
    const btcValue = balances.BTC * rates.BTC.USD;
    const ethValue = balances.ETH * rates.ETH.USD;
    const usdtValue = balances.USDT * rates.USDT.USD;
    const inrValue = balances.INR * rates.INR.USD;
    return btcValue + ethValue + usdtValue + inrValue;
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-10 w-10 border-2 border-primary-500 border-t-transparent" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text-primary">Welcome back, {user?.name} 👋</h1>
        <p className="text-sm text-text-secondary mt-1">Here's what's happening with your crypto today</p>
      </div>

      {/* Total Balance + Stats Row */}
      <div className="grid lg:grid-cols-4 gap-4 mb-6">
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-secondary mb-1">Total Portfolio Balance</p>
              <h2 className="text-3xl font-bold text-text-primary tabular-nums">
                ${calculateTotalBalance().toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </h2>
              <p className="text-sm text-up mt-1 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" />
                +15.2% this month
              </p>
            </div>
            <div className="w-14 h-14 bg-primary-50 rounded-xl flex items-center justify-center">
              <WalletIcon className="w-7 h-7 text-primary-500" />
            </div>
          </div>
        </div>
        <div className="card">
          <p className="text-sm text-text-secondary mb-1">Total Transactions</p>
          <p className="text-2xl font-bold text-text-primary tabular-nums">{stats.totalTransactions || 0}</p>
        </div>
        <div className="card">
          <p className="text-sm text-text-secondary mb-1">Pending</p>
          <p className="text-2xl font-bold text-amber-500 tabular-nums">{stats.pendingTransactions || 0}</p>
        </div>
      </div>

      {/* Portfolio Table */}
      <div className="card mb-6 !p-0 overflow-hidden">
        <div className="px-4 pt-4 pb-2 border-b border-[#EFF2F5]">
          <h3 className="text-base font-semibold text-text-primary">Your Portfolio</h3>
        </div>
        <PortfolioTable balances={balances} rates={rates} />
      </div>

      {/* Activity Chart */}
      <div className="card mb-6">
        <h3 className="text-base font-semibold text-text-primary mb-4">Transaction Activity</h3>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={stats.monthlyData || []}>
            <CartesianGrid strokeDasharray="3 3" stroke="#EFF2F5" />
            <XAxis dataKey="month" stroke="#A1A7BB" tick={{ fontSize: 12 }} />
            <YAxis stroke="#A1A7BB" tick={{ fontSize: 12 }} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #EFF2F5',
                borderRadius: '8px',
                fontSize: '13px'
              }}
            />
            <Line type="monotone" dataKey="sent" stroke="#EA3943" strokeWidth={2} dot={false} name="Sent" />
            <Line type="monotone" dataKey="received" stroke="#16C784" strokeWidth={2} dot={false} name="Received" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Recent Transactions */}
      <div className="card mb-6 !p-0 overflow-hidden">
        <div className="flex items-center justify-between px-4 pt-4 pb-2 border-b border-[#EFF2F5]">
          <h3 className="text-base font-semibold text-text-primary">Recent Transactions</h3>
          <a href="/transactions" className="text-sm text-primary-500 hover:text-primary-600 font-medium">
            View all →
          </a>
        </div>
        <TransactionsTable
          transactions={transactions.slice(0, 5)}
          userEmail={user?.email}
          showPagination={false}
        />
      </div>

      {/* Markets Overview */}
      <div className="card !p-0 overflow-hidden">
        <div className="px-4 pt-4 pb-2 border-b border-[#EFF2F5]">
          <h3 className="text-base font-semibold text-text-primary">Markets Overview</h3>
          <p className="text-xs text-text-secondary mt-0.5">Top cryptocurrencies by market cap</p>
        </div>
        <MarketsTable />
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
