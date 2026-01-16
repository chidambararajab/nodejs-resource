/**
 * Async Error Handler Wrapper
 * 
 * INTERVIEW TIP: Eliminates try-catch blocks in controllers
 * Automatically catches async errors and passes to error middleware
 */

/**
 * Wraps async route handlers to catch errors
 * @param {Function} fn - Async function to wrap
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;

/**
 * USAGE EXAMPLE:
 * 
 * Without asyncHandler (verbose):
 * router.get('/', async (req, res, next) => {
 *   try {
 *     const data = await someAsyncOperation();
 *     res.json(data);
 *   } catch (error) {
 *     next(error);
 *   }
 * });
 * 
 * With asyncHandler (clean):
 * router.get('/', asyncHandler(async (req, res) => {
 *   const data = await someAsyncOperation();
 *   res.json(data);
 * }));
 * 
 * 
 * INTERVIEW QUESTIONS:
 * 
 * Q: Why wrap async functions?
 * A: Async functions that throw errors won't automatically pass
 *    errors to Express error handler. Must explicitly call next(error).
 *    This wrapper catches rejected promises and calls next() for us.
 * 
 * Q: How does this work?
 * A: 1. Returns a new function that Express will call
 *    2. Wraps original function in Promise.resolve()
 *    3. Catches any rejection and passes to next()
 *    4. Express forwards to error handling middleware
 * 
 * Q: What is Promise.resolve() doing?
 * A: Ensures fn() returns a promise even if it's not async.
 *    Makes the wrapper work with both sync and async functions.
 * 
 * Q: Alternative approaches?
 * A: - express-async-errors package (patches Express)
 *    - try-catch in every route (verbose)
 *    - Custom error boundaries (React-style)
 *    This wrapper is explicit and doesn't modify Express core.
 */
