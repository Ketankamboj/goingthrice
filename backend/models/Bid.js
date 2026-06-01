const mongoose = require('mongoose');

const bidSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    bidder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    amount: {
      type: Number,
      required: [true, 'Bid amount is required'],
      min: [1, 'Bid amount must be positive'],
    },
    amountWithCommission: {
      type: Number,
      required: true,
    },
    commissionAmount: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'outbid', 'won', 'refunded', 'cancelled'],
      default: 'active',
    },
    refundedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
bidSchema.index({ product: 1, bidder: 1 });
bidSchema.index({ bidder: 1, status: 1 });
bidSchema.index({ product: 1, amount: -1 });

// Static method to get highest bid for a product
bidSchema.statics.getHighestBid = async function (productId) {
  return await this.findOne({ product: productId, status: 'active' })
    .sort({ amount: -1 })
    .populate('bidder', 'name');
};

// Static method to get all bids for a product
bidSchema.statics.getProductBids = async function (productId) {
  return await this.find({ product: productId })
    .sort({ createdAt: -1 })
    .populate('bidder', 'name');
};

module.exports = mongoose.model('Bid', bidSchema);
