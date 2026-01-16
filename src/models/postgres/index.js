/**
 * PostgreSQL Models Index
 * Define relationships between models here
 * 
 * INTERVIEW TIP: Relationships define how tables are connected
 */

const User = require('./User');
const Order = require('./Order');
const OrderItem = require('./OrderItem');

/**
 * Define Relationships
 * 
 * RELATIONSHIP TYPES:
 * - One-to-One: hasOne / belongsTo
 * - One-to-Many: hasMany / belongsTo
 * - Many-to-Many: belongsToMany (with junction table)
 */

// User has many Orders
User.hasMany(Order, {
  foreignKey: 'userId',
  as: 'orders',
  onDelete: 'CASCADE'
});

// Order belongs to User
Order.belongsTo(User, {
  foreignKey: 'userId',
  as: 'user'
});

// Order has many OrderItems
Order.hasMany(OrderItem, {
  foreignKey: 'orderId',
  as: 'items',
  onDelete: 'CASCADE'
});

// OrderItem belongs to Order
OrderItem.belongsTo(Order, {
  foreignKey: 'orderId',
  as: 'order'
});

module.exports = {
  User,
  Order,
  OrderItem
};

/**
 * INTERVIEW QUESTIONS:
 * 
 * Q: What's the difference between hasMany and belongsTo?
 * A: - hasMany: "Parent" side of relationship (User has many Orders)
 *    - belongsTo: "Child" side, contains foreign key (Order belongs to User)
 *    Always define both sides for bidirectional access.
 * 
 * Q: What is the 'as' option?
 * A: Alias for the relationship. Used in queries:
 *    User.findOne({ include: [{ model: Order, as: 'orders' }] })
 *    Also determines JSON field name when including related data.
 * 
 * Q: What are cascading deletes?
 * A: When parent deleted, children automatically deleted.
 *    Delete User → Delete all their Orders → Delete all OrderItems
 *    Alternative: orphan records (set foreign key to NULL)
 * 
 * Q: How to query with relationships?
 * A: Eager loading (fetch related data in single query):
 *    
 *    // Get user with all orders and order items
 *    User.findOne({
 *      where: { id: userId },
 *      include: [{
 *        model: Order,
 *        as: 'orders',
 *        include: [{ model: OrderItem, as: 'items' }]
 *      }]
 *    });
 * 
 * Q: What's the difference between INNER JOIN and LEFT JOIN?
 * A: - INNER JOIN: Only matching records (required: true)
 *    - LEFT JOIN: All parent records + matching children (required: false)
 *    Example: All users vs only users with orders
 * 
 * Q: How to implement Many-to-Many?
 * A: Use junction table:
 *    Student.belongsToMany(Course, { through: 'Enrollment' })
 *    Course.belongsToMany(Student, { through: 'Enrollment' })
 *    Creates Enrollment table with studentId + courseId
 */
