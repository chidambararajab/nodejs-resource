/**
 * Authentication Middleware
 * 
 * INTERVIEW TIP: Verifies JWT token and attaches user to request
 * Protects routes that require authentication
 */

const jwt = require('jsonwebtoken');
const asyncHandler = require('./asyncHandler');
const ApiError = require('../utils/ApiError');
const { User } = require('../models/postgres');
const config = require('../config/config');

/**
 * Protect Route - Verify JWT Token
 * Extracts token from Authorization header and verifies it
 */
const protect = asyncHandler(async (req, res, next) => {
  let token;
  
  // Check for token in Authorization header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    // Extract token from "Bearer <token>"
    token = req.headers.authorization.split(' ')[1];
  }
  
  // No token provided
  if (!token) {
    throw new ApiError(401, 'Not authorized, no token provided');
  }
  
  try {
    // Verify token
    const decoded = jwt.verify(token, config.jwt.secret);
    
    // Attach user to request (exclude password)
    req.user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password', 'refreshToken'] }
    });
    
    // User not found (deleted after token was issued)
    if (!req.user) {
      throw new ApiError(401, 'User no longer exists');
    }
    
    // User is inactive (soft deleted)
    if (!req.user.isActive) {
      throw new ApiError(401, 'User account is deactivated');
    }
    
    next();
  } catch (error) {
    // Token invalid or expired
    if (error.name === 'JsonWebTokenError') {
      throw new ApiError(401, 'Invalid token');
    }
    if (error.name === 'TokenExpiredError') {
      throw new ApiError(401, 'Token expired');
    }
    throw error;
  }
});

/**
 * Optional Authentication
 * Attaches user if token provided, but doesn't fail if missing
 * Useful for routes that work for both authenticated and guest users
 */
const optionalAuth = asyncHandler(async (req, res, next) => {
  let token;
  
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }
  
  if (token) {
    try {
      const decoded = jwt.verify(token, config.jwt.secret);
      req.user = await User.findByPk(decoded.id, {
        attributes: { exclude: ['password', 'refreshToken'] }
      });
    } catch (error) {
      // Silently fail for optional auth
      req.user = null;
    }
  }
  
  next();
});

module.exports = {
  protect,
  optionalAuth
};

/**
 * INTERVIEW QUESTIONS:
 * 
 * Q: Why check Authorization header format?
 * A: Standard format: "Bearer <token>"
 *    'Bearer' is the authentication scheme (others: Basic, Digest)
 *    Ensures proper token extraction and follows HTTP standards
 * 
 * Q: Why fetch user from database after verifying token?
 * A: 1. Check if user still exists (could be deleted)
 *    2. Check if user is active
 *    3. Get latest user data (role might have changed)
 *    4. Attach full user object to request for controllers
 * 
 * Q: What are JWT error types?
 * A: - JsonWebTokenError: Invalid token (tampered, wrong secret)
 *    - TokenExpiredError: Token past expiration time
 *    - NotBeforeError: Token used before valid time (nbf claim)
 *    Different errors need different responses
 * 
 * Q: Why use asyncHandler wrapper?
 * A: Catches async errors (await User.findByPk) and passes to
 *    error handler. Without it, need try-catch in every middleware.
 * 
 * Q: Where should tokens be stored on client?
 * A: Options (best to worst):
 *    1. httpOnly cookie (best - JS can't access, auto-sent)
 *    2. Memory variable (secure but lost on refresh)
 *    3. sessionStorage (cleared on tab close)
 *    4. localStorage (persistent but XSS vulnerable)
 * 
 * Q: How to implement logout?
 * A: JWT is stateless, can't be "revoked" on server.
 *    Solutions:
 *    1. Client: Delete token (simple, but stolen tokens still valid)
 *    2. Server: Blacklist tokens in Redis (loses stateless benefit)
 *    3. Short expiry + refresh tokens (compromised token expires soon)
 *    4. Token versioning (add jti claim, increment on logout)
 * 
 * Q: What is the purpose of optionalAuth middleware?
 * A: For routes that customize response based on auth status.
 *    Example: Product page shows "Add to Cart" if logged in,
 *    "Sign In" if not. Both users can view the page.
 * 
 * Q: How to handle token refresh?
 * A: Two-token system:
 *    1. Access token (short-lived, 15min-1hour)
 *    2. Refresh token (long-lived, days/weeks, stored in DB)
 *    When access token expires, use refresh token to get new one
 *    If refresh token expired/invalid, user must login again
 * 
 * Q: What is the difference between authentication and authorization?
 * A: - Authentication: WHO you are (verify identity)
 *    - Authorization: WHAT you can do (verify permissions)
 *    This middleware does authentication. Authorization comes next.
 */
