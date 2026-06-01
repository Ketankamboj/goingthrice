const User = require('../models/User');
const Product = require('../models/Product');
const Exchange = require('../models/Exchange');
const Transaction = require('../models/Transaction');
const AdminWallet = require('../models/AdminWallet');
const { asyncHandler, ErrorResponse } = require('../utils/errorHandler');
const { sendSMS, smsTemplates } = require('../utils/sendSMS');

// @desc    Get admin dashboard stats
// @route   GET /api/admin/dashboard
// @access  Private/Admin
exports.getDashboard = asyncHandler(async (req, res, next) => {
  const totalUsers = await User.countDocuments({ isAdmin: false });
  const totalProducts = await Product.countDocuments();
  const pendingApprovals = await Product.countDocuments({ status: 'pending' });
  const liveAuctions = await Product.countDocuments({ status: 'live' });
  const completedSales = await Exchange.countDocuments({ status: 'completed' });
  const pendingExchanges = await Exchange.countDocuments({ status: 'pending' });

  const adminWallet = await AdminWallet.getWallet();

  // Get recent transactions
  const recentTransactions = adminWallet.transactions
    .slice(-10)
    .reverse();

  // Get sales stats (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const recentSales = await Exchange.find({
    status: 'completed',
    completedAt: { $gte: thirtyDaysAgo },
  });

  const totalRevenue = recentSales.reduce(
    (sum, sale) => sum + sale.buyerCommission + sale.sellerCommission,
    0
  );

  res.status(200).json({
    success: true,
    data: {
      stats: {
        totalUsers,
        totalProducts,
        pendingApprovals,
        liveAuctions,
        completedSales,
        pendingExchanges,
      },
      adminWallet: {
        balance: adminWallet.balance,
        recentTransactions,
      },
      revenue: {
        last30Days: totalRevenue,
        salesCount: recentSales.length,
      },
    },
  });
});

// @desc    Get pending products for approval
// @route   GET /api/admin/products/pending
// @access  Private/Admin
exports.getPendingProducts = asyncHandler(async (req, res, next) => {
  const products = await Product.find({ status: 'pending' })
    .populate('seller', 'name email phone rating')
    .sort({ createdAt: 1 });

  res.status(200).json({
    success: true,
    count: products.length,
    data: products,
  });
});

// @desc    Approve product
// @route   PUT /api/admin/products/:id/approve
// @access  Private/Admin
exports.approveProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id).populate(
    'seller',
    'phone'
  );

  if (!product) {
    return next(new ErrorResponse('Product not found', 404));
  }

  if (product.status !== 'pending') {
    return next(new ErrorResponse('Product is not pending approval', 400));
  }

  // Set auction times (start now or as per original)
  const now = new Date();
  if (new Date(product.auctionStart) < now) {
    product.auctionStart = now;
    // Recalculate end time based on original duration
    const originalDuration =
      new Date(product.auctionEnd) - new Date(product.createdAt);
    product.auctionEnd = new Date(now.getTime() + originalDuration);
  }

  product.status = 'approved';
  await product.save();

  // Send email to seller
  await sendSMS(
    product.seller.phone,
    smsTemplates.productApproved(product.title),
    product.seller.email
  );

  res.status(200).json({
    success: true,
    message: 'Product approved successfully',
    data: product,
  });
});

// @desc    Reject product
// @route   PUT /api/admin/products/:id/reject
// @access  Private/Admin
exports.rejectProduct = asyncHandler(async (req, res, next) => {
  const { reason } = req.body;

  if (!reason) {
    return next(new ErrorResponse('Please provide rejection reason', 400));
  }

  const product = await Product.findById(req.params.id).populate(
    'seller',
    'phone'
  );

  if (!product) {
    return next(new ErrorResponse('Product not found', 404));
  }

  if (product.status !== 'pending') {
    return next(new ErrorResponse('Product is not pending approval', 400));
  }

  product.status = 'rejected';
  product.rejectionReason = reason;
  await product.save();

  // Send email to seller
  await sendSMS(
    product.seller.phone,
    smsTemplates.productRejected(product.title, reason),
    product.seller.email
  );

  res.status(200).json({
    success: true,
    message: 'Product rejected',
    data: product,
  });
});

// @desc    Remove product (only after auction ends)
// @route   DELETE /api/admin/products/:id
// @access  Private/Admin
exports.removeProduct = asyncHandler(async (req, res, next) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return next(new ErrorResponse('Product not found', 404));
  }

  // Can only remove products that are not in active bidding
  if (product.status === 'live') {
    return next(
      new ErrorResponse('Cannot remove product during active auction', 400)
    );
  }

  await product.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Product removed successfully',
  });
});

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
exports.getUsers = asyncHandler(async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;
  const startIndex = (page - 1) * limit;

  let query = { isAdmin: false };

  // Search by name or email
  if (req.query.search) {
    query.$or = [
      { name: new RegExp(req.query.search, 'i') },
      { email: new RegExp(req.query.search, 'i') },
    ];
  }

  // Filter by banned status
  if (req.query.banned === 'true') {
    query.isBanned = true;
  }

  const total = await User.countDocuments(query);
  const users = await User.find(query)
    .select('-password')
    .sort({ createdAt: -1 })
    .skip(startIndex)
    .limit(limit);

  res.status(200).json({
    success: true,
    count: users.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    data: users,
  });
});

