import { useState, useEffect } from 'react';
import { FiCheck, FiX, FiExternalLink, FiImage, FiFileText } from 'react-icons/fi';
import api from '../../services/api';
import toast from 'react-hot-toast';

const PendingApprovals = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchPendingProducts();
  }, []);

  const fetchPendingProducts = async () => {
    try {
      const response = await api.get('/admin/products/pending');
      setProducts(response.data.data);
    } catch (error) {
      toast.error('Failed to fetch pending products');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (productId) => {
    setProcessing(true);
    try {
      await api.put(`/admin/products/${productId}/approve`);
      toast.success('Product approved!');
      setProducts((prev) => prev.filter((p) => p._id !== productId));
      setSelectedProduct(null);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to approve');
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async (productId) => {
    if (!rejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    setProcessing(true);
    try {
      await api.put(`/admin/products/${productId}/reject`, {
        reason: rejectionReason,
      });
      toast.success('Product rejected');
      setProducts((prev) => prev.filter((p) => p._id !== productId));
      setSelectedProduct(null);
      setRejectionReason('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reject');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-gray-900">Pending Approvals</h1>
        <p className="text-gray-500 mt-1">
          {products.length} product{products.length !== 1 ? 's' : ''} waiting for review
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-6 animate-pulse">
              <div className="flex gap-4">
                <div className="w-24 h-24 bg-gray-200 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-1/4" />
                  <div className="h-6 bg-gray-200 rounded w-3/4" />
                  <div className="h-4 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {products.map((product) => (
            <div
              key={product._id}
              className="bg-white rounded-xl shadow-sm border overflow-hidden"
            >
              <div className="p-6">
                <div className="flex gap-4">
                  <div className="w-24 h-24 rounded-lg overflow-hidden flex-shrink-0">
                    <img
                      src={product.images?.[0]?.url}
                      alt={product.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-xs text-primary-500 font-medium">
                      {product.category}
                    </span>
                    <h3 className="font-semibold text-lg line-clamp-1">{product.title}</h3>
                    <p className="text-gray-500 text-sm">
                      by {product.seller?.name}
                    </p>
                    <p className="font-bold text-lg mt-1">
                      ₹{product.startingPrice.toLocaleString()}
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-gray-600 text-sm line-clamp-2">
                  {product.description}
                </p>

                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => setSelectedProduct(product)}
                    className="btn-outline text-sm flex-1"
                  >
                    View Details
                  </button>
                  <button
                    onClick={() => handleApprove(product._id)}
                    disabled={processing}
                    className="btn-primary text-sm flex items-center gap-1"
                  >
                    <FiCheck /> Approve
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-gray-50 rounded-xl">
          <div className="text-6xl mb-4">✅</div>
          <h3 className="text-xl font-semibold text-gray-900">All caught up!</h3>
          <p className="text-gray-500 mt-2">No pending products to review</p>
        </div>
      )}

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b sticky top-0 bg-white">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Product Review</h2>
                <button
                  onClick={() => {
                    setSelectedProduct(null);
                    setRejectionReason('');
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <FiX size={24} />
                </button>
              </div>
            </div>

            <div className="p-6">
              {/* Images */}
              <div className="mb-6">
                <h3 className="font-medium mb-3 flex items-center gap-2">
                  <FiImage /> Product Images
                </h3>
                <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
                  {selectedProduct.images.map((img, i) => (
                    <a
                      key={i}
                      href={img.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="aspect-square rounded-lg overflow-hidden border hover:border-primary-500"
                    >
                      <img
                        src={img.url}
                        alt={`Image ${i + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </a>
                  ))}
                </div>
              </div>

              {/* Certificate */}
              <div className="mb-6">
                <h3 className="font-medium mb-3 flex items-center gap-2">
                  <FiFileText /> Authentication Certificate
                </h3>
                <a
                  href={selectedProduct.certificate.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-primary-500 hover:underline"
                >
                  <FiExternalLink /> View Certificate
                </a>
              </div>

              {/* Details */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <p className="text-sm text-gray-500">Category</p>
                  <p className="font-medium">{selectedProduct.category}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Starting Price</p>
                  <p className="font-medium">₹{selectedProduct.startingPrice.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Min Increment</p>
                  <p className="font-medium">₹{selectedProduct.minimumIncrement.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Auction Duration</p>
                  <p className="font-medium">
                    {new Date(selectedProduct.auctionStart).toLocaleDateString()} - 
                    {new Date(selectedProduct.auctionEnd).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Seller Info */}
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-500">Seller</p>
                <p className="font-medium">{selectedProduct.seller?.name}</p>
                <p className="text-sm text-gray-500">{selectedProduct.seller?.email}</p>
                <p className="text-sm text-gray-500">{selectedProduct.seller?.phone}</p>
              </div>

              {/* Pickup Location */}
              <div className="mb-6">
                <p className="text-sm text-gray-500">Pickup Location</p>
                <p className="font-medium">
                  {selectedProduct.pickupLocation.city}, {selectedProduct.pickupLocation.area}
                </p>
                {selectedProduct.pickupLocation.landmark && (
                  <p className="text-sm text-gray-500">
                    Landmark: {selectedProduct.pickupLocation.landmark}
                  </p>
                )}
              </div>

              {/* Description */}
              <div className="mb-6">
                <p className="text-sm text-gray-500">Description</p>
                <p className="whitespace-pre-line">{selectedProduct.description}</p>
              </div>

              {/* Rejection Reason */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rejection Reason (if rejecting)
                </label>
                <textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="input-field"
                  rows={3}
                  placeholder="Enter reason for rejection..."
                />
              </div>

              {/* Actions */}
              <div className="flex gap-4">
                <button
                  onClick={() => handleApprove(selectedProduct._id)}
                  disabled={processing}
                  className="btn-primary flex-1 flex items-center justify-center gap-2"
                >
                  <FiCheck /> {processing ? 'Processing...' : 'Approve'}
                </button>
                <button
                  onClick={() => handleReject(selectedProduct._id)}
                  disabled={processing}
                  className="btn-outline text-red-500 border-red-200 hover:bg-red-50 flex-1 flex items-center justify-center gap-2"
                >
                  <FiX /> {processing ? 'Processing...' : 'Reject'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PendingApprovals;
