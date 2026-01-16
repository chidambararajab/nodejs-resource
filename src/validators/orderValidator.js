/**
 * Order Validation Schemas
 */

const Joi = require('joi');

/**
 * Create Order Validation
 */
const createOrderSchema = Joi.object({
  items: Joi.array()
    .items(
      Joi.object({
        productId: Joi.string()
          .length(24) // MongoDB ObjectId length
          .hex()
          .required()
          .messages({
            'string.length': 'Invalid product ID format',
            'string.hex': 'Invalid product ID format'
          }),
        quantity: Joi.number()
          .integer()
          .min(1)
          .max(99)
          .required()
          .messages({
            'number.min': 'Quantity must be at least 1',
            'number.max': 'Quantity cannot exceed 99'
          })
      })
    )
    .min(1)
    .required()
    .messages({
      'array.min': 'Order must contain at least one item'
    }),
  
  shippingAddress: Joi.object({
    street: Joi.string().max(200).required(),
    city: Joi.string().max(100).required(),
    state: Joi.string().max(100).required(),
    zipCode: Joi.string().max(20).required(),
    country: Joi.string().length(2).uppercase().default('US') // ISO 3166-1 alpha-2
  }).required(),
  
  paymentMethod: Joi.string()
    .valid('credit_card', 'debit_card', 'paypal', 'stripe')
    .required(),
  
  notes: Joi.string()
    .max(500)
    .trim()
    .optional()
});

/**
 * Update Order Status Validation (Admin only)
 */
const updateOrderStatusSchema = Joi.object({
  status: Joi.string()
    .valid('pending', 'processing', 'shipped', 'delivered', 'cancelled')
    .required(),
  
  paymentStatus: Joi.string()
    .valid('pending', 'paid', 'failed', 'refunded')
    .optional()
});

/**
 * Order Query Parameters
 */
const orderQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(50).default(10),
  status: Joi.string().valid('pending', 'processing', 'shipped', 'delivered', 'cancelled'),
  paymentStatus: Joi.string().valid('pending', 'paid', 'failed', 'refunded'),
  sortBy: Joi.string().valid('createdAt', '-createdAt', 'totalAmount', '-totalAmount').default('-createdAt')
});

module.exports = {
  createOrderSchema,
  updateOrderStatusSchema,
  orderQuerySchema
};

/**
 * INTERVIEW TIP: Order Processing Best Practices
 * 
 * 1. Inventory Management:
 *    - Check stock before order creation
 *    - Reserve inventory during checkout
 *    - Use database transactions
 *    - Handle concurrent orders
 * 
 * 2. Payment Processing:
 *    - Never store credit card numbers
 *    - Use payment gateway (Stripe, PayPal)
 *    - Implement idempotency (prevent duplicate charges)
 *    - Handle payment failures gracefully
 * 
 * 3. Order Workflow:
 *    pending → processing → shipped → delivered
 *    Can be cancelled at any stage before shipping
 * 
 * 4. Data Integrity:
 *    - Snapshot product prices (don't reference current price)
 *    - Store all order details (survives product deletion)
 *    - Use transactions for multi-step operations
 */
