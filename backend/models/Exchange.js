const mongoose = require('mongoose');

const exchangeSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    winningBid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Bid',
      required: true,
    },
    finalAmount: {
      type: Number,
      required: true,
    },
    buyerCommission: {
      type: Number,
      required: true,
    },
    sellerCommission: {
      type: Number,
      required: true,
    },
    buyerConfirmed: {
      type: Boolean,
      default: false,
    },
    buyerConfirmedAt: {
      type: Date,
    },
    sellerConfirmed: {
      type: Boolean,
      default: false,
    },
    sellerConfirmedAt: {
      type: Date,
    },
    status: {
      type: String,
      enum: [
        'pending',           // Waiting for both parties to confirm
        'completed',         // Both confirmed, exchange successful
        'buyer_cancelled',   // Buyer cancelled
        'seller_cancelled',  // Seller cancelled
        'expired',           // 3 days passed, no confirmation
      ],
      default: 'pending',
    },
    deadline: {
      type: Date,
      required: true,
    },
    completedAt: {
      type: Date,
    },
    receiptNumber: {
      type: String,
      unique: true,
      sparse: true,
    },
    transactionId: {
      type: String,
      unique: true,
      sparse: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
exchangeSchema.index({ buyer: 1, status: 1 });
exchangeSchema.index({ seller: 1, status: 1 });
exchangeSchema.index({ status: 1, deadline: 1 });

// Generate receipt number before saving completed exchange
exchangeSchema.pre('save', async function (next) {
  if (this.status === 'completed' && !this.receiptNumber) {
    const year = new Date().getFullYear();
    const count = await mongoose.model('Exchange').countDocuments({
      status: 'completed',
    });
    this.receiptNumber = `AUC-${year}-${String(count + 1).padStart(5, '0')}`;
    this.transactionId = `TXN-${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
  }
  next();
});

module.exports = mongoose.model('Exchange', exchangeSchema);
