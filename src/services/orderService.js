/**
 * Order Service
 * Business logic for order management
 * 
 * INTERVIEW TIP: This demonstrates working with BOTH databases
 * PostgreSQL for orders, MongoDB for products
 */

const { Order, OrderItem } = require('../models/postgres');
const { Product } = require('../models/mongodb');
const { sequelize } = require('../config/database');
const ApiError = require('../utils/ApiError');

/**
 * Create new order
 * INTERVIEW TIP: This uses transaction across PostgreSQL
 * and coordinates with MongoDB
 */
const createOrder = async (userId, orderData) => {
  const { items, shippingAddress, paymentMethod, notes } = orderData;
  
  // Start PostgreSQL transaction
  const transaction = await sequelize.transaction();
  
  try {
    // 1. Fetch products from MongoDB and validate stock
    const productIds = items.map(item => item.productId);
    const products = await Product.find({ _id: { $in: productIds }, isActive: true });
    
    if (products.length !== items.length) {
      throw new ApiError(400, 'One or more products not found');
    }
    
    // Create map for quick lookup
    const productMap = {};
    products.forEach(p => {
      productMap[p._id.toString()] = p;
    });
    
    // 2. Validate stock and calculate totals
    let totalAmount = 0;
    const orderItems = [];
    
    for (const item of items) {
      const product = productMap[item.productId];
      
      if (!product) {
        throw new ApiError(400, `Product ${item.productId} not found`);
      }
      
      if (product.stock < item.quantity) {
        throw new ApiError(400, `Insufficient stock for ${product.name}`);
      }
      
      const subtotal = product.price * item.quantity;
      totalAmount += subtotal;
      
      orderItems.push({
        productId: item.productId,
        productName: product.name,
        productPrice: product.price,
        quantity: item.quantity,
        subtotal
      });
    }
    
    // 3. Generate order number
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    
    // 4. Create order in PostgreSQL
    const order = await Order.create({
      userId,
      orderNumber,
      totalAmount,
      shippingAddress,
      paymentMethod,
      notes
    }, { transaction });
    
    // 5. Create order items in PostgreSQL
    const createdItems = await Promise.all(
      orderItems.map(item =>
        OrderItem.create({
          ...item,
          orderId: order.id
        }, { transaction })
      )
    );
    
    // 6. Update product stock in MongoDB
    await Promise.all(
      items.map(item =>
        Product.findByIdAndUpdate(
          item.productId,
          {
            $inc: {
              stock: -item.quantity,
              soldCount: item.quantity
            }
          }
        )
      )
    );
    
    // Commit transaction
    await transaction.commit();
    
    // Return order with items
    return {
      ...order.toJSON(),
      items: createdItems
    };
    
  } catch (error) {
    // Rollback transaction on error
    await transaction.rollback();
    throw error;
  }
};

/**
 * Get user's orders
 */
const getUserOrders = async (userId, query = {}) => {
  const { page = 1, limit = 10, status, sortBy = '-createdAt' } = query;
  
  const filter = { userId };
  if (status) filter.status = status;
  
  const offset = (parseInt(page) - 1) * parseInt(limit);
  
  const { rows: orders, count: total } = await Order.findAndCountAll({
    where: filter,
    include: [{
      model: OrderItem,
      as: 'items'
    }],
    limit: parseInt(limit),
    offset,
    order: [[sortBy.replace('-', ''), sortBy.startsWith('-') ? 'DESC' : 'ASC']]
  });
  
  return {
    orders,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / parseInt(limit))
    }
  };
};

/**
 * Get single order
 */
const getOrderById = async (orderId, userId, userRole) => {
  const order = await Order.findByPk(orderId, {
    include: [{
      model: OrderItem,
      as: 'items'
    }]
  });
  
  if (!order) {
    throw new ApiError(404, 'Order not found');
  }
  
  // Users can only see their own orders, admins can see all
  if (userRole !== 'admin' && order.userId !== userId) {
    throw new ApiError(403, 'Not authorized to view this order');
  }
  
  return order;
};

/**
 * Update order status (Admin only)
 */
const updateOrderStatus = async (orderId, statusData) => {
  const order = await Order.findByPk(orderId);
  
  if (!order) {
    throw new ApiError(404, 'Order not found');
  }
  
  // Update status fields
  if (statusData.status) {
    order.status = statusData.status;
    
    // Update timestamps based on status
    if (statusData.status === 'shipped' && !order.shippedAt) {
      order.shippedAt = new Date();
    }
    if (statusData.status === 'delivered' && !order.deliveredAt) {
      order.deliveredAt = new Date();
    }
  }
  
  if (statusData.paymentStatus) {
    order.paymentStatus = statusData.paymentStatus;
    
    if (statusData.paymentStatus === 'paid' && !order.paidAt) {
      order.paidAt = new Date();
    }
  }
  
  await order.save();
  
  return order;
};