// @desc    Ban/Unban user
// @route   PUT /api/admin/users/:id/ban
// @access  Private/Admin
exports.toggleBanUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return next(new ErrorResponse('User not found', 404));
  }

  if (user.isAdmin) {
    return next(new ErrorResponse('Cannot ban admin users', 400));
  }

  user.isBanned = !user.isBanned;
  await user.save();

  res.status(200).json({
    success: true,
    message: user.isBanned ? 'User banned successfully' : 'User unbanned successfully',
    data: user,
  });
});

// @desc    Warn user
// @route   PUT /api/admin/users/:id/warn
// @access  Private/Admin
exports.warnUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return next(new ErrorResponse('User not found', 404));
  }

  user.warnings += 1;

  // Auto-ban after 3 warnings
  if (user.warnings >= 3) {
    user.isBanned = true;
  }

  await user.save();

  res.status(200).json({
    success: true,
    message: `Warning issued. Total warnings: ${user.warnings}`,
    data: user,
  });
});

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
exports.deleteUser = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    return next(new ErrorResponse('User not found', 404));
  }

  if (user.isAdmin) {
    return next(new ErrorResponse('Cannot delete admin users', 400));
  }

  // Check if user has any active bids or exchanges
  const activeBids = await Product.find({
    'bids.user': user._id,
    status: 'live',
  });

  if (activeBids.length > 0) {
    return next(new ErrorResponse('Cannot delete user with active bids', 400));
  }

  const pendingExchanges = await Exchange.find({
    $or: [{ buyer: user._id }, { seller: user._id }],
    status: 'pending',
  });

  if (pendingExchanges.length > 0) {
    return next(new ErrorResponse('Cannot delete user with pending exchanges', 400));
  }

  // Delete user's products that are not in active auction
  await Product.deleteMany({
    seller: user._id,
    status: { $nin: ['live'] },
  });

  // Delete the user
  await user.deleteOne();

  res.status(200).json({
    success: true,
    message: 'User deleted successfully',
  });
});

// @desc    Get admin transactions (commission and penalties)
// @route   GET /api/admin/transactions
// @access  Private/Admin
exports.getTransactions = asyncHandler(async (req, res, next) => {
  const adminWallet = await AdminWallet.getWallet();
  
  let transactions = adminWallet.transactions || [];
  
  // Filter by type if specified
  if (req.query.type && req.query.type !== 'all') {
    transactions = transactions.filter(tx => tx.type === req.query.type);
  }
  
  // Sort by date descending
  transactions = transactions.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  
  // Pagination
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 50;
  const startIndex = (page - 1) * limit;
  const total = transactions.length;
  
  const paginatedTransactions = transactions.slice(startIndex, startIndex + limit);

  res.status(200).json({
    success: true,
    count: paginatedTransactions.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    data: paginatedTransactions,
  });
});

// @desc    Get admin wallet
// @route   GET /api/admin/wallet
// @access  Private/Admin
exports.getAdminWallet = asyncHandler(async (req, res, next) => {
  const adminWallet = await AdminWallet.getWallet();
  
  // Calculate totals
  const totalCommission = adminWallet.transactions
    .filter(tx => tx.type === 'commission')
    .reduce((sum, tx) => sum + tx.amount, 0);
    
  const totalPenalties = adminWallet.transactions
    .filter(tx => tx.type === 'penalty')
    .reduce((sum, tx) => sum + tx.amount, 0);

  res.status(200).json({
    success: true,
    data: {
      totalBalance: adminWallet.balance,
      totalCommission,
      totalPenalties,
      recentTransactions: adminWallet.transactions.slice(-10).reverse(),
    },
  });
});

// @desc    Get all products
// @route   GET /api/admin/products
// @access  Private/Admin
exports.getAllProducts = asyncHandler(async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;
  const startIndex = (page - 1) * limit;

  let query = {};

  // Filter by status
  if (req.query.status) {
    query.status = req.query.status;
  }

  const total = await Product.countDocuments(query);
  const products = await Product.find(query)
    .populate('seller', 'name email')
    .sort({ createdAt: -1 })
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

// @desc    Get all exchanges
// @route   GET /api/admin/exchanges
// @access  Private/Admin
exports.getAllExchanges = asyncHandler(async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;
  const startIndex = (page - 1) * limit;

  let query = {};

  // Filter by status
  if (req.query.status) {
    query.status = req.query.status;
  }

  const total = await Exchange.countDocuments(query);
  const exchanges = await Exchange.find(query)
    .populate('product', 'title')
    .populate('buyer', 'name email')
    .populate('seller', 'name email')
    .sort({ createdAt: -1 })
    .skip(startIndex)
    .limit(limit);

  res.status(200).json({
    success: true,
    count: exchanges.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    data: exchanges,
  });
});
