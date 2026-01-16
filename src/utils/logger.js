/**
 * Winston Logger Configuration
 *
 * INTERVIEW TIP: Production apps need structured logging
 * for debugging, monitoring, and auditing
 */

const winston = require("winston");
const config = require("../config/config");

// Define log levels
const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

// Define colors for each level
const colors = {
  error: "red",
  warn: "yellow",
  info: "green",
  http: "magenta",
  debug: "blue",
};

winston.addColors(colors);

// Create format
const format = winston.format.combine(
  winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  winston.format.colorize({ all: true }),
  winston.format.printf(
    (info) => `${info.timestamp} ${info.level}: ${info.message}`
  )
);

// Create transports (where logs go)
const transports = [
  // Console transport
  new winston.transports.Console(),

  // File transports
  new winston.transports.File({
    filename: "logs/error.log",
    level: "error",
  }),
  new winston.transports.File({
    filename: "logs/combined.log",
  }),
];

// Create logger
const logger = winston.createLogger({
  level: config.env === "development" ? "debug" : "warn",
  levels,
  format,
  transports,
});

module.exports = logger;

/**
 * INTERVIEW QUESTIONS:
 *
 * Q: Why use a logging library instead of console.log?
 * A: - Log levels (error, warn, info, debug)
 *    - Multiple outputs (console, file, cloud)
 *    - Structured logging (JSON format)
 *    - Performance (async logging)
 *    - Filtering and searching
 *    - Production debugging without code changes
 *
 * Q: What are log levels and when to use them?
 * A: - error: Application errors, failures
 *    - warn: Potential issues, deprecations
 *    - info: Important business events
 *    - http: HTTP requests/responses
 *    - debug: Detailed debugging info (dev only)
 *
 * Q: What is structured logging?
 * A: Logging in consistent, parseable format (usually JSON).
 *    Makes logs searchable and analyzable by tools.
 *    Example: { timestamp, level, message, userId, action }
 *
 * Q: What are transports in Winston?
 * A: Destinations for logs. Can log to:
 *    - Console (development)
 *    - Files (persistent storage)
 *    - External services (Loggly, Papertrail, CloudWatch)
 *    - Databases (MongoDB, PostgreSQL)
 *
 * Q: What should you log in production?
 * A: DO LOG:
 *    ✅ Errors and exceptions
 *    ✅ Authentication attempts
 *    ✅ Business events
 *    ✅ Performance metrics
 *
 *    DON'T LOG:
 *    ❌ Passwords
 *    ❌ Credit card numbers
 *    ❌ Personal data (GDPR)
 *    ❌ Secrets/tokens
 *
 * Q: How to handle log file growth?
 * A: Use log rotation:
 *    - winston-daily-rotate-file
 *    - Rotate by size or time
 *    - Compress old logs
 *    - Delete after retention period
 */
