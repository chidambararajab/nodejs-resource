/**
 * MongoDB Database Connection (Mongoose)
 * 
 * INTERVIEW TIP: Mongoose provides schema validation for MongoDB
 * Even though MongoDB is schema-less, Mongoose adds structure
 */

const mongoose = require('mongoose');
const config = require('./config');

/**
 * Connect to MongoDB
 */
const connectMongoDB = async () => {
  try {
    await mongoose.connect(config.mongodb.uri, config.mongodb.options);
    
    console.log('✅ MongoDB connection established successfully');
    console.log(`📦 MongoDB Database: ${mongoose.connection.db.databaseName}`);
    
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

/**
 * MongoDB Connection Event Listeners
 * INTERVIEW TIP: Always handle connection events for production apps
 */
mongoose.connection.on('connected', () => {
  console.log('🔗 Mongoose connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
  console.error('❌ Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('🔌 Mongoose disconnected from MongoDB');
});

/**
 * Graceful Shutdown
 * INTERVIEW TIP: Always close database connections on process termination
 */
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  console.log('🛑 Mongoose connection closed due to app termination');
  process.exit(0);
});

module.exports = { connectMongoDB, mongoose };

/**
 * INTERVIEW QUESTIONS:
 * 
 * Q: Why use Mongoose if MongoDB is schema-less?
 * A: Mongoose adds:
 *    - Schema validation (data integrity)
 *    - Type casting
 *    - Query building and middleware
 *    - Relationship management (populate)
 *    - Business logic in models
 * 
 * Q: What are MongoDB connection events?
 * A: Events like 'connected', 'error', 'disconnected' help monitor
 *    connection health and handle reconnection logic.
 * 
 * Q: What is graceful shutdown?
 * A: Closing database connections and cleaning up resources before
 *    process exits. Prevents data corruption and connection leaks.
 * 
 * Q: What's the difference between Mongoose and native MongoDB driver?
 * A: Mongoose: ODM with schemas, validation, middleware
 *    Native: Lower-level, more flexible, slightly faster
 *    Use Mongoose for structured apps, native for simple/high-perf needs.
 * 
 * Q: What is maxPoolSize?
 * A: Maximum number of connections MongoDB maintains in the pool.
 *    Balances between handling concurrent requests and resource usage.
 * 
 * Q: Why use different databases (MongoDB vs PostgreSQL)?
 * A: Polyglot persistence - use the right tool for the job:
 *    - MongoDB: Flexible schemas, fast reads, horizontal scaling
 *    - PostgreSQL: ACID transactions, complex queries, referential integrity
 */
