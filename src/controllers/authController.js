/**
 * Authentication Controller
 * Handles HTTP requests for authentication
 * 
 * INTERVIEW TIP: Controllers are thin - handle HTTP, delegate to services
 */

const asyncHandler = require('../middleware/asyncHandler');
const authService = require('../services/authService');

/**
 * @route   POST /api/auth/register
 * @desc    Register new user
 * @access  Public
 */
const register = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.register(req.body);
  
  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: {
      user,
      accessToken,
      refreshToken
    }
  });
});

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { user, accessToken, refreshToken } = await authService.login(email, password);
  
  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      user,
      accessToken,
      refreshToken
    }
  });
});

/**
 * @route   POST /api/auth/refresh
 * @desc    Refresh access token
 * @access  Public
 */
const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  const { accessToken } = await authService.refresh(refreshToken);
  
  res.status(200).json({
    success: true,
    message: 'Token refreshed successfully',
    data: {
      accessToken
    }
  });
});

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user
 * @access  Private
 */
const logout = asyncHandler(async (req, res) => {
  await authService.logout(req.user.id);
  
  res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  });
});

/**
 * @route   GET /api/auth/me
 * @desc    Get current user
 * @access  Private
 */
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: req.user
    }
  });
});

module.exports = {
  register,
  login,
  refresh,
  logout,
  getMe
};

/**
 * INTERVIEW QUESTIONS:
 * 
 * Q: Why use asyncHandler wrapper?
 * A: Automatically catches async errors and passes to error middleware.
 *    Without it, need try-catch in every controller.
 *    Keeps controllers clean and focused.
 * 
 * Q: What HTTP status codes to use?
 * A: - 200 OK: Successful GET, PUT, PATCH, DELETE
 *    - 201 Created: Successful POST (resource created)
 *    - 204 No Content: Successful but no response body
 *    - 400 Bad Request: Invalid input
 *    - 401 Unauthorized: Not authenticated
 *    - 403 Forbidden: Authenticated but not authorized
 *    - 404 Not Found: Resource doesn't exist
 *    - 500 Internal Server Error: Something broke
 * 
 * Q: Why standardize response format?
 * A: Consistent structure makes client code simpler:
 *    { success: true, message: '...', data: {...} }
 *    Client knows where to find data, errors, messages.
 * 
 * Q: Where does req.user come from?
 * A: Set by auth middleware (protect) after verifying JWT.
 *    Middleware runs before controller, attaches user to request.
 * 
 * Q: Should business logic be in controllers?
 * A: NO - Controllers should be thin:
 *    - Extract request data
 *    - Call service methods
 *    - Format and send response
 *    Business logic belongs in services for:
 *    - Reusability (CLI, cron jobs can use same services)
 *    - Testability (test without HTTP mocking)
 *    - Separation of concerns
 */
