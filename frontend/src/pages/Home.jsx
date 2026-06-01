import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiShield, FiDollarSign, FiUsers, FiAward } from 'react-icons/fi';
import api from '../services/api';
import ProductCard from '../components/ProductCard';

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedProducts();
  }, []);

  const fetchFeaturedProducts = async () => {
    try {
      const response = await api.get('/products?limit=4&sort=ending_soon');
      setFeaturedProducts(response.data.data);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const categories = [
    { name: 'Coins & Currency', icon: '🪙', count: 45 },
    { name: 'Paintings & Art', icon: '🖼️', count: 32 },
    { name: 'Jewelry & Gems', icon: '💎', count: 28 },
    { name: 'Watches & Clocks', icon: '⌚', count: 19 },
    { name: 'Pottery & Ceramics', icon: '🏺', count: 24 },
    { name: 'Collectibles', icon: '🎭', count: 56 },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-secondary-900 to-secondary-800 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%239C92AC" fill-opacity="0.4"%3E%3Cpath d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
          }} />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 relative">
          <div className="max-w-3xl">
            <h1 className="font-display text-4xl md:text-6xl font-bold leading-tight">
              Discover Rare
              <span className="text-primary-400"> Antique Treasures</span>
            </h1>
            <p className="mt-6 text-xl text-gray-300">
              Bid on authentic antiques from verified sellers. From vintage coins to classic art pieces,
              find your next prized possession.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/products" className="btn-primary text-lg px-8 py-3">
                Start Bidding
              </Link>
              <Link to="/sell" className="btn-outline border-white text-white hover:bg-white hover:text-secondary-900 text-lg px-8 py-3">
                Sell Your Antique
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center p-6">
              <div className="w-14 h-14 bg-primary-100 rounded-full flex items-center justify-center mx-auto">
                <FiShield className="w-7 h-7 text-primary-600" />
              </div>
              <h3 className="mt-4 font-semibold text-lg">Verified Sellers</h3>
              <p className="mt-2 text-gray-500">All items certified with authentic documentation</p>
            </div>
            <div className="text-center p-6">
              <div className="w-14 h-14 bg-primary-100 rounded-full flex items-center justify-center mx-auto">
                <FiDollarSign className="w-7 h-7 text-primary-600" />
              </div>
              <h3 className="mt-4 font-semibold text-lg">Secure Payments</h3>
              <p className="mt-2 text-gray-500">Wallet-based bidding ensures guaranteed transactions</p>
            </div>
            <div className="text-center p-6">
              <div className="w-14 h-14 bg-primary-100 rounded-full flex items-center justify-center mx-auto">
                <FiUsers className="w-7 h-7 text-primary-600" />
              </div>
              <h3 className="mt-4 font-semibold text-lg">Local Pickup</h3>
              <p className="mt-2 text-gray-500">Meet sellers in person, verify before you buy</p>
            </div>
            <div className="text-center p-6">
              <div className="w-14 h-14 bg-primary-100 rounded-full flex items-center justify-center mx-auto">
                <FiAward className="w-7 h-7 text-primary-600" />
              </div>
              <h3 className="mt-4 font-semibold text-lg">Rated Sellers</h3>
              <p className="mt-2 text-gray-500">Build trust with our rating system</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-bold text-gray-900">
              Browse by Category
            </h2>
            <p className="mt-4 text-gray-500">
              Explore our curated collection of antique categories
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((category) => (
              <Link
                key={category.name}
                to={`/products?category=${encodeURIComponent(category.name)}`}
                className="bg-white rounded-xl p-6 text-center hover:shadow-lg transition-shadow group"
              >
                <span className="text-4xl">{category.icon}</span>
                <h3 className="mt-3 font-medium text-gray-900 group-hover:text-primary-500 transition-colors">
                  {category.name}
                </h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Auctions */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="font-display text-3xl font-bold text-gray-900">
                Ending Soon
              </h2>
              <p className="mt-2 text-gray-500">
                Don't miss out on these auctions
              </p>
            </div>
            <Link
              to="/products"
              className="flex items-center text-primary-500 hover:text-primary-600 font-medium"
            >
              View All
              <FiArrowRight className="ml-2" />
            </Link>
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
          ) : featuredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-gray-50 rounded-xl">
              <p className="text-gray-500">No active auctions at the moment</p>
              <Link to="/sell" className="btn-primary mt-4 inline-block">
                List Your First Item
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-primary-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-3xl md:text-4xl font-bold text-white">
            Have an Antique to Sell?
          </h2>
          <p className="mt-4 text-xl text-primary-100 max-w-2xl mx-auto">
            List your item in minutes and reach thousands of collectors. 
            Only 2% commission on successful sales.
          </p>
          <Link
            to="/sell"
            className="mt-8 inline-block bg-white text-primary-600 font-semibold px-8 py-3 rounded-lg hover:bg-gray-100 transition-colors"
          >
            Start Selling
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
