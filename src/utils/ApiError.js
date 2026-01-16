/**
 * Custom API Error Class
 *
 * INTERVIEW TIP: Custom error classes help distinguish between
 * operational errors (client errors) and programmer errors (bugs)
 */

class ApiError extends Error {
  /**
   * @param {number} statusCode - HTTP status code
   * @param {string} message - Error message
   * @param {boolean} isOperational - Is this an operational error?
   * @param {string} stack - Error stack trace
   */
  constructor(statusCode, message, isOperational = true, stack = "") {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.status = `${statusCode}`.startsWith("4") ? "fail" : "error";

    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

module.exports = ApiError;

/**
 * INTERVIEW QUESTIONS:
 *
 * Q: What's the difference between operational and programmer errors?
 * A: - Operational: Expected errors (invalid input, network issues, DB down)
 *                   Handle gracefully, send to client
 *    - Programmer: Bugs in code (null reference, type error)
 *                  Log and crash/restart, don't send details to client
 *
 * Q: Why extend the Error class?
 * A: Allows us to use instanceof checks, maintains stack traces,
 *    and adds custom properties like statusCode
 *
 * Q: What does Error.captureStackTrace do?
 * A: Creates a stack trace starting from where error was created,
 *    excluding the constructor itself. Helps debugging.
 *
 * Q: Why check if statusCode starts with '4'?
 * A: 4xx = client errors (fail), 5xx = server errors (error)
 *    Helps categorize errors in logs and responses
 */
