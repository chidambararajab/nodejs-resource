/**
 * Product Routes
 */

const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const validate = require('../middleware/validate');
const {
  createProductSchema,
  updateProductSchema,
  productQuerySchema
} = require('../validators/productValidator');

/**
 * @route   GET /api/products
 * @desc    Get all products
 * @access  Public
 */
router.get(
  '/',
  validate(productQuerySchema, 'query'),
  productController.getProducts
);

/**
 * @route   GET /api/products/featured
 * @desc    Get featured products
 * @access  Public
 */
router.get('/featured', productController.getFeaturedProducts);

/**
 * @route   POST /api/products
 * @desc    Create new product
 * @access  Private/Admin
 */
router.post(
  '/',
  protect,
  authorize('admin'),
  validate(createProductSchema),
  productController.createProduct
);

/**
 * @route   GET /api/products/:id
 * @desc    Get single product
 * @access  Public
 */
router.get('/:id', productController.getProduct);

/**
 * @route   PUT /api/products/:id
 * @desc    Update product
 * @access  Private/Admin
 */
router.put(
  '/:id',
  protect,
  authorize('admin'),
  validate(updateProductSchema),
  productController.updateProduct
);

/**
 * @route   DELETE /api/products/:id
 * @desc    Delete product
 * @access  Private/Admin
 */
router.delete(
  '/:id',
  protect,
  authorize('admin'),
  productController.deleteProduct
);

module.exports = router;

/**
 * INTERVIEW QUESTIONS:
 * 
 * Q: Why place /featured before /:id?
 * A: Route order matters! Express matches routes top-to-bottom.
 *    If /:id comes first, "featured" would be treated as an ID.
 *    Specific routes before parameterized routes.
 * 
 * Q: What are route parameters vs query parameters?
 * A: - Route params: /products/:id → req.params.id
 *    - Query params: /products?category=books → req.query.category
 *    - Body params: POST data → req.body
 *    Use route params for resource identification,
 *    query params for filtering/pagination.
 * 
 * Q: How to version APIs?
 * A: Multiple approaches:
 *    1. URL: /api/v1/products, /api/v2/products
 *    2. Header: Accept: application/vnd.api.v1+json
 *    3. Query param: /api/products?version=1
 *    URL versioning is most common and explicit.
 * 
 * Q: What is middleware chaining?
 * A: Multiple middleware in sequence:
 *    protect → authorize('admin') → validate → controller
 *    Each calls next() to pass to next middleware.
 *    Any middleware can stop chain by sending response or throwing error.
 */
