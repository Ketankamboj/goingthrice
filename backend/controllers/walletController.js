const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { asyncHandler, ErrorResponse } = require('../utils/errorHandler');

// @desc    Get wallet balance
// @route   GET /api/wallet
// @access  Private
exports.getWallet = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id);

  res.status(200).json({
    success: true,
    data: {
      available: user.wallet.available,
      locked: user.wallet.locked,
      total: user.wallet.available + user.wallet.locked,
    },
  });
});

// @desc    Add money to wallet (Demo Payment Gateway)
// @route   POST /api/wallet/deposit
// @access  Private
exports.deposit = asyncHandler(async (req, res, next) => {
  const { amount, cardNumber, expiryDate, cvv, cardHolderName } = req.body;

  // Validate amount
  if (!amount || amount < 100) {
    return next(new ErrorResponse('Minimum deposit amount is ₹100', 400));
  }

  // Demo card validation (in production, use real payment gateway)
  if (!cardNumber || !expiryDate || !cvv || !cardHolderName) {
    return next(new ErrorResponse('Please provide all card details', 400));
  }

  // Simulate card validation
  const cardLast4 = cardNumber.slice(-4);

  // Demo: Accept any valid-looking card number
  if (cardNumber.length < 16) {
    return next(new ErrorResponse('Invalid card number', 400));
  }

  // Add money to wallet
  const user = await User.findById(req.user.id);
  user.wallet.available += amount;
  await user.save();

  // Create transaction record
  const transaction = await Transaction.create({
    user: user._id,
    type: 'deposit',
    amount: amount,
    description: `Deposit via card ending in ${cardLast4}`,
    balanceAfter: {
      available: user.wallet.available,
      locked: user.wallet.locked,
    },
    paymentDetails: {
      cardLast4,
      transactionId: `DEP-${Date.now()}`,
    },
  });

  res.status(200).json({
    success: true,
    message: `₹${amount} added to wallet successfully`,
    data: {
      wallet: user.wallet,
      transaction,
    },
  });
});

// @desc    Withdraw money from wallet
// @route   POST /api/wallet/withdraw
// @access  Private
exports.withdraw = asyncHandler(async (req, res, next) => {
  const { amount, bankAccount, ifscCode, accountHolderName } = req.body;

  // Validate amount
  if (!amount || amount < 100) {
    return next(new ErrorResponse('Minimum withdrawal amount is ₹100', 400));
  }

  // Validate bank details
  if (!bankAccount || !ifscCode || !accountHolderName) {
    return next(new ErrorResponse('Please provide all bank details', 400));
  }

  const user = await User.findById(req.user.id);

  // Check if user has sufficient balance
  if (user.wallet.available < amount) {
    return next(new ErrorResponse('Insufficient available balance', 400));
  }

  // Deduct from wallet
  user.wallet.available -= amount;
  await user.save();

  // Create transaction record
  const transaction = await Transaction.create({
    user: user._id,
    type: 'withdraw',
    amount: -amount,
    description: `Withdrawal to bank account ending in ${bankAccount.slice(-4)}`,
    balanceAfter: {
      available: user.wallet.available,
      locked: user.wallet.locked,
    },
    paymentDetails: {
      transactionId: `WIT-${Date.now()}`,
    },
  });

  res.status(200).json({
    success: true,
    message: `₹${amount} withdrawn successfully`,
    data: {
      wallet: user.wallet,
      transaction,
    },
  });
});

// @desc    Get transaction history
// @route   GET /api/wallet/transactions
// @access  Private
exports.getTransactions = asyncHandler(async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;
  const startIndex = (page - 1) * limit;

  const total = await Transaction.countDocuments({ user: req.user.id });
  const transactions = await Transaction.find({ user: req.user.id })
    .sort({ createdAt: -1 })
    .skip(startIndex)
    .limit(limit);

  res.status(200).json({
    success: true,
    count: transactions.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    data: transactions,
  });
});
