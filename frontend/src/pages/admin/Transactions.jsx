import { useState, useEffect } from 'react';
import { FiArrowDownCircle, FiArrowUpCircle, FiDollarSign, FiFilter } from 'react-icons/fi';
import api from '../../services/api';
import toast from 'react-hot-toast';

const AdminTransactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [adminWallet, setAdminWallet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  useEffect(() => {
    fetchData();
  }, [filter]);

  const fetchData = async (page = 1) => {
    setLoading(true);
    try {
      const [txRes, walletRes] = await Promise.all([
        api.get(`/admin/transactions?page=${page}&type=${filter !== 'all' ? filter : ''}`),
        api.get('/admin/wallet'),
      ]);
      
      setTransactions(txRes.data.data);
      setPagination({
        page: txRes.data.page,
        pages: txRes.data.pages,
        total: txRes.data.total,
      });
      setAdminWallet(walletRes.data.data);
    } catch (error) {
      toast.error('Failed to fetch transactions');
    } finally {
      setLoading(false);
    }
  };

  const getTransactionIcon = (type) => {
    switch (type) {
      case 'commission':
        return <FiArrowDownCircle className="text-green-500" size={20} />;
      case 'penalty':
        return <FiArrowDownCircle className="text-orange-500" size={20} />;
      case 'withdrawal':
        return <FiArrowUpCircle className="text-red-500" size={20} />;
      default:
        return <FiDollarSign className="text-gray-500" size={20} />;
    }
  };

  const formatType = (type) => {
    const types = {
      commission: 'Commission',
      penalty: 'Penalty',
      withdrawal: 'Withdrawal',
    };
    return types[type] || type;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-gray-900">Admin Transactions</h1>
        <p className="text-gray-500 mt-1">Platform earnings and transactions</p>
      </div>

      {/* Wallet Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-6 text-white">
          <p className="text-green-100">Total Balance</p>
          <p className="text-4xl font-bold mt-1">
            ₹{adminWallet?.totalBalance?.toLocaleString() || 0}
          </p>
        </div>

        <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl p-6 text-white">
          <p className="text-primary-100">Total Commission Earned</p>
          <p className="text-4xl font-bold mt-1">
            ₹{adminWallet?.totalCommission?.toLocaleString() || 0}
          </p>
        </div>

        <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl p-6 text-white">
          <p className="text-orange-100">Total Penalties Collected</p>
          <p className="text-4xl font-bold mt-1">
            ₹{adminWallet?.totalPenalties?.toLocaleString() || 0}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {[
          { key: 'all', label: 'All Transactions' },
          { key: 'commission', label: 'Commissions' },
          { key: 'penalty', label: 'Penalties' },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-4 py-2 rounded-lg whitespace-nowrap ${
              filter === f.key
                ? 'bg-primary-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="text-left px-6 py-4 text-sm font-medium text-gray-500">Type</th>
              <th className="text-left px-6 py-4 text-sm font-medium text-gray-500">Description</th>
              <th className="text-left px-6 py-4 text-sm font-medium text-gray-500">Date</th>
              <th className="text-right px-6 py-4 text-sm font-medium text-gray-500">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading ? (
              [...Array(5)].map((_, i) => (
                <tr key={i}>
                  <td colSpan={4} className="px-6 py-4">
                    <div className="h-6 bg-gray-200 rounded animate-pulse" />
                  </td>
                </tr>
              ))
            ) : transactions.length > 0 ? (
              transactions.map((tx, index) => (
                <tr key={tx._id || index} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {getTransactionIcon(tx.type)}
                      <span className="font-medium capitalize">{formatType(tx.type)}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    {tx.description}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {new Date(tx.createdAt).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className="font-semibold text-green-600">
                      +₹{tx.amount?.toLocaleString()}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                  No transactions found
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex justify-center p-4 border-t">
            {[...Array(pagination.pages)].map((_, i) => (
              <button
                key={i}
                onClick={() => fetchData(i + 1)}
                className={`px-4 py-2 rounded-lg mx-1 ${
                  pagination.page === i + 1
                    ? 'bg-primary-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminTransactions;
