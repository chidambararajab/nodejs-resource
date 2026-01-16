/**
 * Product Service
 * Business logic for product management (MongoDB)
 */

const { Product } = require('../models/mongodb');
const ApiError = require('../utils/ApiError');

/**
 * Create new product
 */
const createProduct = async (productData) => {
  // Check if SKU already exists
  const existing = await Product.findOne({ sku: productData.sku });
  if (existing) {
    throw new ApiError(400, 'Product with this SKU already exists');
  }
  
  const product = await Product.create(productData);
  return product;
};

/**
 * Get all products with pagination and filtering
 */
const getProducts = async (query = {}) => {
  const {
    page = 1,
    limit = 10,
    category,
    minPrice,
    maxPrice,
    search,
    sortBy = '-createdAt'
  } = query;
  
  // Build filter object
  const filter = { isActive: true };
  
  if (category) {
    filter.category = category;
  }
  
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = parseFloat(minPrice);
    if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
  }
  
  // Text search
  if (search) {
    filter.$text = { $search: search };
  }
  
  // Calculate pagination
  const skip = (parseInt(page) - 1) * parseInt(limit);
  
  // Execute query
  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort(sortBy)
      .limit(parseInt(limit))
      .skip(skip),
    Product.countDocuments(filter)
  ]);
  
  return {
    products,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / parseInt(limit))
    }
  };
};

/**
 * Get single product by ID
 */
const getProductById = async (productId) => {
  const product = await Product.findById(productId);
  
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }
  
  if (!product.isActive) {
    throw new ApiError(404, 'Product not available');
  }
  
  // Increment views
  await product.incrementViews();
  
  return product;
};

/**
 * Update product
 */
const updateProduct = async (productId, updateData) => {
  const product = await Product.findById(productId);
  
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }
  
  // If updating SKU, check for duplicates
  if (updateData.sku && updateData.sku !== product.sku) {
    const existing = await Product.findOne({ sku: updateData.sku });
    if (existing) {
      throw new ApiError(400, 'Product with this SKU already exists');
    }
  }
  
  // Update product
  Object.assign(product, updateData);
  await product.save();
  
  return product;
};

/**
 * Delete product (soft delete)
 */
const deleteProduct = async (productId) => {
  const product = await Product.findById(productId);
  
  if (!product) {
    throw new ApiError(404, 'Product not found');
  }
  
  // Soft delete
  product.isActive = false;
  await product.save();
  
  return { message: 'Product deleted successfully' };
};

/**
 * Get featured products
 */
const getFeaturedProducts = async (limit = 10) => {
  const products = await Product.find({
    isActive: true,
    isFeatured: true
  })
    .sort('-rating.average')
    .limit(limit);
  
  return products;
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getFeaturedProducts
};

/**
 * INTERVIEW QUESTIONS:
 * 
 * Q: Why use soft delete instead of hard delete?
 * A: - Preserve historical data (orders reference products)
 *    - Allow data recovery if accidental deletion
 *    - Maintain referential integrity
 *    - Audit trail for compliance
 *    Simply set isActive: false instead of removing document
 * 
 * Q: How to implement product search?
 * A: Multiple approaches:
 *    1. MongoDB text indexes (basic, shown here)
 *    2. Elasticsearch (advanced, scalable, full-text search)
 *    3. MongoDB Atlas Search (managed search solution)
 *    4. Algolia (hosted search service)
 *    5. Regex (simple but slow, no ranking)
 * 
 * Q: How to handle pagination efficiently?
 * A: - Use skip/limit for small datasets
 *    - Use cursor-based pagination for large datasets
 *    - Index the sort field for performance
 *    - Return total count for UI (separate countDocuments query)
 * 
 * Q: What is cursor-based pagination?
 * A: Instead of page numbers, use a cursor (last item's ID/timestamp):
 *    find({ _id: { $gt: lastId } }).limit(10)
 *    Better for real-time data, consistent results, no page drift
 * 
 * Q: Why execute queries in parallel with Promise.all?
 * A: Fetch products and count simultaneously instead of sequentially.
 *    Reduces total query time. Safe because queries don't depend on each other.
 * 
 * Q: How to handle product variants (size, color)?
 * A: Multiple approaches:
 *    1. Separate products: Each variant is a product
 *    2. Embedded variants: variants: [{ size: 'M', color: 'red', sku, stock }]
 *    3. Separate collection: Product → Variant relationship
 *    Choice depends on complexity and query patterns
 * 
 * Q: How to handle inventory/stock management?
 * A: - Decrement stock when order created (with transaction)
 *    - Reserve stock during checkout (temporary hold)
 *    - Release reserved stock if payment fails/times out
 *    - Handle concurrent orders with atomic operations
 *    - Track inventory history for auditing
 */
