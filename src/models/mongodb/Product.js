/**
 * Product Model (MongoDB - Mongoose)
 * 
 * INTERVIEW TIP: Product catalogs benefit from schema flexibility
 * Different product categories have different attributes
 */

const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
    maxlength: [200, 'Product name cannot exceed 200 characters']
  },
  
  slug: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    index: true,
    comment: 'URL-friendly version of name'
  },
  
  description: {
    type: String,
    required: [true, 'Product description is required'],
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative'],
    set: val => Math.round(val * 100) / 100 // Round to 2 decimals
  },
  
  compareAtPrice: {
    type: Number,
    min: 0,
    comment: 'Original price for showing discounts'
  },
  
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['electronics', 'clothing', 'books', 'home', 'sports', 'other'],
    lowercase: true
  },
  
  brand: {
    type: String,
    trim: true
  },
  
  sku: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    comment: 'Stock Keeping Unit - unique product identifier'
  },
  
  stock: {
    type: Number,
    required: true,
    min: 0,
    default: 0,
    comment: 'Available inventory'
  },
  
  images: [{
    url: {
      type: String,
      required: true
    },
    alt: String,
    isPrimary: {
      type: Boolean,
      default: false
    }
  }],
  
  // Flexible attributes - varies by category
  attributes: {
    type: Map,
    of: mongoose.Schema.Types.Mixed,
    comment: 'Category-specific attributes (e.g., size, color, weight)'
  },
  
  tags: [{
    type: String,
    lowercase: true,
    trim: true
  }],
  
  isActive: {
    type: Boolean,
    default: true,
    index: true,
    comment: 'Product visibility status'
  },
  
  isFeatured: {
    type: Boolean,
    default: false,
    comment: 'Featured products for homepage'
  },
  
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  
  views: {
    type: Number,
    default: 0,
    comment: 'Product view counter'
  },
  
  soldCount: {
    type: Number,
    default: 0,
    comment: 'Total units sold'
  }
}, {
  timestamps: true, // Adds createdAt and updatedAt
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

/**
 * Indexes for Performance
 * INTERVIEW TIP: Index frequently queried fields
 */
productSchema.index({ name: 'text', description: 'text' }); // Text search
productSchema.index({ category: 1, price: 1 }); // Compound index
productSchema.index({ rating: -1 }); // Sort by rating
productSchema.index({ createdAt: -1 }); // Sort by newest

/**
 * Virtual Properties
 * INTERVIEW TIP: Computed fields that don't persist in DB
 */
productSchema.virtual('discountPercentage').get(function() {
  if (this.compareAtPrice && this.compareAtPrice > this.price) {
    return Math.round(((this.compareAtPrice - this.price) / this.compareAtPrice) * 100);
  }
  return 0;
});

productSchema.virtual('inStock').get(function() {
  return this.stock > 0;
});

/**
 * Instance Methods
 */
productSchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save();
};

productSchema.methods.updateRating = function(newRating) {
  const totalRating = (this.rating.average * this.rating.count) + newRating;
  this.rating.count += 1;
  this.rating.average = totalRating / this.rating.count;
  return this.save();
};

/**
 * Static Methods (Model-level methods)
 */
productSchema.statics.findByCategory = function(category) {
  return this.find({ category, isActive: true });
};

productSchema.statics.searchProducts = function(query) {
  return this.find(
    { $text: { $search: query }, isActive: true },
    { score: { $meta: 'textScore' } }
  ).sort({ score: { $meta: 'textScore' } });
};

/**
 * Middleware (Hooks)
 */

// Generate slug before saving
productSchema.pre('save', function(next) {
  if (this.isModified('name')) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
  next();
});

const Product = mongoose.model('Product', productSchema);

module.exports = Product;

/**
 * INTERVIEW QUESTIONS:
 * 
 * Q: Why use MongoDB for products instead of PostgreSQL?
 * A: Product catalogs have:
 *    - Varying attributes per category (electronics vs books vs clothing)
 *    - Nested data (images array, attributes map)
 *    - Frequent schema changes
 *    MongoDB's schema flexibility is perfect for this use case.
 * 
 * Q: What are virtual properties?
 * A: Computed fields not stored in database.
 *    Calculated on-the-fly when accessed.
 *    Benefits: No data duplication, always up-to-date
 *    Example: discountPercentage calculated from price and compareAtPrice
 * 
 * Q: What's the difference between instance and static methods?
 * A: - Instance: Called on documents (product.incrementViews())
 *    - Static: Called on model (Product.findByCategory('electronics'))
 * 
 * Q: What are Mongoose indexes?
 * A: Database indexes for faster queries.
 *    - Single field: { category: 1 } (1=ascending, -1=descending)
 *    - Compound: { category: 1, price: 1 } (query both together)
 *    - Text: { name: 'text' } (full-text search)
 *    - Unique: { sku: 1 } with unique: true
 * 
 * Q: What is the Map type?
 * A: Key-value pairs with dynamic keys.
 *    Perfect for varying attributes:
 *    Electronics: { screenSize: '15 inch', weight: '2kg' }
 *    Clothing: { size: 'M', material: 'cotton' }
 * 
 * Q: Why store rating.average and rating.count?
 * A: Could calculate from reviews, but:
 *    - Faster queries (no aggregation needed)
 *    - Shows rating without loading all reviews
 *    Trade-off: Denormalization for performance
 * 
 * Q: What are Mongoose middleware/hooks?
 * A: Functions that run before/after operations:
 *    - pre('save'): Before saving
 *    - post('save'): After saving
 *    - pre('validate'), pre('remove'), etc.
 *    Use for: auto-generating fields, logging, validation
 * 
 * Q: How to handle product search?
 * A: Multiple approaches:
 *    1. Text indexes (basic, built-in)
 *    2. Elasticsearch (advanced, scalable)
 *    3. Atlas Search (MongoDB's search engine)
 *    4. Regex (simple but slow)
 * 
 * Q: What is the difference between trim, lowercase, uppercase?
 * A: Schema-level transformations applied before saving:
 *    - trim: Remove whitespace
 *    - lowercase: Convert to lowercase
 *    - uppercase: Convert to uppercase
 */
