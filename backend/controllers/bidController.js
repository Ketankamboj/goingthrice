const Bid = require('../models/Bid');
const Product = require('../models/Product');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { asyncHandler, ErrorResponse } = require('../utils/errorHandler');
const { sendSMS, smsTemplates } = require('../utils/sendSMS');

// @desc    Place a bid
// @route   POST /api/bids/:productId
// @access  Private
exports.placeBid = asyncHandler(async (req, res, next) => {
  const { amount } = req.body;
  const productId = req.params.productId;

  const product = await Product.findById(productId).populate('seller', 'phone');

  if (!product) {
    return next(new ErrorResponse('Product not found', 404));
  }

  // Check if auction is live
  if (product.status !== 'live') {
    return next(new ErrorResponse('Auction is not active', 400));
  }

  // Check if auction has ended
  if (new Date() > new Date(product.auctionEnd)) {
    return next(new ErrorResponse('Auction has ended', 400));
  }

  // Seller cannot bid on own item
  if (product.seller._id.toString() === req.user.id) {
    return next(new ErrorResponse('You cannot bid on your own item', 400));
  }

  // Validate bid amount
  const minimumBid = product.currentPrice + product.minimumIncrement;
  if (amount < minimumBid) {
    return next(
      new ErrorResponse(
        `Bid must be at least ₹${minimumBid.toLocaleString()}`,
        400
      )
    );
  }

  // Calculate commission (2%)
  const commissionAmount = Math.round(amount * 0.02);
  const totalAmount = amount + commissionAmount;

  // Check user wallet balance
  const user = await User.findById(req.user.id);
  if (user.wallet.available < totalAmount) {
    return next(
      new ErrorResponse(
        `Insufficient balance. You need ₹${totalAmount.toLocaleString()} (bid + 2% commission)`,
        400
      )
    );
  }

  // Get previous highest bid to refund
  const previousHighestBid = await Bid.findOne({
    product: productId,
    status: 'active',
  }).populate('bidder');

  // Refund previous highest bidder
  if (previousHighestBid) {
    const previousBidder = await User.findById(previousHighestBid.bidder._id);
    
    // Release locked amount
    previousBidder.wallet.locked -= previousHighestBid.amountWithCommission;
    previousBidder.wallet.available += previousHighestBid.amountWithCommission;
    await previousBidder.save();

    // Update bid status
    previousHighestBid.status = 'outbid';
    previousHighestBid.refundedAt = new Date();
    await previousHighestBid.save();

    // Create refund transaction
    await Transaction.create({
      user: previousBidder._id,
      type: 'bid_release',
      amount: previousHighestBid.amountWithCommission,
      description: `Bid refunded - Outbid on ${product.title}`,
      reference: product._id,
      referenceModel: 'Product',
      balanceAfter: {
        available: previousBidder.wallet.available,
        locked: previousBidder.wallet.locked,
      },
    });

    // Send email to previous bidder
    await sendSMS(
      previousBidder.phone,
      smsTemplates.outbid(product.title, amount),
      previousBidder.email
    );
  }

  // Lock amount in user's wallet
  user.wallet.available -= totalAmount;
  user.wallet.locked += totalAmount;
  await user.save();

  // Create bid
  const bid = await Bid.create({
    product: productId,
    bidder: req.user.id,
    amount,
    amountWithCommission: totalAmount,
    commissionAmount,
    status: 'active',
  });

  // Create lock transaction
  await Transaction.create({
    user: user._id,
    type: 'bid_lock',
    amount: -totalAmount,
    description: `Bid placed on ${product.title}`,
    reference: product._id,
    referenceModel: 'Product',
    balanceAfter: {
      available: user.wallet.available,
      locked: user.wallet.locked,
    },
  });

  // Update product
  product.currentPrice = amount;
  product.currentHighestBidder = req.user.id;
  product.totalBids += 1;
  await product.save();

  // Emit socket event for real-time update
  const io = req.app.get('io');
  if (io) {
    io.emit('newBid', {
      productId,
      amount,
      bidder: {
        _id: req.user.id,
        name: req.user.name,
      },
      totalBids: product.totalBids,
    });
  }

  res.status(201).json({
    success: true,
    message: 'Bid placed successfully',
    data: {
      bid,
      wallet: user.wallet,
    },
  });
});

// @desc    Get my bids
// @route   GET /api/bids/my-bids
// @access  Private
exports.getMyBids = asyncHandler(async (req, res, next) => {
  const bids = await Bid.find({ bidder: req.user.id })
    .populate({
      path: 'product',
      select: 'title images currentPrice auctionEnd status',
      populate: {
        path: 'seller',
        select: 'name',
      },
    })
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: bids.length,
    data: bids,
  });
});

// @desc    Get bids for a product
// @route   GET /api/bids/product/:productId
// @access  Public
exports.getProductBids = asyncHandler(async (req, res, next) => {
  const bids = await Bid.find({ product: req.params.productId })
    .populate('bidder', 'name')
    .sort({ amount: -1 });

  res.status(200).json({
    success: true,
    count: bids.length,
    data: bids,
  });
});
