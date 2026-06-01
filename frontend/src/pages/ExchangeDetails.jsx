import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiMapPin, FiClock, FiPhone, FiUser, FiCheck, FiX, FiStar, FiDownload } from 'react-icons/fi';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';

const ExchangeDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, refreshWallet } = useAuth();
  const [exchange, setExchange] = useState(null);
  const [userHasRated, setUserHasRated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [confirming, setConfirming] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [showRating, setShowRating] = useState(false);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [submittingRating, setSubmittingRating] = useState(false);

  useEffect(() => {
    fetchExchange();
  }, [id]);

  const fetchExchange = async () => {
    try {
      const response = await api.get(`/exchanges/${id}`);
      setExchange(response.data.data.exchange);
      setUserHasRated(response.data.data.userHasRated || false);
    } catch (error) {
      toast.error('Exchange not found');
      navigate('/exchanges');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    if (!confirm('Are you confirming that the exchange has been completed successfully?')) return;

    setConfirming(true);
    try {
      await api.post(`/exchanges/${id}/confirm`);
      toast.success('Exchange confirmed!');
      refreshWallet();
      fetchExchange();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to confirm');
    } finally {
      setConfirming(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel this exchange? A ₹1,000 penalty will be charged.')) return;

    setCancelling(true);
    try {
      await api.post(`/exchanges/${id}/cancel`);
      toast.success('Exchange cancelled');
      refreshWallet();
      fetchExchange();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel');
    } finally {
      setCancelling(false);
    }
  };

  const handleRating = async () => {
    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }

    setSubmittingRating(true);
    try {
      await api.post(`/exchanges/${id}/rate`, { rating, review });
      toast.success('Rating submitted!');
      setShowRating(false);
      fetchExchange();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit rating');
    } finally {
      setSubmittingRating(false);
    }
  };

  const generateReceipt = async () => {
    try {
      const doc = new jsPDF();
      
      // Header
      doc.setFontSize(24);
      doc.setTextColor(245, 158, 11); // Primary color
      doc.text('GOINGTHRICE', 105, 25, { align: 'center' });
      
      doc.setFontSize(12);
      doc.setTextColor(100);
      doc.text('Antique Auction Platform', 105, 32, { align: 'center' });

      // Receipt Title
      doc.setFontSize(18);
      doc.setTextColor(0);
      doc.text('Exchange Receipt', 105, 50, { align: 'center' });

      // Receipt Number
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Receipt No: ${exchange.receiptNumber}`, 105, 58, { align: 'center' });

      // Line separator
      doc.setDrawColor(200);
      doc.line(20, 65, 190, 65);

      // Product Details
      doc.setFontSize(14);
      doc.setTextColor(0);
      doc.text('Item Details', 20, 80);

      doc.setFontSize(11);
      doc.text(`Title: ${exchange.product.title}`, 20, 90);
      doc.text(`Category: ${exchange.product.category}`, 20, 98);
      doc.text(`Final Price: ₹${exchange.finalAmount.toLocaleString()}`, 20, 106);

      // Commission Details
      doc.text('Commission Details', 20, 120);
      doc.setFontSize(10);
      doc.text(`Buyer Commission (2%): ₹${exchange.buyerCommission.toLocaleString()}`, 20, 130);
      doc.text(`Seller Commission (2%): ₹${exchange.sellerCommission.toLocaleString()}`, 20, 138);

      // Parties
      doc.setFontSize(14);
      doc.text('Transaction Parties', 20, 155);
      
      doc.setFontSize(10);
      doc.text(`Buyer: ${exchange.buyer.name}`, 20, 165);
      doc.text(`Phone: ${exchange.buyer.phone}`, 20, 173);
      
      doc.text(`Seller: ${exchange.seller.name}`, 110, 165);
      doc.text(`Phone: ${exchange.seller.phone}`, 110, 173);

      // Pickup Location
      doc.setFontSize(14);
      doc.text('Pickup Location', 20, 190);
      
      doc.setFontSize(10);
      const location = exchange.product.pickupLocation;
      doc.text(`${location.area}, ${location.city}`, 20, 200);
      if (location.landmark) {
        doc.text(`Landmark: ${location.landmark}`, 20, 208);
      }

      // Status & Dates
      doc.setFontSize(14);
      doc.text('Transaction Status', 20, 225);
      
      doc.setFontSize(10);
      doc.text(`Status: ${exchange.status.toUpperCase()}`, 20, 235);
      doc.text(`Created: ${new Date(exchange.createdAt).toLocaleDateString()}`, 20, 243);
      if (exchange.completedAt) {
        doc.text(`Completed: ${new Date(exchange.completedAt).toLocaleDateString()}`, 20, 251);
      }

      // QR Code
      const qrData = JSON.stringify({
        receipt: exchange.receiptNumber,
        product: exchange.product.title,
        price: exchange.finalAmount,
        buyer: exchange.buyer.name,
        seller: exchange.seller.name,
        status: exchange.status
      });
      
      const qrCodeDataUrl = await QRCode.toDataURL(qrData, { width: 80 });
      doc.addImage(qrCodeDataUrl, 'PNG', 150, 220, 40, 40);

      // Footer
      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.text('This is a computer-generated receipt and does not require a signature.', 105, 275, { align: 'center' });
      doc.text('© GoingThrice - Antique Auction Platform', 105, 282, { align: 'center' });

      // Save
      doc.save(`GoingThrice_Receipt_${exchange.receiptNumber}.pdf`);
      toast.success('Receipt downloaded!');
    } catch (error) {
      console.error('Error generating receipt:', error);
      toast.error('Failed to generate receipt');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (!exchange) return null;

  const isBuyer = user?._id === exchange.buyer._id || user?._id === exchange.buyer._id?.toString();
  const isSeller = user?._id === exchange.seller._id || user?._id === exchange.seller._id?.toString();
  const isConfirmed = isBuyer ? exchange.buyerConfirmed : exchange.sellerConfirmed;
  const otherParty = isBuyer ? exchange.seller : exchange.buyer;
  const canRate = exchange.status === 'completed' && !userHasRated;

  const getRemainingTime = () => {
    const now = new Date();
    const end = new Date(exchange.deadline);
    const diff = end - now;

    if (diff <= 0) return 'Expired';

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

    if (days > 0) return `${days}d ${hours}h ${minutes}m`;
    if (hours > 0) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-gray-900">Exchange Details</h1>
          <p className="text-gray-500">Receipt: {exchange.receiptNumber}</p>
        </div>
        {exchange.status === 'completed' && (
          <button
            onClick={generateReceipt}
            className="btn-primary flex items-center gap-2"
          >
            <FiDownload /> Download Receipt
          </button>
        )}
      </div>

      {/* Status Card */}
      <div className={`rounded-xl p-6 mb-6 ${
        exchange.status === 'completed' ? 'bg-green-50 border border-green-200' :
        exchange.status === 'cancelled' ? 'bg-red-50 border border-red-200' :
        'bg-secondary-50 border border-secondary-200'
      }`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium mb-1">Exchange Status</p>
            <p className={`text-2xl font-bold ${
              exchange.status === 'completed' ? 'text-green-700' :
              exchange.status === 'cancelled' ? 'text-red-700' :
              'text-secondary-700'
            }`}>
              {exchange.status.charAt(0).toUpperCase() + exchange.status.slice(1)}
            </p>
          </div>
          {exchange.status === 'pending' && (
            <div className="text-right">
              <p className="text-sm text-gray-500">Time Remaining</p>
              <p className="text-lg font-semibold text-orange-600 flex items-center">
                <FiClock className="mr-1" />
                {getRemainingTime()}
              </p>
            </div>
          )}
        </div>

        {/* Confirmation Status */}
        {exchange.status === 'pending' && (
          <div className="mt-4 flex gap-6">
            <div className={`flex items-center gap-2 ${
              exchange.buyerConfirmed ? 'text-green-600' : 'text-gray-400'
            }`}>
              <span className={`w-3 h-3 rounded-full ${
                exchange.buyerConfirmed ? 'bg-green-500' : 'bg-gray-300'
              }`} />
              Buyer {exchange.buyerConfirmed ? 'Confirmed' : 'Pending'}
            </div>
            <div className={`flex items-center gap-2 ${
              exchange.sellerConfirmed ? 'text-green-600' : 'text-gray-400'
            }`}>
              <span className={`w-3 h-3 rounded-full ${
                exchange.sellerConfirmed ? 'bg-green-500' : 'bg-gray-300'
              }`} />
              Seller {exchange.sellerConfirmed ? 'Confirmed' : 'Pending'}
            </div>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="bg-white rounded-xl shadow-sm border p-6 mb-6">
        <div className="flex gap-4">
          <div className="w-32 h-32 rounded-lg overflow-hidden flex-shrink-0">
            <img
              src={exchange.product.images?.[0]?.url}
              alt={exchange.product.title}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1">
            <p className="text-sm text-primary-500">{exchange.product.category}</p>
            <h2 className="font-semibold text-xl">{exchange.product.title}</h2>
            
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Final Price</p>
                <p className="text-2xl font-bold">₹{exchange.finalAmount.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Your Commission (2%)</p>
                <p className="text-lg font-semibold text-gray-700">
                  ₹{(isBuyer ? exchange.buyerCommission : exchange.sellerCommission).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pickup Location */}
      <div className="bg-white rounded-xl shadow-sm border p-6 mb-6">
        <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
          <FiMapPin className="text-primary-500" />
          Pickup Location
        </h3>
        <div className="bg-gray-50 rounded-lg p-4">
          <p className="font-medium">{exchange.product.pickupLocation.city}</p>
          <p className="text-gray-600">{exchange.product.pickupLocation.area}</p>
          {exchange.product.pickupLocation.landmark && (
            <p className="text-gray-500 text-sm mt-1">
              Landmark: {exchange.product.pickupLocation.landmark}
            </p>
          )}
        </div>
      </div>

      {/* Other Party Info */}
      <div className="bg-white rounded-xl shadow-sm border p-6 mb-6">
        <h3 className="font-semibold text-lg mb-4 flex items-center gap-2">
          <FiUser className="text-primary-500" />
          {isBuyer ? 'Seller' : 'Buyer'} Details
        </h3>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-primary-100 rounded-full flex items-center justify-center">
            <span className="text-2xl font-bold text-primary-600">
              {otherParty.name.charAt(0)}
            </span>
          </div>
          <div>
            <p className="font-medium text-lg">{otherParty.name}</p>
            <div className="flex items-center gap-4 text-gray-500">
              <span className="flex items-center gap-1">
                <FiPhone size={14} />
                {otherParty.phone}
              </span>
              <span className="flex items-center gap-1">
                <FiStar className="text-secondary-400" size={14} />
                {otherParty.rating?.average?.toFixed(1) || 'New'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      {exchange.status === 'pending' && (
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h3 className="font-semibold text-lg mb-4">Actions</h3>
          
          {!isConfirmed ? (
            <div className="space-y-4">
              <p className="text-gray-600">
                Once you have received/handed over the item, confirm the exchange.
                Both parties must confirm for the transaction to complete.
              </p>
              <div className="flex gap-4">
                <button
                  onClick={handleConfirm}
                  disabled={confirming}
                  className="btn-primary flex-1 flex items-center justify-center gap-2"
                >
                  <FiCheck /> {confirming ? 'Confirming...' : 'Confirm Exchange'}
                </button>
                <button
                  onClick={handleCancel}
                  disabled={cancelling}
                  className="btn-outline text-red-500 border-red-200 hover:bg-red-50 flex-1 flex items-center justify-center gap-2"
                >
                  <FiX /> {cancelling ? 'Cancelling...' : 'Cancel (₹1,000 penalty)'}
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-green-50 rounded-lg p-4 text-green-700 flex items-center gap-2">
              <FiCheck className="text-green-500" size={20} />
              You have confirmed this exchange. Waiting for the other party.
            </div>
          )}
        </div>
      )}

      {/* Rating */}
      {canRate && (
        <div className="bg-white rounded-xl shadow-sm border p-6 mt-6">
          <h3 className="font-semibold text-lg mb-4">Rate Your Experience</h3>
          
          {!showRating ? (
            <button
              onClick={() => setShowRating(true)}
              className="btn-primary flex items-center gap-2"
            >
              <FiStar /> Rate {isBuyer ? 'Seller' : 'Buyer'}
            </button>
          ) : (
            <div className="space-y-4">
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    className={`p-2 rounded-lg ${
                      star <= rating ? 'text-secondary-400' : 'text-gray-300'
                    }`}
                  >
                    <FiStar size={32} fill={star <= rating ? 'currentColor' : 'none'} />
                  </button>
                ))}
              </div>
              <textarea
                value={review}
                onChange={(e) => setReview(e.target.value)}
                placeholder="Write a review (optional)"
                className="input-field"
                rows={3}
              />
              <div className="flex gap-3">
                <button
                  onClick={handleRating}
                  disabled={submittingRating}
                  className="btn-primary"
                >
                  {submittingRating ? 'Submitting...' : 'Submit Rating'}
                </button>
                <button
                  onClick={() => {
                    setShowRating(false);
                    setRating(0);
                    setReview('');
                  }}
                  className="btn-outline"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ExchangeDetails;
