import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiClock, FiCheck, FiX, FiRefreshCw } from 'react-icons/fi';
import api from '../services/api';
import toast from 'react-hot-toast';

const MyBids = () => {
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchBids();
  }, []);

  const fetchBids = async () => {
    try {
      const response = await api.get('/bids/my-bids');
      setBids(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch bids');
    } finally {
      setLoading(false);
    }
  };

  const filteredBids = bids.filter((bid) => {
    if (filter === 'all') return true;
    return bid.status === filter;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'active':
        return <span className="badge badge-success">Active (Highest)</span>;
      case 'outbid':
        return <span className="badge badge-warning">Outbid</span>;
      case 'won':
        return <span className="badge badge-info">Won</span>;
      case 'refunded':
        return <span className="badge bg-gray-100 text-gray-700">Refunded</span>;
      default:
        return <span className="badge bg-gray-100 text-gray-700">{status}</span>;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-gray-900">My Bids</h1>
          <p className="text-gray-500 mt-1">Track all your bidding activity</p>
        </div>
        <button onClick={fetchBids} className="btn-outline flex items-center gap-2">
          <FiRefreshCw /> Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {[
          { key: 'all', label: 'All Bids' },
          { key: 'active', label: 'Winning' },
          { key: 'outbid', label: 'Outbid' },
          { key: 'won', label: 'Won' },
          { key: 'refunded', label: 'Refunded' },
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
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-4 animate-pulse">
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
      ) : filteredBids.length > 0 ? (
        <div className="space-y-4">
          {filteredBids.map((bid) => (
            <div
              key={bid._id}
              className="bg-white rounded-xl shadow-sm border p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex gap-4">
                <Link
                  to={`/products/${bid.product._id}`}
                  className="w-24 h-24 rounded-lg overflow-hidden flex-shrink-0"
                >
                  <img
                    src={bid.product.images?.[0]?.url}
                    alt={bid.product.title}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div>
                      <Link
                        to={`/products/${bid.product._id}`}
                        className="font-semibold text-gray-900 hover:text-primary-500 line-clamp-1"
                      >
                        {bid.product.title}
                      </Link>
                      <p className="text-sm text-gray-500">
                        {new Date(bid.createdAt).toLocaleString()}
                      </p>
                    </div>
                    {getStatusBadge(bid.status)}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-4">
                    <div>
                      <p className="text-xs text-gray-500">Your Bid</p>
                      <p className="font-bold text-lg">₹{bid.amount.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Current Price</p>
                      <p className="font-semibold text-gray-700">
                        ₹{bid.product.currentPrice?.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Commission</p>
                      <p className="text-gray-700">₹{bid.commission?.toLocaleString()}</p>
                    </div>
                  </div>

                  {bid.status === 'active' && (
                    <div className="mt-3 flex items-center text-green-600 text-sm">
                      <FiCheck className="mr-1" />
                      You are the highest bidder
                    </div>
                  )}

                  {bid.status === 'outbid' && (
                    <Link
                      to={`/products/${bid.product._id}`}
                      className="mt-3 inline-flex items-center text-primary-500 text-sm hover:text-primary-600"
                    >
                      Place a higher bid →
                    </Link>
                  )}

                  {bid.status === 'won' && (
                    <Link
                      to={`/exchanges`}
                      className="mt-3 inline-flex items-center text-primary-500 text-sm hover:text-primary-600"
                    >
                      View exchange details →
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-gray-50 rounded-xl">
          <div className="text-6xl mb-4">🏷️</div>
          <h3 className="text-xl font-semibold text-gray-900">No bids found</h3>
          <p className="text-gray-500 mt-2">
            {filter === 'all'
              ? "You haven't placed any bids yet"
              : `No ${filter} bids`}
          </p>
          <Link to="/products" className="btn-primary mt-4 inline-block">
            Browse Auctions
          </Link>
        </div>
      )}
    </div>
  );
};

export default MyBids;
