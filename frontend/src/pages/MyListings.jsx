import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiPlus, FiEye, FiEdit, FiTrash2 } from 'react-icons/fi';
import api from '../services/api';
import toast from 'react-hot-toast';

const MyListings = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await api.get('/products/user/my-listings');
      setProducts(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch listings');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (productId) => {
    if (!confirm('Are you sure you want to delete this listing?')) return;

    try {
      await api.delete(`/products/${productId}`);
      toast.success('Listing deleted');
      fetchProducts();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete');
    }
  };

  const filteredProducts = products.filter((product) => {
    if (filter === 'all') return true;
    return product.status === filter;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return <span className="badge badge-warning">Pending Approval</span>;
      case 'approved':
        return <span className="badge badge-info">Approved</span>;
      case 'rejected':
        return <span className="badge badge-danger">Rejected</span>;
      case 'live':
        return <span className="badge badge-success">Live</span>;
      case 'ended':
        return <span className="badge bg-gray-100 text-gray-700">Ended</span>;
      case 'sold':
        return <span className="badge badge-success">Sold</span>;
      default:
        return <span className="badge bg-gray-100 text-gray-700">{status}</span>;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-gray-900">My Listings</h1>
          <p className="text-gray-500 mt-1">Manage your listed items</p>
        </div>
        <Link to="/sell" className="btn-primary flex items-center gap-2">
          <FiPlus /> List New Item
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {[
          { key: 'all', label: 'All' },
          { key: 'pending', label: 'Pending' },
          { key: 'approved', label: 'Approved' },
          { key: 'live', label: 'Live' },
          { key: 'ended', label: 'Ended' },
          { key: 'sold', label: 'Sold' },
          { key: 'rejected', label: 'Rejected' },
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-4 animate-pulse">
              <div className="h-40 bg-gray-200 rounded-lg mb-4" />
              <div className="h-4 bg-gray-200 rounded w-1/4 mb-2" />
              <div className="h-6 bg-gray-200 rounded w-3/4" />
            </div>
          ))}
        </div>
      ) : filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <div
              key={product._id}
              className="bg-white rounded-xl shadow-sm border overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="relative">
                <img
                  src={product.images?.[0]?.url}
                  alt={product.title}
                  className="w-full h-40 object-cover"
                />
                <div className="absolute top-2 left-2">
                  {getStatusBadge(product.status)}
                </div>
              </div>

              <div className="p-4">
                <p className="text-xs text-primary-500 font-medium">{product.category}</p>
                <h3 className="font-semibold text-gray-900 mt-1 line-clamp-1">
                  {product.title}
                </h3>

                <div className="flex items-center justify-between mt-3">
                  <div>
                    <p className="text-xs text-gray-500">
                      {product.status === 'live' ? 'Current Bid' : 'Starting Price'}
                    </p>
                    <p className="font-bold text-lg">
                      ₹{(product.currentPrice || product.startingPrice).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500">Bids</p>
                    <p className="font-semibold">{product.totalBids || 0}</p>
                  </div>
                </div>

                {product.status === 'rejected' && product.rejectionReason && (
                  <div className="mt-3 p-2 bg-red-50 rounded-lg">
                    <p className="text-xs text-red-600">
                      <strong>Reason:</strong> {product.rejectionReason}
                    </p>
                  </div>
                )}

                <div className="flex gap-2 mt-4">
                  <Link
                    to={`/products/${product._id}`}
                    className="flex-1 btn-outline text-sm py-2 flex items-center justify-center gap-1"
                  >
                    <FiEye /> View
                  </Link>

                  {['pending', 'approved'].includes(product.status) && (
                    <>
                      <Link
                        to={`/products/${product._id}/edit`}
                        className="btn-outline text-sm py-2 px-3"
                      >
                        <FiEdit />
                      </Link>
                      <button
                        onClick={() => handleDelete(product._id)}
                        className="btn-outline text-red-500 border-red-200 hover:bg-red-50 text-sm py-2 px-3"
                      >
                        <FiTrash2 />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-gray-50 rounded-xl">
          <div className="text-6xl mb-4">📦</div>
          <h3 className="text-xl font-semibold text-gray-900">No listings found</h3>
          <p className="text-gray-500 mt-2">
            {filter === 'all'
              ? "You haven't listed any items yet"
              : `No ${filter} listings`}
          </p>
          <Link to="/sell" className="btn-primary mt-4 inline-block">
            List Your First Item
          </Link>
        </div>
      )}
    </div>
  );
};

export default MyListings;
