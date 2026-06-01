const Exchange = require('../models/Exchange');
const Product = require('../models/Product');
const User = require('../models/User');
const Bid = require('../models/Bid');
const Transaction = require('../models/Transaction');
const AdminWallet = require('../models/AdminWallet');
const Rating = require('../models/Rating');
const { asyncHandler, ErrorResponse } = require('../utils/errorHandler');
const { sendSMS, smsTemplates } = require('../utils/sendSMS');

// @desc    Get my exchanges
// @route   GET /api/exchanges
// @access  Private
exports.getMyExchanges = asyncHandler(async (req, res, next) => {
  const exchanges = await Exchange.find({
    $or: [{ buyer: req.user.id }, { seller: req.user.id }],
  })
    .populate('product', 'title images')
    .populate('buyer', 'name phone rating')
    .populate('seller', 'name phone rating')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: exchanges.length,
    data: exchanges,
  });
});

// @desc    Get single exchange
// @route   GET /api/exchanges/:id
// @access  Private
exports.getExchange = asyncHandler(async (req, res, next) => {
  const exchange = await Exchange.findById(req.params.id)
    .populate({
      path: 'product',
      select: 'title description images category pickupLocation startingPrice',
    })
    .populate('buyer', 'name phone email rating')
    .populate('seller', 'name phone email rating')
    .populate('winningBid');

  if (!exchange) {
    return next(new ErrorResponse('Exchange not found', 404));
  }

  // Check if user is buyer or seller
  if (
    exchange.buyer._id.toString() !== req.user.id &&
    exchange.seller._id.toString() !== req.user.id &&
    !req.user.isAdmin
  ) {
    return next(new ErrorResponse('Not authorized', 403));
  }

  // Check if both parties have rated
  const ratings = await Rating.find({ exchange: exchange._id });
  const userHasRated = ratings.some(
    (r) => r.rater.toString() === req.user.id
  );

  res.status(200).json({
    success: true,
    data: {
      exchange,
      userHasRated,
    },
  });
});

// @desc    Confirm exchange
// @route   POST /api/exchanges/:id/confirm
// @access  Private
exports.confirmExchange = asyncHandler(async (req, res, next) => {
  const exchange = await Exchange.findById(req.params.id)
    .populate('product', 'title')
    .populate('buyer', 'phone name')
    .populate('seller', 'phone name');

  if (!exchange) {
    return next(new ErrorResponse('Exchange not found', 404));
  }

  if (exchange.status !== 'pending') {
    return next(new ErrorResponse('Exchange is not pending', 400));
  }

  const isBuyer = exchange.buyer._id.toString() === req.user.id;
  const isSeller = exchange.seller._id.toString() === req.user.id;

  if (!isBuyer && !isSeller) {
    return next(new ErrorResponse('Not authorized', 403));
  }

  // Update confirmation status
  if (isBuyer && !exchange.buyerConfirmed) {
    exchange.buyerConfirmed = true;
    exchange.buyerConfirmedAt = new Date();
  } else if (isSeller && !exchange.sellerConfirmed) {
    exchange.sellerConfirmed = true;
    exchange.sellerConfirmedAt = new Date();
  } else {
    return next(new ErrorResponse('You have already confirmed', 400));
  }

  // Check if both have confirmed
  if (exchange.buyerConfirmed && exchange.sellerConfirmed) {
    // Complete the exchange
    // Note: Actual money exchange happens OFFLINE in person
    // App only handles 2% commission from both buyer and seller
    exchange.status = 'completed';
    exchange.completedAt = new Date();

    // Get users
    const buyer = await User.findById(exchange.buyer._id);
    const seller = await User.findById(exchange.seller._id);
    const adminWallet = await AdminWallet.getWallet();

    // Calculate what should have been locked
    const expectedLocked = exchange.finalAmount + exchange.buyerCommission;
    
    // Handle buyer's wallet - unlock the locked amount and deduct commission
    // If locked amount is less than expected (legacy data), adjust accordingly
    const actualLocked = Math.min(buyer.wallet.locked, expectedLocked);
    
    if (actualLocked > 0) {
      buyer.wallet.locked -= actualLocked;
      // Return main amount minus commission (or whatever was actually locked minus commission)
      const refundAmount = Math.max(0, actualLocked - exchange.buyerCommission);
      buyer.wallet.available += refundAmount;
      
      // Create buyer refund transaction
      if (refundAmount > 0) {
        await Transaction.create({
          user: buyer._id,
          type: 'refund',
          amount: refundAmount,
          description: `Locked amount returned for ${exchange.product.title} (paid offline)`,
          reference: exchange._id,
          referenceModel: 'Exchange',
          balanceAfter: {
            available: buyer.wallet.available,
            locked: buyer.wallet.locked,
          },
        });
      }
    } else {
      // No locked amount - deduct commission from available if possible
      if (buyer.wallet.available >= exchange.buyerCommission) {
        buyer.wallet.available -= exchange.buyerCommission;
      }
    }
    
    await buyer.save();

    // Create buyer commission transaction
    await Transaction.create({
      user: buyer._id,
      type: 'commission',
      amount: -exchange.buyerCommission,
      description: `2% buyer commission for ${exchange.product.title}`,
      reference: exchange._id,
      referenceModel: 'Exchange',
      balanceAfter: {
        available: buyer.wallet.available,
        locked: buyer.wallet.locked,
      },
    });

    // Seller: Deduct 2% commission from available balance (if they have it)
    if (seller.wallet.available >= exchange.sellerCommission) {
      seller.wallet.available -= exchange.sellerCommission;
    }
    await seller.save();

    // Create seller commission transaction
    await Transaction.create({
      user: seller._id,
      type: 'commission',
      amount: -exchange.sellerCommission,
      description: `2% seller commission for ${exchange.product.title}`,
      reference: exchange._id,
      referenceModel: 'Exchange',
      balanceAfter: {
        available: seller.wallet.available,
        locked: seller.wallet.locked,
      },
    });

    // Add commission to admin wallet (2% from buyer + 2% from seller)
    const totalCommission = exchange.buyerCommission + exchange.sellerCommission;
    await adminWallet.addCommission(
      totalCommission,
      `Commission from sale of ${exchange.product.title} (2% buyer + 2% seller)`,
      exchange._id
    );

    // Update product status
    await Product.findByIdAndUpdate(exchange.product._id, { status: 'sold' });

    // Send email to both parties
    await sendSMS(
      exchange.buyer.phone,
      smsTemplates.exchangeConfirmed(exchange.product.title),
      exchange.buyer.email
    );
    await sendSMS(
      exchange.seller.phone,
      smsTemplates.exchangeConfirmed(exchange.product.title),
      exchange.seller.email
    );
  }

  await exchange.save();

  res.status(200).json({
    success: true,
    message: exchange.status === 'completed'
      ? 'Exchange completed successfully!'
      : 'Confirmation recorded. Waiting for other party.',
    data: exchange,
  });
});

