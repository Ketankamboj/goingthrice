import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiUsers, FiPackage, FiDollarSign, FiClock, FiTrendingUp, FiAlertCircle } from 'react-icons/fi';
import api from '../../services/api';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [adminWallet, setAdminWallet] = useState(null);
  const [revenue, setRevenue] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/admin/dashboard');
      setStats(response.data.data.stats);
      setAdminWallet(response.data.data.adminWallet);
      setRevenue(response.data.data.revenue);
    } catch (error) {
      toast.error('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-500 mt-1">Overview of your platform</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Users</p>
              <p className="text-3xl font-bold mt-1">{stats?.totalUsers || 0}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <FiUsers className="text-blue-600" size={24} />
            </div>
          </div>
          <Link to="/admin/users" className="text-sm text-blue-500 hover:underline mt-4 inline-block">
            View all users →
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Products</p>
              <p className="text-3xl font-bold mt-1">{stats?.totalProducts || 0}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              <FiPackage className="text-green-600" size={24} />
            </div>
          </div>
          <Link to="/admin/products" className="text-sm text-green-500 hover:underline mt-4 inline-block">
            View all products →
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Pending Approvals</p>
              <p className="text-3xl font-bold mt-1 text-orange-600">{stats?.pendingApprovals || 0}</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
              <FiClock className="text-orange-600" size={24} />
            </div>
          </div>
          <Link to="/admin/approvals" className="text-sm text-orange-500 hover:underline mt-4 inline-block">
            Review now →
          </Link>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Admin Wallet</p>
              <p className="text-3xl font-bold mt-1 text-primary-600">
                ₹{adminWallet?.balance?.toLocaleString() || 0}
              </p>
            </div>
            <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
              <FiDollarSign className="text-primary-600" size={24} />
            </div>
          </div>
          <Link to="/admin/transactions" className="text-sm text-primary-500 hover:underline mt-4 inline-block">
            View transactions →
          </Link>
        </div>
      </div>

      {/* Stats Row 2 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-6 text-white">
          <FiTrendingUp size={24} className="mb-2" />
          <p className="text-green-100">Live Auctions</p>
          <p className="text-4xl font-bold mt-1">{stats?.liveAuctions || 0}</p>
        </div>

        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white">
          <FiDollarSign size={24} className="mb-2" />
          <p className="text-blue-100">Revenue (Last 30 Days)</p>
          <p className="text-4xl font-bold mt-1">₹{revenue?.last30Days?.toLocaleString() || 0}</p>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-6 text-white">
          <FiPackage size={24} className="mb-2" />
          <p className="text-purple-100">Completed Sales</p>
          <p className="text-4xl font-bold mt-1">{stats?.completedSales || 0}</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Approvals */}
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="font-semibold text-lg">Pending Approvals</h2>
            <Link to="/admin/approvals" className="text-primary-500 text-sm hover:underline">
              View All
            </Link>
          </div>
          <div className="p-4">
            {stats?.pendingApprovals > 0 ? (
              <div className="text-center">
                <p className="text-3xl font-bold text-orange-600">{stats.pendingApprovals}</p>
                <p className="text-gray-500">items waiting for review</p>
                <Link to="/admin/approvals" className="btn-primary mt-4 inline-block">
                  Review Now
                </Link>
              </div>
            ) : (
              <div className="text-center text-gray-500 py-4">
                No pending approvals
              </div>
            )}
          </div>
        </div>

        {/* Recent Admin Transactions */}
        <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="font-semibold text-lg">Recent Commission/Penalty</h2>
            <Link to="/admin/transactions" className="text-primary-500 text-sm hover:underline">
              View All
            </Link>
          </div>
          <div className="divide-y">
            {adminWallet?.recentTransactions?.length > 0 ? (
              adminWallet.recentTransactions.slice(0, 5).map((tx, index) => (
                <div key={index} className="p-4 flex items-center justify-between hover:bg-gray-50">
                  <div>
                    <p className="font-medium capitalize">{tx.type}</p>
                    <p className="text-sm text-gray-500 truncate max-w-[200px]">{tx.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-green-600">
                      +₹{tx.amount?.toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-400">
                      {new Date(tx.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-gray-500">
                No transactions yet
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
