/**
 * Configuration Management
 * Centralizes all environment variables with validation
 * 
 * INTERVIEW TIP: Always validate environment variables on startup
 * to catch configuration errors early
 */

require('dotenv').config();

const requiredEnvVars = [
  'NODE_ENV',
  'PORT',
  'PG_HOST',
  'PG_DATABASE',
  'PG_USER',
  'PG_PASSWORD',
  'MONGODB_URI',
  'JWT_SECRET',
  'JWT_REFRESH_SECRET'
];

// Validate required environment variables
requiredEnvVars.forEach((varName) => {
  if (!process.env[varName]) {
    throw new Error(`Missing required environment variable: ${varName}`);
  }
});

const config = {
  // Server Configuration
  env: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 5000,
  
  // PostgreSQL Configuration
  postgres: {
    host: process.env.PG_HOST,
    port: parseInt(process.env.PG_PORT, 10) || 5432,
    database: process.env.PG_DATABASE,
    username: process.env.PG_USER,
    password: process.env.PG_PASSWORD,
    dialect: 'postgres',
    
    // Connection pool settings (PERFORMANCE)
    pool: {
      max: 10,      // Maximum connections
      min: 0,       // Minimum connections
      acquire: 30000, // Max time to get connection (ms)
      idle: 10000   // Max idle time before release (ms)
    },
    
    // Logging
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    
    // Timezone
    timezone: '+00:00'
  },
  
  // MongoDB Configuration
  mongodb: {
    uri: process.env.MONGODB_URI,
    options: {
      // Connection pool settings
      maxPoolSize: 10,
      minPoolSize: 2,
      
      // Timeouts
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    }
  },
  
  // JWT Configuration
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRE || '7d',
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRE || '30d'
  },
  
  // Security
  bcrypt: {
    saltRounds: parseInt(process.env.BCRYPT_ROUNDS, 10) || 10
  },
  
  // Rate Limiting
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000, // 15 minutes
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100 // requests per window
  },
  
  // CORS
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    credentials: true
  }
};

module.exports = config;

/**
 * INTERVIEW QUESTIONS:
 * 
 * Q: Why centralize configuration?
 * A: Single source of truth, easier testing, validation on startup,
 *    prevents runtime errors from missing env vars
 * 
 * Q: Why use connection pooling?
 * A: Reusing connections is faster than creating new ones.
 *    Improves performance and reduces database load.
 * 
 * Q: What's the difference between JWT_SECRET and JWT_REFRESH_SECRET?
 * A: Different secrets for access and refresh tokens. If access token
 *    secret is compromised, refresh tokens remain secure.
 */