// @desc    Cancel exchange
// @route   POST /api/exchanges/:id/cancel
// @access  Private
exports.cancelExchange = asyncHandler(async (req, res, next) => {
  const exchange = await Exchange.findById(req.params.id)
    .populate('product', 'title')
    .populate('buyer', 'phone')
    .populate('seller', 'phone');

  if (!exchange) {
    return next(new ErrorResponse('Exchange not found', 404));
  }

  if (exchange.status !== 'pending') {
    return next(new ErrorResponse('Exchange cannot be cancelled', 400));
  }

  const isBuyer = exchange.buyer._id.toString() === req.user.id;
  const isSeller = exchange.seller._id.toString() === req.user.id;

  if (!isBuyer && !isSeller) {
    return next(new ErrorResponse('Not authorized', 403));
  }

  const penaltyAmount = 1000;
  const adminWallet = await AdminWallet.getWallet();

  if (isBuyer) {
    // Buyer cancels
    exchange.status = 'buyer_cancelled';

    const buyer = await User.findById(exchange.buyer._id);
    const lockedAmount = exchange.finalAmount + exchange.buyerCommission;

    // Release locked amount minus penalty
    buyer.wallet.locked -= lockedAmount;
    buyer.wallet.available += lockedAmount - penaltyAmount;
    await buyer.save();

    // Create transaction
    await Transaction.create({
      user: buyer._id,
      type: 'penalty_refund',
      amount: lockedAmount - penaltyAmount,
      description: `Refund after cancellation (₹${penaltyAmount} penalty) - ${exchange.product.title}`,
      reference: exchange._id,
      referenceModel: 'Exchange',
      balanceAfter: {
        available: buyer.wallet.available,
        locked: buyer.wallet.locked,
      },
    });

    // Add penalty to admin
    await adminWallet.addPenalty(
      penaltyAmount,
      `Cancellation penalty from buyer - ${exchange.product.title}`,
      buyer._id
    );

    // Send email
    await sendSMS(
      buyer.phone,
      smsTemplates.penaltyCharged(penaltyAmount, 'Exchange cancellation'),
      buyer.email
    );
  } else {
    // Seller cancels
    exchange.status = 'seller_cancelled';

    const seller = await User.findById(exchange.seller._id);
    const buyer = await User.findById(exchange.buyer._id);

    // Full refund to buyer
    const lockedAmount = exchange.finalAmount + exchange.buyerCommission;
    buyer.wallet.locked -= lockedAmount;
    buyer.wallet.available += lockedAmount;
    await buyer.save();

    // Create refund transaction for buyer
    await Transaction.create({
      user: buyer._id,
      type: 'refund',
      amount: lockedAmount,
      description: `Full refund - Seller cancelled - ${exchange.product.title}`,
      reference: exchange._id,
      referenceModel: 'Exchange',
      balanceAfter: {
        available: buyer.wallet.available,
        locked: buyer.wallet.locked,
      },
    });

    // Deduct penalty from seller
    seller.wallet.available -= penaltyAmount;
    if (seller.wallet.available < 0) {
      seller.wallet.available = 0;
    }
    await seller.save();

    // Create penalty transaction for seller
    await Transaction.create({
      user: seller._id,
      type: 'penalty',
      amount: -penaltyAmount,
      description: `Cancellation penalty - ${exchange.product.title}`,
      reference: exchange._id,
      referenceModel: 'Exchange',
      balanceAfter: {
        available: seller.wallet.available,
        locked: seller.wallet.locked,
      },
    });

    // Add penalty to admin
    await adminWallet.addPenalty(
      penaltyAmount,
      `Cancellation penalty from seller - ${exchange.product.title}`,
      seller._id
    );

    // Send email
    await sendSMS(
      seller.phone,
      smsTemplates.penaltyCharged(penaltyAmount, 'Exchange cancellation'),
      seller.email
    );
  }

  // Update product status
  await Product.findByIdAndUpdate(exchange.product._id, { status: 'cancelled' });

  await exchange.save();

  res.status(200).json({
    success: true,
    message: `Exchange cancelled. ₹${penaltyAmount} penalty charged.`,
    data: exchange,
  });
});

