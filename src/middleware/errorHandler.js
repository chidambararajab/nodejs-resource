/**
 * Centralized Error Handling Middleware
 * 
 * INTERVIEW TIP: Single place to handle all errors
 * Converts errors to consistent API response format
 */

const ApiError = require('../utils/ApiError');
const config = require('../config/config');
const logger = require('../utils/logger');

/**
 * Not Found Handler
 * Catches requests to undefined routes
 */
const notFound = (req, res, next) => {
  const error = new ApiError(404, `Route ${req.originalUrl} not found`);
  next(error);
};

/**
 * Error Handler Middleware
 * Must have 4 parameters for Express to recognize it as error handler
 */
const errorHandler = (err, req, res, next) => {
  let error = err;
  
  // Log error
  logger.error(`${error.message} - ${req.originalUrl} - ${req.method} - ${req.ip}`);
  
  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = new ApiError(400, message);
  }
  
  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern)[0];
    const message = `${field} already exists`;
    error = new ApiError(400, message);
  }
  
  // Mongoose cast error (invalid ObjectId)
  if (err.name === 'CastError') {
    const message = `Invalid ${err.path}: ${err.value}`;
    error = new ApiError(400, message);
  }
  
  // Sequelize validation error
  if (err.name === 'SequelizeValidationError') {
    const message = err.errors.map(e => e.message).join(', ');
    error = new ApiError(400, message);
  }
  
  // Sequelize unique constraint error
  if (err.name === 'SequelizeUniqueConstraintError') {
    const field = err.errors[0]?.path || 'field';
    const message = `${field} already exists`;
    error = new ApiError(400, message);
  }
  
  // Sequelize foreign key constraint error
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    error = new ApiError(400, 'Invalid reference to related resource');
  }
  
  // JWT errors (should be caught in auth middleware, but just in case)
  if (err.name === 'JsonWebTokenError') {
    error = new ApiError(401, 'Invalid token');
  }
  
  if (err.name === 'TokenExpiredError') {
    error = new ApiError(401, 'Token expired');
  }
  
  // Joi validation error
  if (err.isJoi) {
    const message = err.details.map(detail => detail.message).join(', ');
    error = new ApiError(400, message);
  }
  
  // Default to 500 if not an ApiError
  const statusCode = error.statusCode || 500;
  const message = error.message || 'Internal Server Error';
  
  // Send error response
  res.status(statusCode).json({
    success: false,
    status: error.status || 'error',
    statusCode,
    message,
    // Only include stack trace in development
    ...(config.env === 'development' && { stack: error.stack })
  });
};

module.exports = {
  notFound,
  errorHandler
};

/**
 * INTERVIEW QUESTIONS:
 * 
 * Q: Why must error middleware have 4 parameters?
 * A: Express identifies error handlers by function signature.
 *    4 params (err, req, res, next) = error handler
 *    3 params (req, res, next) = regular middleware
 *    This is how Express knows to call it when next(error) is called.
 * 
 * Q: Where should error middleware be placed?
 * A: Last in middleware chain, after all routes.
 *    Catches errors from any previous middleware or route.
 *    Order: routes → notFound → errorHandler
 * 
 * Q: What are operational vs programmer errors?
 * A: Operational: Expected errors (invalid input, network issues)
 *               Handle gracefully, send to client
 *    Programmer: Bugs in code (null reference, type error)
 *               Log and crash/restart, don't expose to client
 * 
 * Q: Why not send stack traces in production?
 * A: Security risk - exposes internal structure, file paths, libraries.
 *    Helps attackers find vulnerabilities.
 *    Use error tracking service (Sentry, Rollbar) for production debugging.
 * 
 * Q: What is error.code === 11000?
 * A: MongoDB duplicate key error code.
 *    Thrown when inserting document that violates unique index.
 *    Convert to user-friendly message: "Email already exists"
 * 
 * Q: How to handle async errors?
 * A: Use asyncHandler wrapper or express-async-errors package.
 *    Without it, async errors don't reach error handler automatically.
 *    Must explicitly call next(error) in catch blocks.
 * 
 * Q: What is centralized error handling?
 * A: Single place to format and send errors, instead of:
 *    res.status(400).json({ error: 'Bad request' }) everywhere
 *    Benefits: Consistency, less code, easier to change format
 * 
 * Q: How to handle errors in production?
 * A: 1. Log errors (Winston, Bunyan)
 *    2. Monitor errors (Sentry, Rollbar, New Relic)
 *    3. Alert on critical errors (PagerDuty, Slack)
 *    4. Graceful shutdown on fatal errors
 *    5. Don't expose internal details to users
 * 
 * Q: What are HTTP status codes for errors?
 * A: - 400 Bad Request: Invalid input
 *    - 401 Unauthorized: Not authenticated
 *    - 403 Forbidden: Not authorized
 *    - 404 Not Found: Resource doesn't exist
 *    - 409 Conflict: Duplicate, state conflict
 *    - 422 Unprocessable: Validation failed
 *    - 429 Too Many Requests: Rate limited
 *    - 500 Internal Server Error: Something broke
 *    - 503 Service Unavailable: Temporary outage
 * 
 * Q: How to handle validation errors?
 * A: Validation can fail at multiple levels:
 *    1. Schema validation (Mongoose/Sequelize) - caught here
 *    2. Request validation (Joi) - caught here
 *    3. Business logic validation (service layer) - throw ApiError
 *    All converted to 400 Bad Request with detailed message
 */
