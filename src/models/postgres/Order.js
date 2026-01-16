/**
 * Order Model (PostgreSQL - Sequelize)
 * 
 * INTERVIEW TIP: Orders require ACID transactions
 * PostgreSQL ensures atomicity for payment processing
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    },
    onDelete: 'CASCADE',
    comment: 'Foreign key to users table'
  },
  
  orderNumber: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false,
    comment: 'Human-readable order identifier (e.g., ORD-2024-001)'
  },
  
  status: {
    type: DataTypes.ENUM(
      'pending',
      'processing',
      'shipped',
      'delivered',
      'cancelled'
    ),
    defaultValue: 'pending',
    allowNull: false,
    comment: 'Order fulfillment status'
  },
  
  paymentStatus: {
    type: DataTypes.ENUM(
      'pending',
      'paid',
      'failed',
      'refunded'
    ),
    defaultValue: 'pending',
    allowNull: false,
    comment: 'Payment processing status'
  },
  
  totalAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: 0
    },
    comment: 'Total order amount in dollars'
  },
  
  currency: {
    type: DataTypes.STRING(3),
    defaultValue: 'USD',
    allowNull: false,
    comment: 'ISO 4217 currency code'
  },
  
  shippingAddress: {
    type: DataTypes.JSONB,
    allowNull: false,
    comment: 'Shipping address as JSON (street, city, state, zip, country)'
  },
  
  paymentMethod: {
    type: DataTypes.STRING,
    allowNull: true,
    comment: 'Payment method used (credit_card, paypal, etc.)'
  },
  
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Customer notes or special instructions'
  },
  
  paidAt: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'Payment completion timestamp'
  },
  
  shippedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'Shipping timestamp'
  },
  
  deliveredAt: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'Delivery timestamp'
  }
}, {
  tableName: 'orders',
  timestamps: true,
  indexes: [
    {
      fields: ['userId']
    },
    {
      unique: true,
      fields: ['orderNumber']
    },
    {
      fields: ['status']
    },
    {
      fields: ['createdAt']
    }
  ]
});

module.exports = Order;

/**
 * INTERVIEW QUESTIONS:
 * 
 * Q: Why use separate status fields (status vs paymentStatus)?
 * A: Order fulfillment and payment are independent workflows.
 *    Can have: paid but not shipped, shipped but payment pending, etc.
 *    Allows better tracking and business logic.
 * 
 * Q: Why use DECIMAL for money instead of FLOAT?
 * A: FLOAT has precision issues (0.1 + 0.2 = 0.30000000000000004)
 *    DECIMAL stores exact decimal values, critical for financial calculations.
 *    DECIMAL(10,2) = 10 digits total, 2 after decimal (max $99,999,999.99)
 * 
 * Q: What is JSONB in PostgreSQL?
 * A: Binary JSON storage format. More efficient than JSON type.
 *    Supports indexing, querying nested fields.
 *    Perfect for flexible data like addresses that vary by country.
 * 
 * Q: Why store orderNumber separately from id?
 * A: - id: Internal UUID, system identifier
 *    - orderNumber: User-facing, human-readable (ORD-2024-001)
 *    Never expose internal IDs to users (security best practice)
 * 
 * Q: What does onDelete: 'CASCADE' mean?
 * A: When user is deleted, automatically delete their orders.
 *    Other options: SET NULL, RESTRICT (prevent deletion), NO ACTION
 *    Choice depends on business requirements.
 * 
 * Q: How to handle order cancellations?
 * A: Set status='cancelled', keep record (audit trail)
 *    Add cancelledAt timestamp, cancellationReason field
 *    If refund needed, update paymentStatus='refunded'
 * 
 * Q: How to ensure atomicity when creating order?
 * A: Use database transactions:
 *    1. Begin transaction
 *    2. Create order
 *    3. Create order items
 *    4. Update inventory
 *    5. Commit (or rollback if any step fails)
 */
