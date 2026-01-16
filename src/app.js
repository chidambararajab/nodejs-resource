/**
 * Express Application Setup
 * 
 * INTERVIEW TIP: app.js configures Express, server.js starts the server
 * Separation allows testing without starting server
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const config = require('./config/config');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const logger = require('./utils/logger');

// Import routes
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');

// Create Express app
const app = express();

/**
 * Security Middleware
 */
// Helmet - sets various HTTP headers for security
app.use(helmet());

// CORS - allow cross-origin requests
app.use(cors(config.cors));

// Rate limiting - prevent brute force attacks
const limiter = rateLimit({
  windowMs: config.rateLimit.windowMs,
  max: config.rateLimit.max,
  message: 'Too many requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

/**
 * Request Processing Middleware
 */
// Body parser - parse JSON request bodies
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compression - compress response bodies
app.use(compression());

// HTTP request logger
if (config.env === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined', {
    stream: { write: message => logger.http(message.trim()) }
  }));
}

/**
 * API Routes
 */
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

/**
 * Health Check Endpoint
 */
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    environment: config.env
  });
});

/**
 * Root Endpoint
 */
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to MERN + PERN Backend API',
    version: '1.0.0',
    documentation: '/api/docs'
  });
});

/**
 * Error Handling
 * Must be last in middleware chain
 */
app.use(notFound); // Handle 404
app.use(errorHandler); // Handle all errors

module.exports = app;

/**
 * INTERVIEW QUESTIONS:
 * 
 * Q: Why separate app.js and server.js?
 * A: - app.js: Configure Express (pure application logic)
 *    - server.js: Start server (side effects, connects to DB)
 *    Separation allows testing app without starting server.
 *    Can import app in tests without port binding.
 * 
 * Q: What is middleware execution order?
 * A: Top to bottom! Order matters:
 *    1. Security (helmet, cors)
 *    2. Body parsing
 *    3. Logging
 *    4. Routes
 *    5. 404 handler
 *    6. Error handler (must be last)
 * 
 * Q: What does Helmet do?
 * A: Sets security HTTP headers:
 *    - X-Content-Type-Options: nosniff
 *    - X-Frame-Options: DENY
 *    - X-XSS-Protection: 1; mode=block
 *    - Strict-Transport-Security (HSTS)
 *    Protects against common attacks (XSS, clickjacking)
 * 
 * Q: What is CORS and why use it?
 * A: Cross-Origin Resource Sharing - allows frontend (different domain)
 *    to make requests to API. Browser blocks cross-origin requests
 *    by default (security). CORS middleware adds proper headers.
 * 
 * Q: What is rate limiting?
 * A: Limit number of requests from same IP/user in time window.
 *    Prevents: brute force attacks, DDoS, API abuse
 *    Example: 100 requests per 15 minutes per IP
 * 
 * Q: What does compression middleware do?
 * A: Gzip compresses response bodies (HTML, JSON, CSS, JS)
 *    Reduces bandwidth, faster responses
 *    Trade-off: CPU time for compression vs network time
 * 
 * Q: What is Morgan?
 * A: HTTP request logger. Logs: method, URL, status, response time
 *    'dev' format: colored output for development
 *    'combined' format: Apache standard log format for production
 * 
 * Q: Why limit request body size?
 * A: Prevent DoS attacks (uploading huge payloads)
 *    10mb is reasonable for JSON + small files
 *    Larger files need streaming/chunked upload
 * 
 * Q: What is express.json() vs express.urlencoded()?
 * A: - express.json(): Parses JSON bodies (Content-Type: application/json)
 *    - express.urlencoded(): Parses form data (Content-Type: application/x-www-form-urlencoded)
 *    Need both to support different request formats
 * 
 * Q: Why have a health check endpoint?
 * A: Used by load balancers, monitoring tools, orchestration:
 *    - Check if server is running
 *    - Kubernetes liveness/readiness probes
 *    - Uptime monitoring (Pingdom, UptimeRobot)
 *    Should check database connectivity for thorough health check
 * 
 * Q: Where should error middleware be placed?
 * A: LAST in middleware chain. Catches errors from all previous middleware.
 *    Must have 4 parameters (err, req, res, next) for Express to recognize it.
 */
