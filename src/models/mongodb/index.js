/**
 * MongoDB Models Index
 * Export all Mongoose models
 */

const Product = require('./Product');
const Review = require('./Review');

module.exports = {
  Product,
  Review
};

/**
 * INTERVIEW TIP: Mongoose vs Sequelize
 * 
 * Similarities:
 * - Both are ODM/ORM (Object Document/Relational Mapping)
 * - Define schemas/models
 * - Validation
 * - Middleware/hooks
 * - Querying abstractions
 * 
 * Key Differences:
 * 
 * MONGOOSE (MongoDB):
 * ✅ Schema flexibility (NoSQL)
 * ✅ Embedded documents
 * ✅ Faster for reads
 * ✅ Horizontal scaling
 * ❌ No ACID transactions (across documents)
 * ❌ No foreign keys/referential integrity
 * ❌ Limited JOIN operations
 * 
 * SEQUELIZE (PostgreSQL):
 * ✅ ACID transactions
 * ✅ Complex JOINs
 * ✅ Referential integrity
 * ✅ Strong consistency
 * ❌ Rigid schema
 * ❌ Harder to scale horizontally
 * ❌ Migrations for schema changes
 * 
 * When to use which?
 * - MongoDB: Catalogs, content, logs, real-time data
 * - PostgreSQL: Users, orders, payments, transactions
 * - Both: Leverage strengths of each (polyglot persistence)
 */
