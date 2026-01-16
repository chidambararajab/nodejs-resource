/**
 * Authentication Service
 * Business logic for user authentication
 * 
 * INTERVIEW TIP: Services contain business logic
 * Controllers handle HTTP, Services handle domain logic
 */

const { User } = require('../models/postgres');
const { comparePassword } = require('../utils/password');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwt');
const ApiError = require('../utils/ApiError');

/**
 * Register new user
 */
const register = async (userData) => {
  // Check if user already exists
  const existingUser = await User.findOne({ where: { email: userData.email } });
  if (existingUser) {
    throw new ApiError(400, 'Email already registered');
  }
  
  // Create user (password hashed by User model hook)
  const user = await User.create(userData);
  
  // Generate tokens
  const accessToken = generateAccessToken({ id: user.id, role: user.role });
  const refreshToken = generateRefreshToken({ id: user.id });
  
  // Store refresh token in database
  await user.update({ refreshToken });
  
  return {
    user,
    accessToken,
    refreshToken
  };
};

/**
 * Login user
 */
const login = async (email, password) => {
  // Find user by email (include password for comparison)
  const user = await User.findOne({
    where: { email },
    attributes: { include: ['password'] } // Password excluded by default
  });
  
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }
  
  // Check if user is active
  if (!user.isActive) {
    throw new ApiError(401, 'Account is deactivated');
  }
  
  // Verify password
  const isPasswordValid = await comparePassword(password, user.password);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password');
  }
  
  // Generate tokens
  const accessToken = generateAccessToken({ id: user.id, role: user.role });
  const refreshToken = generateRefreshToken({ id: user.id });
  
  // Update refresh token and last login
  await user.update({
    refreshToken,
    lastLoginAt: new Date()
  });
  
  // Remove password from user object
  delete user.dataValues.password;
  
  return {
    user,
    accessToken,
    refreshToken
  };
};

/**
 * Refresh access token
 */
const refresh = async (refreshTokenInput) => {
  // Verify refresh token
  let decoded;
  try {
    decoded = verifyRefreshToken(refreshTokenInput);
  } catch (error) {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }
  
  // Find user and verify stored refresh token matches
  const user = await User.findByPk(decoded.id);
  if (!user || user.refreshToken !== refreshTokenInput) {
    throw new ApiError(401, 'Invalid refresh token');
  }
  
  if (!user.isActive) {
    throw new ApiError(401, 'Account is deactivated');
  }
  
  // Generate new access token
  const accessToken = generateAccessToken({ id: user.id, role: user.role });
  
  return { accessToken };
};

/**
 * Logout user
 */
const logout = async (userId) => {
  // Remove refresh token from database
  await User.update(
    { refreshToken: null },
    { where: { id: userId } }
  );
  
  return { message: 'Logged out successfully' };
};

module.exports = {
  register,
  login,
  refresh,
  logout
};

/**
 * INTERVIEW QUESTIONS:
 * 
 * Q: Why separate service and controller layers?
 * A: - Services: Reusable business logic, testable without HTTP
 *    - Controllers: Handle HTTP specifics (req, res, status codes)
 *    Services can be used by controllers, CLI scripts, cron jobs, etc.
 * 
 * Q: Why return generic "Invalid email or password" instead of specific error?
 * A: Security - don't reveal if email exists in system.
 *    Prevents account enumeration attacks.
 *    Same message for both invalid email and invalid password.
 * 
 * Q: How to prevent brute force attacks?
 * A: 1. Rate limiting (max attempts per IP/account)
 *    2. Account lockout (after N failed attempts)
 *    3. CAPTCHA after failed attempts
 *    4. Exponential backoff
 *    5. Monitor for suspicious patterns
 * 
 * Q: Why store refresh token in database?
 * A: Enables token revocation. When user logs out, delete token.
 *    Stolen token becomes useless. Can also revoke all user sessions.
 * 
 * Q: What is the difference between authentication and authorization?
 * A: - Authentication: Verify WHO you are (login)
 *    - Authorization: Verify WHAT you can access (permissions)
 *    This service handles authentication only.
 * 
 * Q: How to implement "Remember Me" functionality?
 * A: Longer refresh token expiry (30 days vs 7 days)
 *    Or persistent session cookie
 *    Or separate "remember token" with extended expiry
 * 
 * Q: How to handle password reset?
 * A: 1. User requests reset → Generate random token
 *    2. Hash token, store in DB with expiry
 *    3. Email unhashed token to user
 *    4. User submits token + new password
 *    5. Verify token, update password, invalidate token
 * 
 * Q: What is token rotation?
 * A: Issue new refresh token with each refresh request.
 *    Invalidate old refresh token. Limits exposure if token stolen.
 *    More secure but requires client to handle new tokens.
 */
