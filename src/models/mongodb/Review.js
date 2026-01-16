/**
 * Review Model (MongoDB - Mongoose)
 * 
 * INTERVIEW TIP: Reviews are flexible documents
 * May include photos, videos, helpful votes - perfect for MongoDB
 */

const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
    index: true,
    comment: 'Reference to Product document'
  },
  
  userId: {
    type: String,
    required: true,
    index: true,
    comment: 'Reference to PostgreSQL User (stored as UUID string)'
  },
  
  // Denormalized user data for performance
  userInfo: {
    firstName: {
      type: String,
      required: true
    },
    lastName: {
      type: String,
      required: true
    }
  },
  
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5']
  },
  
  title: {
    type: String,
    required: [true, 'Review title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  
  comment: {
    type: String,
    required: [true, 'Review comment is required'],
    trim: true,
    maxlength: [1000, 'Comment cannot exceed 1000 characters']
  },
  
  // Optional media attachments
  images: [{
    url: String,
    caption: String
  }],
  
  // Pros and cons
  pros: [{
    type: String,
    trim: true
  }],
  
  cons: [{
    type: String,
    trim: true
  }],
  
  // Is this a verified purchase?
  verifiedPurchase: {
    type: Boolean,
    default: false,
    comment: 'Did user actually buy this product?'
  },
  
  // Helpful votes
  helpfulCount: {
    type: Number,
    default: 0,
    min: 0
  },
  
  unhelpfulCount: {
    type: Number,
    default: 0,
    min: 0
  },
  
  // Moderation
  isApproved: {
    type: Boolean,
    default: true,
    comment: 'Review moderation status'
  },
  
  isFlagged: {
    type: Boolean,
    default: false,
    comment: 'Flagged for inappropriate content'
  },
  
  // Optional seller response
  response: {
    text: String,
    respondedAt: Date
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

/**
 * Indexes
 */
reviewSchema.index({ productId: 1, createdAt: -1 }); // Product reviews, newest first
reviewSchema.index({ userId: 1 }); // User's reviews
reviewSchema.index({ rating: -1 }); // Filter by rating
reviewSchema.index({ helpfulCount: -1 }); // Most helpful reviews

// Prevent duplicate reviews (one review per user per product)
reviewSchema.index({ productId: 1, userId: 1 }, { unique: true });

/**
 * Virtual Properties
 */
reviewSchema.virtual('fullName').get(function() {
  return `${this.userInfo.firstName} ${this.userInfo.lastName}`;
});

reviewSchema.virtual('helpfulnessRatio').get(function() {
  const total = this.helpfulCount + this.unhelpfulCount;
  if (total === 0) return 0;
  return (this.helpfulCount / total) * 100;
});

/**
 * Instance Methods
 */
reviewSchema.methods.markHelpful = function() {
  this.helpfulCount += 1;
  return this.save();
};

reviewSchema.methods.markUnhelpful = function() {
  this.unhelpfulCount += 1;
  return this.save();
};

/**
 * Static Methods
 */
reviewSchema.statics.getProductReviews = function(productId, options = {}) {
  const { limit = 10, skip = 0, sortBy = '-createdAt' } = options;
  return this.find({ productId, isApproved: true })
    .sort(sortBy)
    .limit(limit)
    .skip(skip);
};

reviewSchema.statics.getAverageRating = async function(productId) {
  const result = await this.aggregate([
    { $match: { productId: mongoose.Types.ObjectId(productId), isApproved: true } },
    {
      $group: {
        _id: null,
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 }
      }
    }
  ]);
  
  return result.length > 0 ? result[0] : { avgRating: 0, count: 0 };
};

/**
 * Middleware
 */

// Update product rating when review is created
reviewSchema.post('save', async function(doc) {
  const Product = mongoose.model('Product');
  const stats = await doc.constructor.getAverageRating(doc.productId);
  
  await Product.findByIdAndUpdate(doc.productId, {
    'rating.average': stats.avgRating,
    'rating.count': stats.count
  });
});

// Update product rating when review is deleted
reviewSchema.post('remove', async function(doc) {
  const Product = mongoose.model('Product');
  const stats = await doc.constructor.getAverageRating(doc.productId);
  
  await Product.findByIdAndUpdate(doc.productId, {
    'rating.average': stats.avgRating,
    'rating.count': stats.count
  });
});

const Review = mongoose.model('Review', reviewSchema);

module.exports = Review;

/**
 * INTERVIEW QUESTIONS:
 * 
 * Q: Why store userInfo (firstName, lastName) in Review?
 * A: Denormalization for performance. Avoids joining PostgreSQL
 *    to fetch user name for every review. Trade-off: duplicated
 *    data vs faster queries. Update userInfo if user changes name.
 * 
 * Q: How to prevent duplicate reviews?
 * A: Compound unique index: { productId: 1, userId: 1 }
 *    MongoDB prevents same user from reviewing same product twice.
 * 
 * Q: What is the populate() method?
 * A: Replaces reference IDs with actual documents.
 *    Example: Review.find().populate('productId')
 *    Similar to SQL JOIN but happens at application level.
 * 
 * Q: How do you handle user deletion when reviews reference users?
 * A: Options:
 *    1. Soft delete: Keep user account, mark as deleted
 *    2. Anonymize: Change userInfo to "Deleted User"
 *    3. Delete reviews: Remove when user deleted
 *    4. Keep reviews: Orphan them (common for reviews)
 * 
 * Q: What are MongoDB aggregation pipelines?
 * A: Powerful framework for data processing:
 *    - $match: Filter documents
 *    - $group: Group by field
 *    - $sort: Sort results
 *    - $project: Select fields
 *    - $lookup: Join collections
 *    Used for analytics, reporting, complex queries
 * 
 * Q: Why use post('save') hook instead of updating product directly?
 * A: Separation of concerns. Review model handles its own side effects.
 *    Makes code maintainable and testable. Could also use events
 *    or message queues for loosely coupled architecture.
 * 
 * Q: How to handle review moderation?
 * A: 1. Auto-approve (isApproved: true by default)
 *    2. Manual review (isApproved: false, admin approves)
 *    3. ML-based flagging (check for spam/profanity)
 *    4. User reports (isFlagged: true when reported)
 * 
 * Q: What's the difference between ref and actual embedding?
 * A: Reference (ref): Store ID, fetch separately
 *    Embedding: Store entire document nested
 *    Use references when:
 *    - Data is large
 *    - Data changes frequently
 *    - Data is queried independently
 *    Use embedding when:
 *    - Data is small
 *    - Data doesn't change
 *    - Data is always accessed together
 */
