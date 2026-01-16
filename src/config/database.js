/**
 * PostgreSQL Database Connection (Sequelize)
 * 
 * INTERVIEW TIP: Sequelize is a promise-based ORM for SQL databases
 * Provides models, migrations, seeders, and query building
 */

const { Sequelize } = require('sequelize');
const config = require('./config');

const sequelize = new Sequelize(
  config.postgres.database,
  config.postgres.username,
  config.postgres.password,
  {
    host: config.postgres.host,
    port: config.postgres.port,
    dialect: config.postgres.dialect,
    pool: config.postgres.pool,
    logging: config.postgres.logging,
    timezone: config.postgres.timezone,
    
    // PERFORMANCE: Define schema search path
    define: {
      timestamps: true,      // Adds createdAt & updatedAt
      underscored: true,     // Use snake_case for columns
      freezeTableName: true  // Prevent pluralization
    }
  }
);

/**
 * Test PostgreSQL Connection
 */
const connectPostgres = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ PostgreSQL connection established successfully');
    
    // Sync models in development (creates tables)
    // NEVER use { force: true } in production - it drops tables!
    if (config.env === 'development') {
      await sequelize.sync({ alter: true }); // Safely updates schema
      console.log('✅ PostgreSQL models synchronized');
    }
  } catch (error) {
    console.error('❌ PostgreSQL connection failed:', error.message);
    process.exit(1); // Exit if database connection fails
  }
};

module.exports = { sequelize, connectPostgres };

/**
 * INTERVIEW QUESTIONS:
 * 
 * Q: What is an ORM?
 * A: Object-Relational Mapping - converts between database tables and
 *    JavaScript objects. Benefits: type safety, migrations, prevents
 *    SQL injection, database-agnostic code.
 * 
 * Q: What does sequelize.authenticate() do?
 * A: Tests the database connection without loading models. Fast way
 *    to verify database is reachable.
 * 
 * Q: What's the difference between sync(), sync({ force: true }), and sync({ alter: true })?
 * A: - sync(): Creates tables if they don't exist
 *    - sync({ force: true }): DROPS and recreates tables (DANGEROUS!)
 *    - sync({ alter: true }): Updates schema without data loss
 *    In production, use migrations instead of sync()
 * 
 * Q: Why exit process if database connection fails?
 * A: Fail-fast principle. Better to crash on startup than serve
 *    requests with no database connection.
 * 
 * Q: What is connection pooling?
 * A: Maintaining a pool of reusable database connections instead of
 *    opening/closing for each query. Dramatically improves performance.
 */
