/**
 * Server Entry Point
 * 
 * INTERVIEW TIP: server.js handles startup, shutdown, database connections
 * Keeps side effects separate from application logic
 */

const app = require('./app');
const config = require('./config/config');
const { connectPostgres } = require('./config/database');
const { connectMongoDB } = require('./config/mongodb');
const logger = require('./utils/logger');

/**
 * Start Server
 */
const startServer = async () => {
  try {
    // Connect to databases
    logger.info('🔌 Connecting to databases...');
    await Promise.all([
      connectPostgres(),
      connectMongoDB()
    ]);
    
    // Start Express server
    const server = app.listen(config.port, () => {
      logger.info(`🚀 Server running in ${config.env} mode on port ${config.port}`);
      logger.info(`📍 http://localhost:${config.port}`);
      logger.info(`💚 Health check: http://localhost:${config.port}/health`);
    });
    
    /**
     * Graceful Shutdown
     * Handle termination signals properly
     */
    const gracefulShutdown = async (signal) => {
      logger.info(`\n${signal} received. Starting graceful shutdown...`);
      
      // Stop accepting new connections
      server.close(async () => {
        logger.info('✅ HTTP server closed');
        
        try {
          // Close database connections
          await Promise.all([
            require('./config/database').sequelize.close(),
            require('./config/mongodb').mongoose.connection.close()
          ]);
          logger.info('✅ Database connections closed');
          
          logger.info('👋 Graceful shutdown completed');
          process.exit(0);
        } catch (error) {
          logger.error('❌ Error during shutdown:', error);
          process.exit(1);
        }
      });
      
      // Force shutdown after timeout
      setTimeout(() => {
        logger.error('⚠️  Forced shutdown after timeout');
        process.exit(1);
      }, 10000); // 10 seconds
    };
    
    // Listen for termination signals
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    
    /**
     * Handle Uncaught Exceptions
     */
    process.on('uncaughtException', (error) => {
      logger.error('❌ UNCAUGHT EXCEPTION! Shutting down...');
      logger.error(error.name, error.message);
      logger.error(error.stack);
      process.exit(1);
    });
    
    /**
     * Handle Unhandled Promise Rejections
     */
    process.on('unhandledRejection', (reason, promise) => {
      logger.error('❌ UNHANDLED REJECTION! Shutting down...');
      logger.error('Promise:', promise);
      logger.error('Reason:', reason);
      process.exit(1);
    });
    
  } catch (error) {
    logger.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
startServer();

/**
 * INTERVIEW QUESTIONS:
 * 
 * Q: What is graceful shutdown?
 * A: Properly closing server when terminating:
 *    1. Stop accepting new requests
 *    2. Finish processing pending requests
 *    3. Close database connections
 *    4. Clean up resources
 *    5. Exit process
 *    Prevents data corruption, connection leaks, incomplete operations
 * 
 * Q: What are SIGTERM and SIGINT?
 * A: Unix signals for process termination:
 *    - SIGTERM: Termination signal (kill command, orchestrator)
 *    - SIGINT: Interrupt signal (Ctrl+C in terminal)
 *    Both should trigger graceful shutdown
 * 
 * Q: What are uncaught exceptions and unhandled rejections?
 * A: - Uncaught Exception: Error thrown but not caught (try-catch)
 *    - Unhandled Rejection: Promise rejected but no .catch()
 *    Both leave app in undefined state → crash and restart
 *    Better to crash than continue in broken state
 * 
 * Q: Why force shutdown after timeout?
 * A: If graceful shutdown hangs (stuck connections, infinite loops),
 *    force exit after timeout. Prevents app from hanging forever.
 *    Balance: long enough for cleanup, short enough for responsiveness
 * 
 * Q: How to handle multiple worker processes?
 * A: Use cluster module or PM2:
 *    - cluster: Built-in Node.js module, forks workers
 *    - PM2: Process manager, auto-restart, load balancing, monitoring
 *    One process per CPU core for CPU-bound operations
 * 
 * Q: What happens if database connection fails on startup?
 * A: Server exits (process.exit(1)). Fail-fast principle.
 *    Better to not start than serve requests with no database.
 *    Orchestrator (Docker, Kubernetes) will restart server.
 * 
 * Q: How to implement zero-downtime deployments?
 * A: 1. Rolling updates (Kubernetes, load balancer)
 *    2. Blue-green deployment (two environments, switch)
 *    3. Canary deployment (gradual rollout)
 *    4. Feature flags (disable features without deploy)
 *    Requires graceful shutdown + health checks
 * 
 * Q: What is the difference between process.exit(0) and process.exit(1)?
 * A: - exit(0): Success, normal termination
 *    - exit(1): Error, abnormal termination
 *    Exit codes tell orchestrator whether to restart (1) or not (0)
 * 
 * Q: How to monitor server health in production?
 * A: - Health check endpoint (/health)
 *    - Application Performance Monitoring (New Relic, Datadog)
 *    - Error tracking (Sentry, Rollbar)
 *    - Logging aggregation (ELK stack, CloudWatch)
 *    - Uptime monitoring (Pingdom, UptimeRobot)
 *    - Metrics collection (Prometheus, Grafana)
 */

module.exports = app; // Export for testing
