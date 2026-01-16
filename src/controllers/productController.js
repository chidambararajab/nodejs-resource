/**
 * Product Controller
 * Handles HTTP requests for product management (MongoDB)
 */

const asyncHandler = require('../middleware/asyncHandler');
const productService = require('../services/productService');

/**
 * @route   POST /api/products
 * @desc    Create new product
 * @access  Private/Admin
 */
const createProduct = asyncHandler(async (req, res) => {
  const product = await productService.createProduct(req.body);
  
  res.status(201).json({
    success: true,
    message: 'Product created successfully',
    data: { product }
  });
});

/**
 * @route   GET /api/products
 * @desc    Get all products
 * @access  Public
 */
const getProducts = asyncHandler(async (req, res) => {
  const result = await productService.getProducts(req.query);
  
  res.status(200).json({
    success: true,
    data: {
      products: result.products,
      pagination: result.pagination
    }
  });
});

/**
 * @route   GET /api/products/featured
 * @desc    Get featured products
 * @access  Public
 */
const getFeaturedProducts = asyncHandler(async (req, res) => {
  const products = await productService.getFeaturedProducts();
  
  res.status(200).json({
    success: true,
    data: { products }
  });
});

/**
 * @route   GET /api/products/:id
 * @desc    Get single product
 * @access  Public
 */
const getProduct = asyncHandler(async (req, res) => {
  const product = await productService.getProductById(req.params.id);
  
  res.status(200).json({
    success: true,
    data: { product }
  });
});

/**
 * @route   PUT /api/products/:id
 * @desc    Update product
 * @access  Private/Admin
 */
const updateProduct = asyncHandler(async (req, res) => {
  const product = await productService.updateProduct(req.params.id, req.body);
  
  res.status(200).json({
    success: true,
    message: 'Product updated successfully',
    data: { product }
  });
});

/**
 * @route   DELETE /api/products/:id
 * @desc    Delete product
 * @access  Private/Admin
 */
const deleteProduct = asyncHandler(async (req, res) => {
  await productService.deleteProduct(req.params.id);
  
  res.status(200).json({
    success: true,
    message: 'Product deleted successfully'
  });
});

module.exports = {
  createProduct,
  getProducts,
  getFeaturedProducts,
  getProduct,
  updateProduct,
  deleteProduct
};

/**
 * INTERVIEW TIP: RESTful API Design
 * 
 * Resource: /products
 * 
 * GET    /products      - List all (with pagination/filters)
 * POST   /products      - Create new
 * GET    /products/:id  - Get one
 * PUT    /products/:id  - Update (full replace)
 * PATCH  /products/:id  - Partial update
 * DELETE /products/:id  - Delete
 * 
 * Naming conventions:
 * - Use nouns, not verbs (products, not getProducts)
 * - Plural for collections
 * - Nested resources: /products/:id/reviews
 * - Query params for filtering: ?category=electronics&sort=-price
 * 
 * HTTP Methods:
 * - GET: Retrieve (safe, idempotent, cacheable)
 * - POST: Create (not idempotent)
 * - PUT: Full update (idempotent)
 * - PATCH: Partial update (not necessarily idempotent)
 * - DELETE: Remove (idempotent)
 */
