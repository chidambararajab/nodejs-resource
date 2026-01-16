/**
 * OrderItem Model (PostgreSQL - Sequelize)
 * 
 * INTERVIEW TIP: Junction table with additional attributes
 * Represents Many-to-Many relationship between Orders and Products
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');

const OrderItem = sequelize.define('OrderItem', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  
  orderId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'orders',
      key: 'id'
    },
    onDelete: 'CASCADE',
    comment: 'Foreign key to orders table'
  },
  
  productId: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'Reference to MongoDB product (stored as string ID)'
  },
  
  productName: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'Snapshot of product name at time of order'
  },
  
  productPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: 'Snapshot of product price at time of order'
  },
  
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1
    },
    comment: 'Quantity ordered'
  },
  
  subtotal: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: 'Calculated: productPrice * quantity'
  }
}, {
  tableName: 'order_items',
  timestamps: true,
  indexes: [
    {
      fields: ['orderId']
    },
    {
      fields: ['productId']
    }
  ]
});

/**
 * Hook to calculate subtotal before saving
 */
OrderItem.beforeSave(async (item) => {
  item.subtotal = (parseFloat(item.productPrice) * item.quantity).toFixed(2);
});

module.exports = OrderItem;

/**
 * INTERVIEW QUESTIONS:
 * 
 * Q: Why store productName and productPrice in OrderItem?
 * A: Product details can change (price updates, name changes).
 *    Storing snapshot preserves historical data - what customer
 *    actually ordered and paid. Critical for legal/accounting.
 * 
 * Q: Why is productId a string, not a foreign key?
 * A: Product lives in MongoDB (ObjectId), can't create foreign key
 *    across different databases. Store MongoDB ID as string reference.
 * 
 * Q: How to keep PostgreSQL and MongoDB in sync?
 * A: - Event-driven: Publish events when product changes
 *    - Saga pattern: Coordinate distributed transactions
 *    - Eventual consistency: Accept temporary inconsistency
 *    - API layer: Validate product exists before creating order
 * 
 * Q: What's the N+1 query problem?
 * A: Fetching order (1 query) + fetching items for each order (N queries)
 *    Solution: Eager loading with include/populate
 *    Example: Order.findAll({ include: OrderItem })
 * 
 * Q: How to handle inventory management?
 * A: Use transactions:
 *    1. Check product stock (MongoDB)
 *    2. Create order (PostgreSQL)
 *    3. Decrement stock (MongoDB)
 *    If any step fails, rollback changes
 * 
 * Q: Why calculate subtotal if it's price * quantity?
 * A: Derived data, but storing it:
 *    - Improves query performance (no calculation needed)
 *    - Preserves exact calculation at time of order
 *    - Easier reporting and analytics
 *    Trade-off: Data redundancy vs performance
 */
