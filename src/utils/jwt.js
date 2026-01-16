/**
 * JWT Utilities
 *
 * INTERVIEW TIP: JWT = JSON Web Token
 * Structure: Header.Payload.Signature (Base64 encoded)
 * Stateless authentication - no session storage needed
 */

const jwt = require("jsonwebtoken");
const config = require("../config/config");

/**
 * Generate Access Token
 * Short-lived token for API authentication
 */
const generateAccessToken = (payload) => {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
};

/**
 * Generate Refresh Token
 * Long-lived token for getting new access tokens
 */
const generateRefreshToken = (payload) => {
  return jwt.sign(payload, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshExpiresIn,
  });
};

/**
 * Verify Access Token
 */
const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, config.jwt.secret);
  } catch (error) {
    throw error; // Will be caught by auth middleware
  }
};

/**
 * Verify Refresh Token
 */
const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, config.jwt.refreshSecret);
  } catch (error) {
    throw error;
  }
};

/**
 * Decode Token (without verification)
 * Useful for getting token data without validating signature
 */
const decodeToken = (token) => {
  return jwt.decode(token);
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  decodeToken,
};

/**
 * INTERVIEW QUESTIONS:
 *
 * Q: What is JWT and how does it work?
 * A: JSON Web Token - a compact, URL-safe token format.
 *    Structure: Header (algorithm) + Payload (data) + Signature (verification)
 *    Server creates token with secret, client sends it with requests,
 *    server verifies signature to authenticate.
 *
 * Q: JWT vs Session-based authentication?
 * A: JWT:
 *    ✅ Stateless (no server storage)
 *    ✅ Scalable (works across multiple servers)
 *    ✅ Mobile-friendly
 *    ❌ Can't revoke tokens (until expiry)
 *    ❌ Larger payload in requests
 *
 *    Sessions:
 *    ✅ Easy to revoke
 *    ✅ Smaller cookies
 *    ❌ Requires server storage
 *    ❌ Sticky sessions or shared storage needed
 *
 * Q: Where should you store JWT on client?
 * A: - localStorage: Easy but vulnerable to XSS
 *    - sessionStorage: Same as localStorage
 *    - httpOnly cookie: Best - not accessible by JavaScript
 *    - Memory: Most secure but lost on refresh
 *
 * Q: What's the difference between access and refresh tokens?
 * A: - Access Token: Short-lived (15min-1hour), sent with every request
 *    - Refresh Token: Long-lived (days/weeks), only for getting new access tokens
 *    If access token stolen, limited damage due to short expiry
 *
 * Q: What's in the JWT payload?
 * A: User identification (id, email), roles/permissions, issuedAt, expiresAt
 *    DON'T store sensitive data - payload is Base64 encoded, not encrypted!
 *
 * Q: How do you invalidate JWT before expiry?
 * A: - Token blacklist (Redis cache)
 *    - Token versioning (jti claim)
 *    - Short expiry + refresh tokens
 *    - Store token hash in DB, check on each request (loses stateless benefit)
 *
 * Q: What are JWT vulnerabilities?
 * A: - Algorithm confusion (none algorithm attack)
 *    - Weak secret keys (use strong, random keys)
 *    - XSS attacks (steal tokens from localStorage)
 *    - MITM attacks (always use HTTPS)
 */