// @desc    Rate other party
// @route   POST /api/exchanges/:id/rate
// @access  Private
exports.rateExchange = asyncHandler(async (req, res, next) => {
  const { rating, comment } = req.body;

  const exchange = await Exchange.findById(req.params.id);

  if (!exchange) {
    return next(new ErrorResponse('Exchange not found', 404));
  }

  if (exchange.status !== 'completed') {
    return next(new ErrorResponse('Can only rate completed exchanges', 400));
  }

  const isBuyer = exchange.buyer.toString() === req.user.id;
  const isSeller = exchange.seller.toString() === req.user.id;

  if (!isBuyer && !isSeller) {
    return next(new ErrorResponse('Not authorized', 403));
  }

  // Determine who is being rated
  const ratedUser = isBuyer ? exchange.seller : exchange.buyer;

  // Check if already rated
  const existingRating = await Rating.findOne({
    exchange: exchange._id,
    rater: req.user.id,
  });

  if (existingRating) {
    return next(new ErrorResponse('You have already rated this exchange', 400));
  }

  // Create rating
  await Rating.create({
    exchange: exchange._id,
    rater: req.user.id,
    rated: ratedUser,
    rating,
    comment,
  });

  res.status(201).json({
    success: true,
    message: 'Rating submitted successfully',
  });
});

// @desc    Get receipt data
// @route   GET /api/exchanges/:id/receipt
// @access  Private
exports.getReceipt = asyncHandler(async (req, res, next) => {
  const exchange = await Exchange.findById(req.params.id)
    .populate({
      path: 'product',
      select: 'title description images category pickupLocation startingPrice auctionStart auctionEnd totalBids',
    })
    .populate('buyer', 'name phone email rating')
    .populate('seller', 'name phone email rating')
    .populate('winningBid');

  if (!exchange) {
    return next(new ErrorResponse('Exchange not found', 404));
  }

  if (exchange.status !== 'completed') {
    return next(new ErrorResponse('Receipt only available for completed exchanges', 400));
  }

  // Check if user is buyer or seller
  if (
    exchange.buyer._id.toString() !== req.user.id &&
    exchange.seller._id.toString() !== req.user.id &&
    !req.user.isAdmin
  ) {
    return next(new ErrorResponse('Not authorized', 403));
  }

  // Generate receipt data
  const receiptData = {
    receiptNumber: exchange.receiptNumber,
    transactionId: exchange.transactionId,
    dateOfIssue: exchange.completedAt,
    item: {
      title: exchange.product.title,
      category: exchange.product.category,
      image: exchange.product.images[0]?.url,
      pickupLocation: exchange.product.pickupLocation,
    },
    auction: {
      startDate: exchange.product.auctionStart,
      endDate: exchange.product.auctionEnd,
      startingPrice: exchange.product.startingPrice,
      totalBids: exchange.product.totalBids,
      winningBid: exchange.finalAmount,
    },
    seller: {
      name: exchange.seller.name,
      phone: exchange.seller.phone,
      email: exchange.seller.email,
      rating: exchange.seller.rating,
    },
    buyer: {
      name: exchange.buyer.name,
      phone: exchange.buyer.phone,
      email: exchange.buyer.email,
      rating: exchange.buyer.rating,
    },
    payment: {
      winningBidAmount: exchange.finalAmount,
      buyerCommission: exchange.buyerCommission,
      totalPaidByBuyer: exchange.finalAmount + exchange.buyerCommission,
      sellerCommission: exchange.sellerCommission,
      totalReceivedBySeller: exchange.finalAmount - exchange.sellerCommission,
    },
    exchange: {
      buyerConfirmedAt: exchange.buyerConfirmedAt,
      sellerConfirmedAt: exchange.sellerConfirmedAt,
      completedAt: exchange.completedAt,
      status: exchange.status,
    },
  };

  res.status(200).json({
    success: true,
    data: receiptData,
  });
});
