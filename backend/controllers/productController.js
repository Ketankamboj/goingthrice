const Product = require('../models/Product');
const User = require('../models/User');
const Bid = require('../models/Bid');
const { asyncHandler, ErrorResponse } = require('../utils/errorHandler');
const { sendSMS, smsTemplates } = require('../utils/sendSMS');

// @desc    Create new product listing
// @route   POST /api/products
// @access  Private
exports.createProduct = asyncHandler(async (req, res, next) => {
  const {
    title,
    description,
    category,
    startingPrice,
    minimumIncrement,
    auctionStart,
    auctionEnd,
    city,
    area,
    landmark,
  } = req.body;

  // Validate minimum increment (1% - 20% of starting price)
  const minAllowed = Math.ceil(startingPrice * 0.01);
  const maxAllowed = Math.ceil(startingPrice * 0.20);
  
  if (minimumIncrement < minAllowed || minimumIncrement > maxAllowed) {
    return next(
      new ErrorResponse(`Minimum increment must be between ₹${minAllowed} and ₹${maxAllowed} (1-20% of starting price)`, 400)
    );
  }

  // Calculate percentage for storage
  const minimumIncrementPercentage = Math.round((minimumIncrement / startingPrice) * 100);

  // Process uploaded images
  if (!req.files || !req.files.images || req.files.images.length === 0) {
    return next(new ErrorResponse('Please upload at least one image', 400));
  }

  if (!req.files.certificate || req.files.certificate.length === 0) {
    return next(new ErrorResponse('Please upload certificate/document', 400));
  }

  // Create URLs for local files
  const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
  
  const images = req.files.images.map((file) => ({
    url: `${baseUrl}/uploads/products/${file.filename}`,
    publicId: file.filename,
  }));

  const certificate = {
    url: `${baseUrl}/uploads/certificates/${req.files.certificate[0].filename}`,
    publicId: req.files.certificate[0].filename,
  };

  const product = await Product.create({
    seller: req.user.id,
    title,
    description,
    category,
    images,
    certificate,
    startingPrice,
    currentPrice: startingPrice,
    minimumIncrement: parseInt(minimumIncrement),
    minimumIncrementPercentage,
    auctionStart: new Date(auctionStart),
    auctionEnd: new Date(auctionEnd),
    pickupLocation: {
      city,
      area,
      landmark: landmark || '',
    },
    status: 'pending', // Pending admin approval
  });

  res.status(201).json({
    success: true,
    message: 'Product submitted for approval',
    data: product,
  });
});

// @desc    Get all live products
// @route   GET /api/products
// @access  Public
exports.getProducts = asyncHandler(async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 12;
  const startIndex = (page - 1) * limit;

  // Build query
  let query = { status: 'live' };

  // Category filter
  if (req.query.category) {
    query.category = req.query.category;
  }

  // Price range filter
  if (req.query.minPrice || req.query.maxPrice) {
    query.currentPrice = {};
    if (req.query.minPrice) {
      query.currentPrice.$gte = parseInt(req.query.minPrice);
    }
    if (req.query.maxPrice) {
      query.currentPrice.$lte = parseInt(req.query.maxPrice);
    }
  }

  // Location filter
  if (req.query.city) {
    query['pickupLocation.city'] = new RegExp(req.query.city, 'i');
  }

  // Search by title
  if (req.query.search) {
    query.title = new RegExp(req.query.search, 'i');
  }

  // Sort options
  let sortOption = { createdAt: -1 };
  if (req.query.sort) {
    switch (req.query.sort) {
      case 'price_low':
        sortOption = { currentPrice: 1 };
        break;
      case 'price_high':
        sortOption = { currentPrice: -1 };
        break;
      case 'ending_soon':
        sortOption = { auctionEnd: 1 };
        break;
      case 'newest':
        sortOption = { createdAt: -1 };
        break;
      case 'most_bids':
        sortOption = { totalBids: -1 };
        break;
    }
  }

  const total = await Product.countDocuments(query);
  const products = await Product.find(query)
    .populate('seller', 'name rating')
    .populate('currentHighestBidder', 'name')
    .sort(sortOption)
    .skip(startIndex)
    .limit(limit);

  res.status(200).json({
    success: true,
    count: products.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    data: products,
  });
});

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
exports.getProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id)
    .populate('seller', 'name phone rating')
    .populate('currentHighestBidder', 'name');

  if (!product) {
    return next(new ErrorResponse('Product not found', 404));
  }

  // Get bid history
  const bids = await Bid.find({ product: product._id })
    .populate('bidder', 'name')
    .sort({ createdAt: -1 })
    .limit(20);

  res.status(200).json({
    success: true,
    data: {
      product,
      bids,
    },
  });
});

// @desc    Get my listings
// @route   GET /api/products/my-listings
// @access  Private
exports.getMyListings = asyncHandler(async (req, res, next) => {
  const products = await Product.find({ seller: req.user.id })
    .sort({ createdAt: -1 })
    .populate('currentHighestBidder', 'name');

  res.status(200).json({
    success: true,
    count: products.length,
    data: products,
  });
});

// @desc    Get categories
// @route   GET /api/products/categories
// @access  Public
exports.getCategories = asyncHandler(async (req, res, next) => {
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

  res.status(200).json({
    success: true,
    data: categories,
  });
});

// @desc    Add to watchlist
// @route   POST /api/products/:id/watchlist
// @access  Private
exports.addToWatchlist = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return next(new ErrorResponse('Product not found', 404));
  }

  const user = await User.findById(req.user.id);

  // Check if already in watchlist
  if (user.watchlist.includes(product._id)) {
    return next(new ErrorResponse('Product already in watchlist', 400));
  }

  user.watchlist.push(product._id);
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Added to watchlist',
  });
});

// @desc    Remove from watchlist
// @route   DELETE /api/products/:id/watchlist
// @access  Private
exports.removeFromWatchlist = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id);

  user.watchlist = user.watchlist.filter(
    (id) => id.toString() !== req.params.id
  );
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Removed from watchlist',
  });
});

// @desc    Get watchlist
// @route   GET /api/products/watchlist
// @access  Private
exports.getWatchlist = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id).populate({
    path: 'watchlist',
    populate: {
      path: 'seller',
      select: 'name rating',
    },
  });

  res.status(200).json({
    success: true,
    count: user.watchlist.length,
    data: user.watchlist,
  });
});
