import { Link } from 'react-router-dom';
import { FiHeart, FiClock, FiMapPin } from 'react-icons/fi';
import CountdownTimer from './CountdownTimer';

const ProductCard = ({ product, onWatchlist, isInWatchlist }) => {
  return (
    <div className="card group">
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={product.images[0]?.url || '/placeholder.jpg'}
          alt={product.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        
        {/* Watchlist Button */}
        {onWatchlist && (
          <button
            onClick={(e) => {
              e.preventDefault();
              onWatchlist(product._id);
            }}
            className={`absolute top-3 right-3 p-2 rounded-full transition-colors ${
              isInWatchlist
                ? 'bg-red-500 text-white'
                : 'bg-white/80 text-gray-600 hover:bg-red-500 hover:text-white'
            }`}
          >
            <FiHeart size={18} />
          </button>
        )}

        {/* Status Badge */}
        <div className="absolute top-3 left-3">
          {product.status === 'live' && (
            <span className="badge badge-success animate-pulse">
              🔴 Live
            </span>
          )}
          {product.status === 'ended' && (
            <span className="badge badge-warning">
              Ended
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Category */}
        <span className="text-xs text-primary-500 font-medium">
          {product.category}
        </span>

        {/* Title */}
        <Link to={`/products/${product._id}`}>
          <h3 className="font-semibold text-gray-900 mt-1 line-clamp-2 hover:text-primary-500 transition-colors">
            {product.title}
          </h3>
        </Link>

        {/* Location */}
        <div className="flex items-center text-gray-500 text-sm mt-2">
          <FiMapPin size={14} className="mr-1" />
          <span>{product.pickupLocation?.city}, {product.pickupLocation?.area}</span>
        </div>

        {/* Price */}
        <div className="mt-3">
          <p className="text-sm text-gray-500">Current Bid</p>
          <p className="text-2xl font-bold text-gray-900">
            ₹{product.currentPrice?.toLocaleString()}
          </p>
        </div>

        {/* Timer or Bids */}
        <div className="mt-3 flex items-center justify-between">
          {product.status === 'live' ? (
            <div className="flex items-center text-sm text-gray-500">
              <FiClock className="mr-1" />
              <CountdownTimer endTime={product.auctionEnd} />
            </div>
          ) : (
            <span className="text-sm text-gray-500">
              {product.totalBids} bids
            </span>
          )}
        </div>

        {/* Bid Button */}
        <Link
          to={`/products/${product._id}`}
          className="btn-primary w-full mt-4 text-center block"
        >
          {product.status === 'live' ? 'Place Bid' : 'View Details'}
        </Link>
      </div>
    </div>
  );
};

export default ProductCard;
