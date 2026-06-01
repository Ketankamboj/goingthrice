const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Please provide item title'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Please provide item description'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Please select a category'],
      enum: [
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
      ],
    },
    images: [
      {
        url: {
          type: String,
          required: true,
        },
        publicId: {
          type: String,
          required: true,
        },
      },
    ],
    certificate: {
      url: {
        type: String,
        required: [true, 'Please upload certificate/document'],
      },
      publicId: {
        type: String,
        required: true,
      },
    },
    startingPrice: {
      type: Number,
      required: [true, 'Please provide starting price'],
      min: [100, 'Starting price must be at least ₹100'],
    },
    currentPrice: {
      type: Number,
      default: function () {
        return this.startingPrice;
      },
    },
    minimumIncrement: {
      type: Number,
      required: [true, 'Please provide minimum bid increment'],
    },
    minimumIncrementPercentage: {
      type: Number,
      required: [true, 'Please provide increment percentage'],
      min: [1, 'Increment must be at least 1%'],
      max: [20, 'Increment cannot exceed 20%'],
    },
    currentHighestBidder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    totalBids: {
      type: Number,
      default: 0,
    },
    auctionStart: {
      type: Date,
      required: true,
    },
    auctionEnd: {
      type: Date,
      required: true,
    },
    pickupLocation: {
      city: {
        type: String,
        required: [true, 'Please provide pickup city'],
      },
      area: {
        type: String,
        required: [true, 'Please provide pickup area'],
      },
      landmark: {
        type: String,
        default: '',
      },
    },
    status: {
      type: String,
      enum: [
        'pending',      // Waiting for admin approval
        'approved',     // Approved, waiting for auction start
        'rejected',     // Rejected by admin
        'live',         // Auction is ongoing
        'ended',        // Auction ended, pending exchange
        'sold',         // Successfully sold and exchanged
        'unsold',       // No bids received
        'cancelled',    // Cancelled by admin or seller
      ],
      default: 'pending',
    },
    rejectionReason: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
productSchema.index({ status: 1, auctionEnd: 1 });
productSchema.index({ category: 1, status: 1 });
productSchema.index({ seller: 1 });

// Virtual to check if auction is active
productSchema.virtual('isAuctionActive').get(function () {
  const now = new Date();
  return (
    this.status === 'live' &&
    now >= this.auctionStart &&
    now <= this.auctionEnd
  );
});

// Virtual to get time remaining
productSchema.virtual('timeRemaining').get(function () {
  const now = new Date();
  const end = new Date(this.auctionEnd);
  const diff = end - now;
  return diff > 0 ? diff : 0;
});

module.exports = mongoose.model('Product', productSchema);
