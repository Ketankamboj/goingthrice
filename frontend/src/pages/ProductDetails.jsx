import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiMapPin, FiClock, FiUser, FiHeart, FiStar, FiShield } from 'react-icons/fi';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import CountdownTimer from '../components/CountdownTimer';
import toast from 'react-hot-toast';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, refreshWallet } = useAuth();
  const { socket, joinProduct, leaveProduct } = useSocket();
  
  const [product, setProduct] = useState(null);
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bidAmount, setBidAmount] = useState('');
  const [bidding, setBidding] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [inWatchlist, setInWatchlist] = useState(false);

  useEffect(() => {
    fetchProduct();
    joinProduct(id);

    return () => {
      leaveProduct(id);
    };
  }, [id]);

  useEffect(() => {
    if (socket) {
      socket.on('newBid', (data) => {
        if (data.productId === id) {
          setProduct((prev) => ({
            ...prev,
            currentPrice: data.amount,
            currentHighestBidder: data.bidder,
            totalBids: data.totalBids,
          }));
          setBids((prev) => [
            {
              _id: Date.now(),
              amount: data.amount,
              bidder: data.bidder,
              createdAt: new Date(),
            },
            ...prev,
          ]);
          
          if (data.bidder._id !== user?._id) {
            toast(`New bid: ₹${data.amount.toLocaleString()} by ${data.bidder.name}`, {
              icon: '🔔',
            });
          }
        }
      });

      return () => {
        socket.off('newBid');
      };
    }
  }, [socket, id, user]);

  const fetchProduct = async () => {
    try {
      const response = await api.get(`/products/${id}`);
      setProduct(response.data.data.product);
      setBids(response.data.data.bids);
      
      // Check if in watchlist
      if (isAuthenticated) {
        try {
          const watchlistRes = await api.get('/products/user/watchlist');
          setInWatchlist(watchlistRes.data.data.some((p) => p._id === id));
        } catch (e) {}
      }
    } catch (error) {
      toast.error('Product not found');
      navigate('/products');
    } finally {
      setLoading(false);
    }
  };

  const handleBid = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to place a bid');
      navigate('/login');
      return;
    }

    const amount = parseInt(bidAmount);
    const minBid = product.currentPrice + product.minimumIncrement;
    
    if (amount < minBid) {
      toast.error(`Minimum bid is ₹${minBid.toLocaleString()}`);
      return;
    }

    const totalRequired = amount + Math.round(amount * 0.02);
    if (user.wallet.available < totalRequired) {
      toast.error(`Insufficient balance. You need ₹${totalRequired.toLocaleString()} (bid + 2% commission)`);
      return;
    }

    setBidding(true);
    try {
      await api.post(`/bids/${id}`, { amount });
      toast.success('Bid placed successfully!');
      setBidAmount('');
      refreshWallet();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to place bid');
    } finally {
      setBidding(false);
    }
  };

  const toggleWatchlist = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to add to watchlist');
      return;
    }

    try {
      if (inWatchlist) {
        await api.delete(`/products/${id}/watchlist`);
        setInWatchlist(false);
        toast.success('Removed from watchlist');
      } else {
        await api.post(`/products/${id}/watchlist`);
        setInWatchlist(true);
        toast.success('Added to watchlist');
      }
    } catch (error) {
      toast.error('Failed to update watchlist');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (!product) return null;

  const minBid = product.currentPrice + product.minimumIncrement;
  const isSeller = user?._id === product.seller._id;
  const isLive = product.status === 'live';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Images */}
        <div>
          <div className="bg-gray-100 rounded-xl overflow-hidden aspect-square">
            <img
              src={product.images[selectedImage]?.url}
              alt={product.title}
              className="w-full h-full object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-2 mt-4 overflow-x-auto">
              {product.images.map((img, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 ${
                    selectedImage === index ? 'border-primary-500' : 'border-transparent'
                  }`}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <div className="flex items-start justify-between">
            <div>
              <span className="text-sm text-primary-500 font-medium">{product.category}</span>
              <h1 className="font-display text-3xl font-bold text-gray-900 mt-1">
                {product.title}
              </h1>
            </div>
            <button
              onClick={toggleWatchlist}
              className={`p-3 rounded-full ${
                inWatchlist ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-red-500 hover:text-white'
              } transition-colors`}
            >
              <FiHeart size={24} />
            </button>
          </div>

          {/* Location */}
          <div className="flex items-center text-gray-500 mt-3">
            <FiMapPin className="mr-2" />
            <span>{product.pickupLocation.city}, {product.pickupLocation.area}</span>
          </div>

          {/* Seller Info */}
          <div className="flex items-center mt-4 p-4 bg-gray-50 rounded-lg">
            <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
              <FiUser className="text-primary-600" size={24} />
            </div>
            <div className="ml-3">
              <p className="font-medium">{product.seller.name}</p>
              <div className="flex items-center text-sm text-gray-500">
                <FiStar className="text-secondary-400 mr-1" />
                <span>{product.seller.rating?.average?.toFixed(1) || 'New'}</span>
                <span className="mx-1">•</span>
                <span>{product.seller.rating?.count || 0} reviews</span>
              </div>
            </div>
          </div>

          {/* Status & Timer */}
          <div className="mt-6 p-4 bg-white border rounded-xl">
            {isLive ? (
              <>
                <div className="flex items-center justify-between mb-4">
                  <span className="badge badge-success animate-pulse">🔴 Live Auction</span>
                  <div className="flex items-center text-gray-500">
                    <FiClock className="mr-1" />
                    <span>Ends in:</span>
                  </div>
                </div>
                <CountdownTimer endTime={product.auctionEnd} />
              </>
            ) : product.status === 'ended' ? (
              <div className="text-center py-4">
                <span className="badge badge-warning text-lg px-4 py-2">Auction Ended</span>
              </div>
            ) : (
              <div className="text-center py-4">
                <span className="badge badge-info text-lg px-4 py-2">{product.status}</span>
              </div>
            )}
          </div>

          {/* Current Price */}
          <div className="mt-6">
            <p className="text-sm text-gray-500">Current Bid</p>
            <p className="text-4xl font-bold text-gray-900">
              ₹{product.currentPrice.toLocaleString()}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              {product.totalBids} bids • Min increment: ₹{product.minimumIncrement.toLocaleString()}
            </p>
          </div>

          {/* Bid Form */}
          {isLive && !isSeller && (
            <div className="mt-6 p-4 bg-gray-50 rounded-xl">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Bid (Min: ₹{minBid.toLocaleString()})
              </label>
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">₹</span>
                  <input
                    type="number"
                    value={bidAmount}
                    onChange={(e) => setBidAmount(e.target.value)}
                    min={minBid}
                    step={product.minimumIncrement}
                    placeholder={minBid.toString()}
                    className="input-field pl-8"
                  />
                </div>
                <button
                  onClick={handleBid}
                  disabled={bidding || !bidAmount}
                  className="btn-primary px-8"
                >
                  {bidding ? 'Placing...' : 'Place Bid'}
                </button>
              </div>
              {bidAmount && (
                <p className="text-sm text-gray-500 mt-2">
                  Total required: ₹{(parseInt(bidAmount || 0) + Math.round(parseInt(bidAmount || 0) * 0.02)).toLocaleString()}
                  <span className="text-xs ml-1">(including 2% commission)</span>
                </p>
              )}
            </div>
          )}

          {isSeller && (
            <div className="mt-6 p-4 bg-secondary-50 border border-secondary-200 rounded-xl">
              <p className="text-secondary-800">You cannot bid on your own item</p>
            </div>
          )}

          {/* Certificate */}
          <div className="mt-6 flex items-center p-4 bg-green-50 border border-green-200 rounded-xl">
            <FiShield className="text-green-600 mr-3" size={24} />
            <div>
              <p className="font-medium text-green-800">Verified Certificate</p>
              <a
                href={product.certificate.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-green-600 hover:underline"
              >
                View Certificate
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Description & Bid History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-12">
        {/* Description */}
        <div>
          <h2 className="font-display text-2xl font-bold text-gray-900 mb-4">Description</h2>
          <div className="bg-white rounded-xl p-6 border">
            <p className="text-gray-600 whitespace-pre-line">{product.description}</p>
          </div>
        </div>

        {/* Bid History */}
        <div>
          <h2 className="font-display text-2xl font-bold text-gray-900 mb-4">Bid History</h2>
          <div className="bg-white rounded-xl border overflow-hidden">
            {bids.length > 0 ? (
              <div className="divide-y">
                {bids.slice(0, 10).map((bid, index) => (
                  <div
                    key={bid._id}
                    className={`flex items-center justify-between p-4 ${
                      index === 0 ? 'bg-primary-50' : ''
                    }`}
                  >
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-sm font-medium">
                        {bid.bidder?.name?.charAt(0) || '?'}
                      </div>
                      <div className="ml-3">
                        <p className="font-medium">
                          {bid.bidder?.name}
                          {index === 0 && (
                            <span className="ml-2 text-xs text-primary-500">(Highest)</span>
                          )}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(bid.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <p className="font-semibold">₹{bid.amount.toLocaleString()}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-gray-500">
                No bids yet. Be the first to bid!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
