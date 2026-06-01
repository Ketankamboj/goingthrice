const mongoose = require('mongoose');

const ratingSchema = new mongoose.Schema(
  {
    exchange: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Exchange',
      required: true,
    },
    rater: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    rated: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    rating: {
      type: Number,
      required: [true, 'Please provide a rating'],
      min: [1, 'Rating must be at least 1'],
      max: [5, 'Rating cannot exceed 5'],
    },
    comment: {
      type: String,
      maxlength: [500, 'Comment cannot exceed 500 characters'],
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate ratings for same exchange by same user
ratingSchema.index({ exchange: 1, rater: 1 }, { unique: true });

// Update user's average rating after saving
ratingSchema.post('save', async function () {
  const Rating = this.constructor;
  const User = mongoose.model('User');

  // Calculate new average rating for the rated user
  const result = await Rating.aggregate([
    { $match: { rated: this.rated } },
    {
      $group: {
        _id: '$rated',
        averageRating: { $avg: '$rating' },
        ratingCount: { $sum: 1 },
      },
    },
  ]);

  if (result.length > 0) {
    await User.findByIdAndUpdate(this.rated, {
      'rating.average': Math.round(result[0].averageRating * 10) / 10,
      'rating.count': result[0].ratingCount,
    });
  }
});

module.exports = mongoose.model('Rating', ratingSchema);