/**
 * Cancel order
 */
const cancelOrder = async (orderId, userId, userRole) => {
  const transaction = await sequelize.transaction();
  
  try {
    const order = await Order.findByPk(orderId, {
      include: [{ model: OrderItem, as: 'items' }],
      transaction
    });
    
    if (!order) {
      throw new ApiError(404, 'Order not found');
    }
    
    // Users can only cancel their own orders
    if (userRole !== 'admin' && order.userId !== userId) {
      throw new ApiError(403, 'Not authorized to cancel this order');
    }
    
    // Can only cancel pending/processing orders
    if (!['pending', 'processing'].includes(order.status)) {
      throw new ApiError(400, 'Cannot cancel order in current status');
    }
    
    // Update order status
    order.status = 'cancelled';
    await order.save({ transaction });
    
    // Restore product stock in MongoDB
    await Promise.all(
      order.items.map(item =>
        Product.findByIdAndUpdate(item.productId, {
          $inc: {
            stock: item.quantity,
            soldCount: -item.quantity
          }
        })
      )
    );
    
    await transaction.commit();
    
    return order;
    
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

module.exports = {
  createOrder,
  getUserOrders,
  getOrderById,
  updateOrderStatus,
  cancelOrder
};

/**
 * INTERVIEW QUESTIONS:
 * 
 * Q: How do you handle transactions across different databases?
 * A: PostgreSQL transaction ensures ACID within PostgreSQL.
 *    MongoDB operations happen separately (eventual consistency).
 *    For critical consistency, use:
 *    1. Saga pattern (compensating transactions)
 *    2. Two-phase commit (complex, slow)
 *    3. Event sourcing (event log as source of truth)
 *    Here: If PostgreSQL fails, rollback. If MongoDB fails,
 *    PostgreSQL rolls back. Not perfect but practical.
 * 
 * Q: What are database transactions and why use them?
 * A: Transactions ensure ACID properties:
 *    - Atomicity: All operations succeed or all fail
 *    - Consistency: Valid state before and after
 *    - Isolation: Concurrent transactions don't interfere
 *    - Durability: Committed changes persist
 *    Use for multi-step operations that must succeed/fail together.
 * 
 * Q: How to handle race conditions in stock management?
 * A: 1. Use atomic operations: $inc in MongoDB
 *    2. Optimistic locking: Check version field
 *    3. Pessimistic locking: Lock row during transaction
 *    4. Check stock before AND during transaction
 *    5. Handle insufficient stock gracefully
 * 
 * Q: What is optimistic vs pessimistic locking?
 * A: Optimistic: Assume no conflict, check version on save
 *               Fast but might fail if conflict
 *    Pessimistic: Lock row before updating
 *                Safe but slower, can cause deadlocks
 *    Use optimistic for low contention, pessimistic for high.
 * 
 * Q: Why store product snapshot in OrderItem?
 * A: Product details change over time (price, name).
 *    Order needs to preserve what customer ordered and paid.
 *    Historical accuracy for legal/accounting requirements.
 * 
 * Q: How to handle payment processing?
 * A: 1. Integrate payment gateway (Stripe, PayPal)
 *    2. Never store credit card numbers
 *    3. Use payment intent/session (creates pending charge)
 *    4. Create order only after payment confirmed
 *    5. Handle webhooks for payment status updates
 *    6. Implement idempotency (prevent duplicate charges)
 * 
 * Q: What is idempotency?
 * A: Same request multiple times = same result.
 *    Use idempotency keys to prevent duplicate operations.
 *    Example: If order creation fails but payment succeeded,
 *    retry with same key won't charge twice.
 * 
 * Q: How to handle order cancellation and refunds?
 * A: 1. Check if order can be cancelled (status validation)
 *    2. Restore inventory (add back to stock)
 *    3. Process refund via payment gateway
 *    4. Update order status and payment status
 *    5. Send confirmation email
 *    6. Log for audit trail
 * 
 * Q: What are the isolation levels in transactions?
 * A: - READ UNCOMMITTED: Can see uncommitted changes (dirty reads)
 *    - READ COMMITTED: Only see committed data (default for PostgreSQL)
 *    - REPEATABLE READ: Same query returns same result in transaction
 *    - SERIALIZABLE: Complete isolation (slowest, no concurrency issues)
 *    Higher isolation = more consistency but less concurrency
 */
