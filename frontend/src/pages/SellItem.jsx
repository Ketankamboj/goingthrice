import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiUpload, FiX, FiPlus } from 'react-icons/fi';
import api from '../services/api';
import toast from 'react-hot-toast';

const SellItem = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState([]);
  const [certificate, setCertificate] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    startingPrice: '',
    minimumIncrement: '',
    auctionStart: '',
    auctionEnd: '',
    city: '',
    area: '',
    landmark: '',
  });

  const categories = [
    'Coins & Currency',
    'Paintings & Art',
    'Jewelry & Gems',
    'Furniture',
    'Books & Manuscripts',
    'Watches & Clocks',
    'Pottery & Ceramics',
    'Weapons & Armor',
    'Vintage Electronics',
    'Collectibles & Memorabilia',
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    if (images.length + files.length > 5) {
      toast.error('Maximum 5 images allowed');
      return;
    }

    const newImages = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setImages((prev) => [...prev, ...newImages]);
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleCertificateUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCertificate({
        file,
        preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
        name: file.name,
      });
    }
  };

  const validateForm = () => {
    if (!formData.title || formData.title.length < 5) {
      toast.error('Title must be at least 5 characters');
      return false;
    }
    if (!formData.description || formData.description.length < 20) {
      toast.error('Description must be at least 20 characters');
      return false;
    }
    if (!formData.category) {
      toast.error('Please select a category');
      return false;
    }
    if (!formData.startingPrice || formData.startingPrice < 100) {
      toast.error('Starting price must be at least ₹100');
      return false;
    }

    const startPrice = parseInt(formData.startingPrice);
    const minIncrement = parseInt(formData.minimumIncrement);
    const minAllowed = Math.ceil(startPrice * 0.01);
    const maxAllowed = Math.ceil(startPrice * 0.20);

    if (minIncrement < minAllowed || minIncrement > maxAllowed) {
      toast.error(`Minimum increment must be between ₹${minAllowed} and ₹${maxAllowed} (1-20% of starting price)`);
      return false;
    }

    if (!formData.auctionStart || !formData.auctionEnd) {
      toast.error('Please set auction start and end times');
      return false;
    }

    const start = new Date(formData.auctionStart);
    const end = new Date(formData.auctionEnd);
    const now = new Date();

    if (start <= now) {
      toast.error('Auction start must be in the future');
      return false;
    }
    if (end <= start) {
      toast.error('Auction end must be after start');
      return false;
    }

    if (!formData.city || !formData.area) {
      toast.error('Please enter pickup location');
      return false;
    }

    if (images.length === 0) {
      toast.error('Please upload at least one image');
      return false;
    }

    if (!certificate) {
      toast.error('Please upload authentication certificate');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      const data = new FormData();
      data.append('title', formData.title);
      data.append('description', formData.description);
      data.append('category', formData.category);
      data.append('startingPrice', formData.startingPrice);
      data.append('minimumIncrement', formData.minimumIncrement);
      data.append('auctionStart', formData.auctionStart);
      data.append('auctionEnd', formData.auctionEnd);
      data.append('city', formData.city);
      data.append('area', formData.area);
      data.append('landmark', formData.landmark);

      images.forEach((img) => {
        data.append('images', img.file);
      });
      data.append('certificate', certificate.file);

      await api.post('/products', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      toast.success('Item submitted for approval!');
      navigate('/my-listings');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit item');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-gray-900">
          Sell Your Antique
        </h1>
        <p className="text-gray-500 mt-2">
          List your item and reach thousands of collectors
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic Info */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-semibold mb-4">Basic Information</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className="input-field"
                placeholder="e.g., Vintage Victorian Era Gold Pocket Watch"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={5}
                className="input-field"
                placeholder="Describe your item in detail - history, condition, provenance, dimensions..."
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category *
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleInputChange}
                className="input-field"
                required
              >
                <option value="">Select a category</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Images */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-semibold mb-4">Images</h2>
          <p className="text-sm text-gray-500 mb-4">
            Upload up to 5 high-quality images of your item (first image will be the cover)
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {images.map((img, index) => (
              <div key={index} className="relative aspect-square rounded-lg overflow-hidden border-2 border-gray-200">
                <img src={img.preview} alt="" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full hover:bg-red-600"
                >
                  <FiX size={14} />
                </button>
                {index === 0 && (
                  <span className="absolute bottom-1 left-1 text-xs bg-primary-500 text-white px-2 py-0.5 rounded">
                    Cover
                  </span>
                )}
              </div>
            ))}

            {images.length < 5 && (
              <label className="aspect-square rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer hover:border-primary-500 hover:bg-primary-50 transition-colors">
                <FiPlus className="text-gray-400" size={24} />
                <span className="text-xs text-gray-400 mt-1">Add Image</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            )}
          </div>
        </div>

        {/* Certificate */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-semibold mb-4">Authentication Certificate *</h2>
          <p className="text-sm text-gray-500 mb-4">
            Upload proof of authenticity (certificate, appraisal, or documentation)
          </p>

          {certificate ? (
            <div className="flex items-center p-4 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <p className="font-medium">{certificate.name}</p>
                {certificate.preview && (
                  <img src={certificate.preview} alt="" className="mt-2 h-20 rounded" />
                )}
              </div>
              <button
                type="button"
                onClick={() => setCertificate(null)}
                className="ml-4 p-2 text-red-500 hover:bg-red-50 rounded-lg"
              >
                <FiX size={20} />
              </button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-primary-500 hover:bg-primary-50 transition-colors">
              <FiUpload className="text-gray-400" size={32} />
              <span className="text-gray-500 mt-2">Upload Certificate (Image or PDF)</span>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={handleCertificateUpload}
                className="hidden"
              />
            </label>
          )}
        </div>

        {/* Pricing */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-semibold mb-4">Pricing</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Starting Price (₹) *
              </label>
              <input
                type="number"
                name="startingPrice"
                value={formData.startingPrice}
                onChange={handleInputChange}
                min="100"
                className="input-field"
                placeholder="e.g., 10000"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Minimum Bid Increment (₹) *
                <span className="text-xs text-gray-400 ml-1">(1-20% of starting price)</span>
              </label>
              <input
                type="number"
                name="minimumIncrement"
                value={formData.minimumIncrement}
                onChange={handleInputChange}
                className="input-field"
                placeholder="e.g., 500"
                required
              />
              {formData.startingPrice && (
                <p className="text-xs text-gray-500 mt-1">
                  Range: ₹{Math.ceil(formData.startingPrice * 0.01)} - ₹{Math.ceil(formData.startingPrice * 0.20)}
                </p>
              )}
            </div>
          </div>

          <div className="mt-4 p-4 bg-secondary-50 rounded-lg">
            <p className="text-sm text-secondary-800">
              💡 <strong>Commission:</strong> A 2% commission will be charged from both buyer and seller on successful sale.
            </p>
          </div>
        </div>

        {/* Auction Schedule */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-semibold mb-4">Auction Schedule</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Auction Start *
              </label>
              <input
                type="datetime-local"
                name="auctionStart"
                value={formData.auctionStart}
                onChange={handleInputChange}
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Auction End *
              </label>
              <input
                type="datetime-local"
                name="auctionEnd"
                value={formData.auctionEnd}
                onChange={handleInputChange}
                className="input-field"
                required
              />
            </div>
          </div>
        </div>

        {/* Pickup Location */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h2 className="text-lg font-semibold mb-4">Pickup Location</h2>
          <p className="text-sm text-gray-500 mb-4">
            Where will the buyer pick up the item after winning?
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                City *
              </label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleInputChange}
                className="input-field"
                placeholder="e.g., Mumbai"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Area *
              </label>
              <input
                type="text"
                name="area"
                value={formData.area}
                onChange={handleInputChange}
                className="input-field"
                placeholder="e.g., Andheri West"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Landmark (Optional)
              </label>
              <input
                type="text"
                name="landmark"
                value={formData.landmark}
                onChange={handleInputChange}
                className="input-field"
                placeholder="e.g., Near Metro Station"
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            type="submit"
            disabled={loading}
            className="btn-primary py-3 text-lg flex-1"
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin h-5 w-5 mr-2" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Submitting...
              </span>
            ) : (
              'Submit for Approval'
            )}
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn-outline py-3 flex-1"
          >
            Cancel
          </button>
        </div>

        <p className="text-sm text-gray-500 text-center">
          Your listing will be reviewed by our team before going live (usually within 24 hours)
        </p>
      </form>
    </div>
  );
};

export default SellItem;
