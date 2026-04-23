import React, { useEffect, useState } from 'react';
import { Download, Search, Calendar } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import TransactionsTable from '../components/tables/TransactionsTable';
import { transactionAPI } from '../api/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Transactions = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchTxId, setSearchTxId] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    try {
      const response = await transactionAPI.getAll();
      setTransactions(response.data);
    } catch (error) {
      toast.error('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const filteredTransactions = transactions.filter((tx) => {
    // Type filter
    if (filter !== 'all' && tx.type !== filter) return false;

    // TxID search
    if (searchTxId) {
      const txId = tx.txId || tx._id || '';
      if (!txId.toLowerCase().includes(searchTxId.toLowerCase())) return false;
    }

    // Date range
    if (dateFrom) {
      const txDate = new Date(tx.createdAt).setHours(0, 0, 0, 0);
      const from = new Date(dateFrom).setHours(0, 0, 0, 0);
      if (txDate < from) return false;
    }
    if (dateTo) {
      const txDate = new Date(tx.createdAt).setHours(23, 59, 59, 999);
      const to = new Date(dateTo).setHours(23, 59, 59, 999);
      if (txDate > to) return false;
    }

    return true;
  });

  const filterButtons = [
    { key: 'all', label: 'All' },
    { key: 'send', label: 'Sent' },
    { key: 'receive', label: 'Received' },
    { key: 'deposit', label: 'Deposits' },
    { key: 'withdraw', label: 'Withdrawals' },
  ];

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
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Transactions</h1>
          <p className="text-sm text-text-secondary mt-1">{transactions.length} total transactions</p>
        </div>
        <button className="btn-secondary flex items-center gap-1.5 text-sm">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      {/* Filters Bar */}
      <div className="card mb-4 !py-3">
        <div className="flex flex-wrap items-center gap-3">
          {/* Type Filters */}
          <div className="flex gap-1.5">
            {filterButtons.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${filter === f.key
                    ? 'bg-primary-500 text-white'
                    : 'text-text-secondary hover:bg-gray-100'
                  }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="w-px h-6 bg-[#EFF2F5] hidden sm:block" />

          {/* TxID Search */}
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-tertiary" />
            <input
              type="text"
              value={searchTxId}
              onChange={(e) => setSearchTxId(e.target.value)}
              placeholder="Search by TxID..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-[#EFF2F5] bg-[#F8FAFD] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>

          <div className="w-px h-6 bg-[#EFF2F5] hidden sm:block" />

          {/* Date Filters */}
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-text-tertiary" />
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="px-2 py-1.5 text-xs rounded-lg border border-[#EFF2F5] bg-[#F8FAFD] text-text-primary focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
            <span className="text-xs text-text-tertiary">to</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="px-2 py-1.5 text-xs rounded-lg border border-[#EFF2F5] bg-[#F8FAFD] text-text-primary focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>

          {(searchTxId || dateFrom || dateTo) && (
            <button
              onClick={() => { setSearchTxId(''); setDateFrom(''); setDateTo(''); }}
              className="text-xs text-primary-500 hover:text-primary-600 font-medium"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Results count */}
      {(searchTxId || dateFrom || dateTo || filter !== 'all') && (
        <p className="text-xs text-text-secondary mb-3">
          Showing {filteredTransactions.length} of {transactions.length} transactions
        </p>
      )}

      {/* Transactions Table */}
      <div className="card !p-0 overflow-hidden">
        <TransactionsTable
          transactions={filteredTransactions}
          userEmail={user?.email}
          showPagination={true}
          pageSize={10}
        />
      </div>
    </DashboardLayout>
  );
};

export default Transactions;
