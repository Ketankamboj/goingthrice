import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiClock, FiMapPin, FiAlertCircle } from 'react-icons/fi';
import api from '../services/api';
import toast from 'react-hot-toast';

const Exchanges = () => {
  const [exchanges, setExchanges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchExchanges();
  }, []);

  const fetchExchanges = async () => {
    try {
      const response = await api.get('/exchanges');
      setExchanges(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch exchanges');
    } finally {
      setLoading(false);
    }
  };

  const filteredExchanges = exchanges.filter((exchange) => {
    if (filter === 'all') return true;
    return exchange.status === filter;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return <span className="badge badge-warning">Pending Exchange</span>;
      case 'completed':
        return <span className="badge badge-success">Completed</span>;
      case 'cancelled':
        return <span className="badge badge-danger">Cancelled</span>;
      case 'expired':
        return <span className="badge bg-gray-100 text-gray-700">Expired</span>;
      default:
        return <span className="badge bg-gray-100 text-gray-700">{status}</span>;
    }
  };

  const getRemainingTime = (deadline) => {
    const now = new Date();
    const end = new Date(deadline);
    const diff = end - now;

    if (diff <= 0) return 'Expired';

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

    if (days > 0) return `${days}d ${hours}h remaining`;
    return `${hours}h remaining`;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-gray-900">My Exchanges</h1>
        <p className="text-gray-500 mt-1">
          Manage your item exchanges after winning auctions
        </p>
      </div>

      {/* Info Banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 flex items-start gap-3">
        <FiAlertCircle className="text-blue-500 flex-shrink-0 mt-0.5" size={20} />
        <div>
          <p className="text-blue-800 font-medium">Exchange Guidelines</p>
          <ul className="text-blue-700 text-sm mt-1 space-y-1">
            <li>• Both buyer and seller must confirm the exchange within 3 days</li>
            <li>• Meet at the designated pickup location for item handover</li>
            <li>• Cancellation penalty is ₹1,000</li>
          </ul>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {[
          { key: 'all', label: 'All' },
          { key: 'pending', label: 'Pending' },
          { key: 'completed', label: 'Completed' },
          { key: 'cancelled', label: 'Cancelled' },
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

      {loading ? (
        <div className="space-y-4">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-6 animate-pulse">
              <div className="flex gap-4">
                <div className="w-24 h-24 bg-gray-200 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-1/4" />
                  <div className="h-6 bg-gray-200 rounded w-1/2" />
                  <div className="h-4 bg-gray-200 rounded w-1/3" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : filteredExchanges.length > 0 ? (
        <div className="space-y-4">
          {filteredExchanges.map((exchange) => (
            <Link
              key={exchange._id}
              to={`/exchanges/${exchange._id}`}
              className="block bg-white rounded-xl shadow-sm border p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex gap-4">
                <div className="w-24 h-24 rounded-lg overflow-hidden flex-shrink-0">
                  <img
                    src={exchange.product?.images?.[0]?.url}
                    alt={exchange.product?.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-gray-900 line-clamp-1">
                        {exchange.product?.title}
                      </h3>
                      <p className="text-sm text-gray-500">
                        Receipt: {exchange.receiptNumber}
                      </p>
                    </div>
                    {getStatusBadge(exchange.status)}
                  </div>

                  <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-xs text-gray-500">Final Price</p>
                      <p className="font-bold text-lg">₹{exchange.finalAmount?.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Role</p>
                      <p className="font-medium">
                        {exchange.isSeller ? 'Seller' : 'Buyer'}
                      </p>
                    </div>
                    <div className="flex items-start gap-1">
                      <FiMapPin className="text-gray-400 flex-shrink-0 mt-0.5" size={14} />
                      <div>
                        <p className="text-xs text-gray-500">Pickup Location</p>
                        <p className="text-sm">
                          {exchange.product?.pickupLocation?.city}, {exchange.product?.pickupLocation?.area}
                        </p>
                      </div>
                    </div>
                    {exchange.status === 'pending' && (
                      <div className="flex items-start gap-1">
                        <FiClock className="text-orange-500 flex-shrink-0 mt-0.5" size={14} />
                        <div>
                          <p className="text-xs text-gray-500">Deadline</p>
                          <p className="text-sm text-orange-600 font-medium">
                            {getRemainingTime(exchange.deadline)}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Confirmation Status */}
                  {exchange.status === 'pending' && (
                    <div className="mt-3 flex gap-4">
                      <div className={`flex items-center gap-1 text-sm ${
                        exchange.buyerConfirmed ? 'text-green-600' : 'text-gray-400'
                      }`}>
                        <span className={`w-2 h-2 rounded-full ${
                          exchange.buyerConfirmed ? 'bg-green-500' : 'bg-gray-300'
                        }`} />
                        Buyer {exchange.buyerConfirmed ? 'Confirmed' : 'Pending'}
                      </div>
                      <div className={`flex items-center gap-1 text-sm ${
                        exchange.sellerConfirmed ? 'text-green-600' : 'text-gray-400'
                      }`}>
                        <span className={`w-2 h-2 rounded-full ${
                          exchange.sellerConfirmed ? 'bg-green-500' : 'bg-gray-300'
                        }`} />
                        Seller {exchange.sellerConfirmed ? 'Confirmed' : 'Pending'}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-gray-50 rounded-xl">
          <div className="text-6xl mb-4">🤝</div>
          <h3 className="text-xl font-semibold text-gray-900">No exchanges found</h3>
          <p className="text-gray-500 mt-2">
            Win an auction to start an exchange
          </p>
          <Link to="/products" className="btn-primary mt-4 inline-block">
            Browse Auctions
          </Link>
        </div>
      )}
    </div>
  );
};

export default Exchanges;
