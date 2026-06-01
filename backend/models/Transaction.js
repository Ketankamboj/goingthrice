const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      enum: [
        'deposit',           // User added money to wallet
        'withdraw',          // User withdrew money from wallet
        'bid_lock',          // Amount locked for bid
        'bid_release',       // Amount released after being outbid
        'payment',           // Payment for winning bid
        'sale_credit',       // Seller received payment
        'commission',        // Commission deducted
        'penalty',           // Penalty charged
        'refund',            // Refund after cancellation
        'penalty_refund',    // Refund after cancellation (minus penalty)
        'commission_credit', // Admin received commission
        'penalty_credit',    // Admin received penalty
      ],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    reference: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: 'referenceModel',
    },
    referenceModel: {
      type: String,
      enum: ['Product', 'Bid', 'Exchange', 'User'],
    },
    balanceAfter: {
      available: {
        type: Number,
        required: true,
      },
      locked: {
        type: Number,
        required: true,
      },
    },
    // For demo payment gateway
    paymentDetails: {
      cardLast4: String,
      transactionId: String,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
transactionSchema.index({ user: 1, createdAt: -1 });
transactionSchema.index({ type: 1 });

module.exports = mongoose.model('Transaction', transactionSchema);
