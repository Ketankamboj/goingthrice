const cron = require('node-cron');
const Product = require('../models/Product');
const Bid = require('../models/Bid');
const User = require('../models/User');
const Exchange = require('../models/Exchange');
const Transaction = require('../models/Transaction');
const AdminWallet = require('../models/AdminWallet');
const { sendSMS, smsTemplates } = require('./sendSMS');

// Initialize Socket.io reference
let io;

const setSocketIO = (socketIO) => {
  io = socketIO;
};

// Start auction when time comes (every minute)
const startAuctions = async () => {
  try {
    const now = new Date();
    const products = await Product.find({
      status: 'approved',
      auctionStart: { $lte: now },
    });

    for (const product of products) {
      product.status = 'live';
      await product.save();

      if (io) {
        io.emit('auctionStarted', { productId: product._id });
      }
    }
  } catch (error) {
    console.error('Error starting auctions:', error);
  }
};

// End auctions when time expires (every minute)
const endAuctions = async () => {
  try {
    const now = new Date();
    const products = await Product.find({
      status: 'live',
      auctionEnd: { $lte: now },
    }).populate('seller', 'phone email name');

    for (const product of products) {
      const winningBid = await Bid.findOne({
        product: product._id,
        status: 'active',
      })
        .sort({ amount: -1 })
        .populate('bidder', 'phone email name');

      if (winningBid) {
        // Auction has a winner
        product.status = 'ended';
        await product.save();

        // Update winning bid status
        winningBid.status = 'won';
        await winningBid.save();

        // Create exchange record with 3-day deadline
        const deadline = new Date();
        deadline.setDate(deadline.getDate() + 3);

        await Exchange.create({
          product: product._id,
          buyer: winningBid.bidder._id,
          seller: product.seller._id,
          winningBid: winningBid._id,
          finalAmount: winningBid.amount,
          buyerCommission: winningBid.commissionAmount,
          sellerCommission: Math.round(winningBid.amount * 0.02),
          deadline,
        });

        // Send email to winner
        await sendSMS(
          winningBid.bidder.phone,
          smsTemplates.auctionWon(product.title, winningBid.amount),
          winningBid.bidder.email
        );

        // Send email to seller
        await sendSMS(
          product.seller.phone,
          smsTemplates.itemSold(product.title, winningBid.amount),
          product.seller.email
        );

        if (io) {
          io.emit('auctionEnded', {
            productId: product._id,
            winnerId: winningBid.bidder._id,
            winningAmount: winningBid.amount,
          });
        }
      } else {
        // No bids - auction unsold
        product.status = 'unsold';
        await product.save();

        // Send email to seller
        await sendSMS(
          product.seller.phone,
          smsTemplates.itemNotSold(product.title),
          product.seller.email
        );

        if (io) {
          io.emit('auctionEnded', {
            productId: product._id,
            winnerId: null,
            winningAmount: null,
          });
        }
      }
    }
  } catch (error) {
    console.error('Error ending auctions:', error);
  }
};

// Send reminders for auctions ending soon (1 hour before)
const sendEndingSoonReminders = async () => {
  try {
    const now = new Date();
    const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);

    const products = await Product.find({
      status: 'live',
      auctionEnd: {
        $gte: now,
        $lte: oneHourLater,
      },
    });

    for (const product of products) {
      // Get all bidders and watchlist users
      const bids = await Bid.find({ product: product._id }).populate(
        'bidder',
        'phone email'
      );
      const watchlistUsers = await User.find({
        watchlist: product._id,
      }).select('phone email');

      const usersToNotify = new Map();

      bids.forEach((bid) => usersToNotify.set(bid.bidder.phone, bid.bidder.email));
      watchlistUsers.forEach((user) => usersToNotify.set(user.phone, user.email));

      for (const [phone, email] of usersToNotify) {
        await sendSMS(phone, smsTemplates.auctionEndingSoon(product.title, '1 hour'), email);
      }

    }
  } catch (error) {
    console.error('Error sending reminders:', error);
  }
};

