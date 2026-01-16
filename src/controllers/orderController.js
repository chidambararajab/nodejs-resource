/**
 * Order Controller
 * Handles HTTP requests for order management
 */

const asyncHandler = require('../middleware/asyncHandler');
const orderService = require('../services/orderService');

/**
 * @route   POST /api/orders
 * @desc    Create new order
 * @access  Private
 */
const createOrder = asyncHandler(async (req, res) => {
  const order = await orderService.createOrder(req.user.id, req.body);
  
  res.status(201).json({
    success: true,
    message: 'Order created successfully',
    data: { order }
  });
});

/**
 * @route   GET /api/orders
 * @desc    Get user's orders
 * @access  Private
 */
const getOrders = asyncHandler(async (req, res) => {
  const result = await orderService.getUserOrders(req.user.id, req.query);
  
  res.status(200).json({
    success: true,
    data: {
      orders: result.orders,
      pagination: result.pagination
    }
  });
});

/**
 * @route   GET /api/orders/:id
 * @desc    Get single order
 * @access  Private
 */
const getOrder = asyncHandler(async (req, res) => {
  const order = await orderService.getOrderById(
    req.params.id,
    req.user.id,
    req.user.role
  );
  
  res.status(200).json({
    success: true,
    data: { order }
  });
});

/**
 * @route   PATCH /api/orders/:id/status
 * @desc    Update order status
 * @access  Private/Admin
 */
const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await orderService.updateOrderStatus(req.params.id, req.body);
  
  res.status(200).json({
    success: true,
    message: 'Order status updated successfully',
    data: { order }
  });
});

/**
 * @route   POST /api/orders/:id/cancel
 * @desc    Cancel order
 * @access  Private
 */
const cancelOrder = asyncHandler(async (req, res) => {
  const order = await orderService.cancelOrder(
    req.params.id,
    req.user.id,
    req.user.role
  );
  
  res.status(200).json({
    success: true,
    message: 'Order cancelled successfully',
    data: { order }
  });
});

module.exports = {
  createOrder,
  getOrders,
  getOrder,
  updateOrderStatus,
  cancelOrder
};

/**
 * INTERVIEW QUESTIONS:
 * 
 * Q: How to handle file uploads (product images)?
 * A: 1. Use multer middleware for multipart/form-data
 *    2. Validate file type and size
 *    3. Upload to cloud storage (AWS S3, Cloudinary)
 *    4. Store URL in database, not file itself
 *    5. Generate thumbnails for different sizes
 *    6. Implement CDN for fast delivery
 * 
 * Q: How to implement real-time updates (order status)?
 * A: - WebSockets (Socket.io)
 *    - Server-Sent Events (SSE)
 *    - Polling (inefficient but simple)
 *    - Push notifications
 *    When status changes, emit event to connected clients
 * 
 * Q: How to handle long-running operations?
 * A: Don't block HTTP request:
 *    1. Return immediate response (202 Accepted)
 *    2. Process in background (job queue: Bull, BeeQueue)
 *    3. Provide status endpoint for polling
 *    4. Notify via webhook/email when done
 * 
 * Q: What is request validation flow?
 * A: 1. Route receives request
 *    2. Validation middleware runs (Joi)
 *    3. Authentication middleware (JWT)
 *    4. Authorization middleware (role check)
 *    5. Controller extracts data
 *    6. Service processes business logic
 *    7. Controller sends response
 */
