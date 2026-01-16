/**
 * Authentication Routes
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { registerSchema, loginSchema, refreshTokenSchema } = require('../validators/authValidator');

/**
 * @route   POST /api/auth/register
 * @desc    Register new user
 * @access  Public
 */
router.post('/register', validate(registerSchema), authController.register);

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post('/login', validate(loginSchema), authController.login);

/**
 * @route   POST /api/auth/refresh
 * @desc    Refresh access token
 * @access  Public
 */
router.post('/refresh', validate(refreshTokenSchema), authController.refresh);

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user
 * @access  Private
 */
router.post('/logout', protect, authController.logout);

/**
 * @route   GET /api/auth/me
 * @desc    Get current user
 * @access  Private
 */
router.get('/me', protect, authController.getMe);

module.exports = router;

/**
 * INTERVIEW TIP: Express Router
 * 
 * Router is a mini-application for organizing routes.
 * Benefits:
 * - Modular route organization
 * - Middleware scoped to specific routes
 * - Easier testing
 * - Better code organization
 * 
 * Middleware execution order:
 * 1. App-level middleware (app.use)
 * 2. Router-level middleware (router.use)
 * 3. Route-specific middleware (route definition)
 * 4. Controller
 * 5. Error middleware (if error thrown)
 * 
 * Example: POST /api/auth/register
 * → app middleware (cors, body-parser, etc.)
 * → router middleware (if any)
 * → validate middleware
 * → register controller
 * → response sent OR error handler
 */
