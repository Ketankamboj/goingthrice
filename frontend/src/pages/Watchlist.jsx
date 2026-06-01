import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiHeart, FiTrash2 } from 'react-icons/fi';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import toast from 'react-hot-toast';

const Watchlist = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWatchlist();
  }, []);

  const fetchWatchlist = async () => {
    try {
      const response = await api.get('/products/user/watchlist');
      setProducts(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch watchlist');
    } finally {
      setLoading(false);
    }
  };

  const removeFromWatchlist = async (productId) => {
    try {
      await api.delete(`/products/${productId}/watchlist`);
      setProducts((prev) => prev.filter((p) => p._id !== productId));
      toast.success('Removed from watchlist');
    } catch (error) {
      toast.error('Failed to remove from watchlist');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-gray-900">My Watchlist</h1>
        <p className="text-gray-500 mt-1">
          {products.length} item{products.length !== 1 ? 's' : ''} saved
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card animate-pulse">
              <div className="h-48 bg-gray-200" />
              <div className="p-4 space-y-3">
                <div className="h-4 bg-gray-200 rounded w-1/4" />
                <div className="h-6 bg-gray-200 rounded w-3/4" />
                <div className="h-8 bg-gray-200 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              isInWatchlist={true}
              onWatchlist={removeFromWatchlist}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-gray-50 rounded-xl">
          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <FiHeart className="text-gray-400" size={32} />
          </div>
          <h3 className="text-xl font-semibold text-gray-900">Your watchlist is empty</h3>
          <p className="text-gray-500 mt-2">
            Save items you're interested in and track their auctions
          </p>
          <Link to="/products" className="btn-primary mt-4 inline-block">
            Browse Auctions
          </Link>
        </div>
      )}
    </div>
  );
};

export default Watchlist;
