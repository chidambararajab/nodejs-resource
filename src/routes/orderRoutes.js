/**
 * Order Routes
 */

const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/authorize');
const validate = require('../middleware/validate');
const {
  createOrderSchema,
  updateOrderStatusSchema,
  orderQuerySchema
} = require('../validators/orderValidator');

/**
 * @route   POST /api/orders
 * @desc    Create new order
 * @access  Private
 */
router.post(
  '/',
  protect,
  validate(createOrderSchema),
  orderController.createOrder
);

/**
 * @route   GET /api/orders
 * @desc    Get user's orders
 * @access  Private
 */
router.get(
  '/',
  protect,
  validate(orderQuerySchema, 'query'),
  orderController.getOrders
);

/**
 * @route   GET /api/orders/:id
 * @desc    Get single order
 * @access  Private
 */
router.get('/:id', protect, orderController.getOrder);

/**
 * @route   PATCH /api/orders/:id/status
 * @desc    Update order status
 * @access  Private/Admin
 */
router.patch(
  '/:id/status',
  protect,
  authorize('admin'),
  validate(updateOrderStatusSchema),
  orderController.updateOrderStatus
);

/**
 * @route   POST /api/orders/:id/cancel
 * @desc    Cancel order
 * @access  Private
 */
router.post('/:id/cancel', protect, orderController.cancelOrder);

module.exports = router;

/**
 * INTERVIEW TIP: Resource-Oriented Design
 * 
 * Orders are a resource, so:
 * - Base path: /api/orders
 * - Sub-resources: /api/orders/:id/items
 * - Actions as HTTP methods, not URLs:
 *   ✅ POST /orders/:id/cancel
 *   ❌ GET /orders/cancelOrder/:id
 * 
 * When to use sub-resources vs separate resources:
 * - /orders/:id/items - items belong to order (tight coupling)
 * - /products - products exist independently
 * 
 * Nested too deep? Flatten:
 * ❌ /users/:userId/orders/:orderId/items/:itemId
 * ✅ /order-items/:itemId
 */