// Check for expired exchanges and apply penalties
const checkExpiredExchanges = async () => {
  try {
    const now = new Date();
    const expiredExchanges = await Exchange.find({
      status: 'pending',
      deadline: { $lte: now },
    })
      .populate('buyer', 'phone email name wallet')
      .populate('seller', 'phone email name wallet')
      .populate('product', 'title');

    for (const exchange of expiredExchanges) {
      const adminWallet = await AdminWallet.getWallet();
      const penaltyAmount = 1000;

      // Penalty for buyer
      const buyerUser = await User.findById(exchange.buyer._id);
      const buyerLockedAmount = exchange.finalAmount + exchange.buyerCommission;

      // Release locked amount minus penalty
      buyerUser.wallet.locked -= buyerLockedAmount;
      buyerUser.wallet.available += buyerLockedAmount - penaltyAmount;
      await buyerUser.save();

      // Create transaction for buyer penalty
      await Transaction.create({
        user: buyerUser._id,
        type: 'penalty_refund',
        amount: buyerLockedAmount - penaltyAmount,
        description: `Refund after exchange expiry (₹${penaltyAmount} penalty deducted) - ${exchange.product.title}`,
        reference: exchange._id,
        referenceModel: 'Exchange',
        balanceAfter: {
          available: buyerUser.wallet.available,
          locked: buyerUser.wallet.locked,
        },
      });

      // Penalty for seller
      const sellerUser = await User.findById(exchange.seller._id);
      sellerUser.wallet.available -= penaltyAmount;
      if (sellerUser.wallet.available < 0) {
        sellerUser.wallet.available = 0;
      }
      await sellerUser.save();

      // Create transaction for seller penalty
      await Transaction.create({
        user: sellerUser._id,
        type: 'penalty',
        amount: -penaltyAmount,
        description: `Penalty for exchange expiry - ${exchange.product.title}`,
        reference: exchange._id,
        referenceModel: 'Exchange',
        balanceAfter: {
          available: sellerUser.wallet.available,
          locked: sellerUser.wallet.locked,
        },
      });

      // Add penalties to admin wallet
      await adminWallet.addPenalty(
        penaltyAmount * 2,
        `Penalty from both parties - Exchange expired - ${exchange.product.title}`,
        exchange._id
      );

      // Update exchange status
      exchange.status = 'expired';
      await exchange.save();

      // Update product status
      await Product.findByIdAndUpdate(exchange.product._id, {
        status: 'cancelled',
      });

      // Send email notifications
      await sendSMS(
        buyerUser.phone,
        smsTemplates.penaltyCharged(penaltyAmount, 'Exchange deadline expired'),
        buyerUser.email
      );
      await sendSMS(
        sellerUser.phone,
        smsTemplates.penaltyCharged(penaltyAmount, 'Exchange deadline expired'),
        sellerUser.email
      );
    }
  } catch (error) {
    console.error('Error checking expired exchanges:', error);
  }
};

// Send daily exchange reminders
const sendExchangeReminders = async () => {
  try {
    const pendingExchanges = await Exchange.find({
      status: 'pending',
    })
      .populate('buyer', 'phone email')
      .populate('seller', 'phone email')
      .populate('product', 'title');

    for (const exchange of pendingExchanges) {
      const now = new Date();
      const deadline = new Date(exchange.deadline);
      const daysLeft = Math.ceil((deadline - now) / (1000 * 60 * 60 * 24));

      if (daysLeft > 0 && daysLeft <= 3) {
        if (!exchange.buyerConfirmed) {
          await sendSMS(
            exchange.buyer.phone,
            smsTemplates.exchangeReminder(exchange.product.title, daysLeft),
            exchange.buyer.email
          );
        }
        if (!exchange.sellerConfirmed) {
          await sendSMS(
            exchange.seller.phone,
            smsTemplates.exchangeReminder(exchange.product.title, daysLeft),
            exchange.seller.email
          );
        }
      }
    }
  } catch (error) {
    console.error('Error sending exchange reminders:', error);
  }
};

// Initialize all scheduled jobs
const initScheduler = () => {
  // Run every minute for auction start/end
  cron.schedule('* * * * *', async () => {
    await startAuctions();
    await endAuctions();
  });

  // Run every 30 minutes for ending soon reminders
  cron.schedule('*/30 * * * *', async () => {
    await sendEndingSoonReminders();
  });

  // Run every hour for expired exchanges
  cron.schedule('0 * * * *', async () => {
    await checkExpiredExchanges();
  });

  // Run daily at 9 AM for exchange reminders
  cron.schedule('0 9 * * *', async () => {
    await sendExchangeReminders();
  });

  console.log('📅 Scheduler initialized');
};

module.exports = {
  initScheduler,
  setSocketIO,
  startAuctions,
  endAuctions,
  checkExpiredExchanges,
};
