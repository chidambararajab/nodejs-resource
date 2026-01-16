/**
 * Authorization Middleware (Role-Based Access Control)
 * 
 * INTERVIEW TIP: Checks if authenticated user has required role
 * Use AFTER authentication middleware
 */

const ApiError = require('../utils/ApiError');

/**
 * Restrict to specific roles
 * @param  {...string} roles - Allowed roles
 * @returns Middleware function
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    // Must be authenticated first
    if (!req.user) {
      throw new ApiError(401, 'Not authenticated');
    }
    
    // Check if user's role is in allowed roles
    if (!roles.includes(req.user.role)) {
      throw new ApiError(
        403,
        `Role '${req.user.role}' is not authorized to access this resource`
      );
    }
    
    next();
  };
};

/**
 * Check if user owns the resource
 * @param {Function} getResourceUserId - Function to extract userId from resource
 */
const authorizeOwner = (getResourceUserId) => {
  return async (req, res, next) => {
    try {
      // Must be authenticated first
      if (!req.user) {
        throw new ApiError(401, 'Not authenticated');
      }
      
      // Admins can access any resource
      if (req.user.role === 'admin') {
        return next();
      }
      
      // Get resource owner's user ID
      const resourceUserId = await getResourceUserId(req);
      
    // Check if current user owns the resource
    // Convert both to strings for comparison (MongoDB ObjectId vs string)
    if (req.user._id.toString() !== resourceUserId.toString()) {
      throw new ApiError(403, 'Not authorized to access this resource');
    }
      
      next();
    } catch (error) {
      next(error);
    }
  };
};

module.exports = {
  authorize,
  authorizeOwner
};

/**
 * USAGE EXAMPLES:
 * 
 * // Only admins can create products
 * router.post('/products', protect, authorize('admin'), createProduct);
 * 
 * // Admins and users can access
 * router.get('/orders', protect, authorize('admin', 'user'), getOrders);
 * 
 * // Users can only update their own profile
 * router.put('/users/:id', protect, authorizeOwner(async (req) => {
 *   return req.params.id; // Resource owner is the user in URL
 * }), updateUser);
 * 
 * // Users can only view their own orders
 * router.get('/orders/:id', protect, authorizeOwner(async (req) => {
 *   const order = await Order.findByPk(req.params.id);
 *   return order.userId; // Resource owner is the order's userId
 * }), getOrder);
 * 
 * 
 * INTERVIEW QUESTIONS:
 * 
 * Q: What's the difference between 401 and 403?
 * A: - 401 Unauthorized: Not authenticated (who are you?)
 *    - 403 Forbidden: Authenticated but not authorized (you can't do this)
 *    401 = missing/invalid credentials
 *    403 = valid credentials but insufficient permissions
 * 
 * Q: Why use rest parameters (...roles)?
 * A: Allows flexible number of arguments:
 *    authorize('admin') - single role
 *    authorize('admin', 'user') - multiple roles
 *    Creates array of allowed roles
 * 
 * Q: Why return a function instead of directly checking?
 * A: Higher-order function pattern. authorize(...roles) is called when
 *    defining routes, returns middleware that Express calls per request.
 *    Allows passing parameters to middleware.
 * 
 * Q: What are other authorization strategies?
 * A: - Role-Based (RBAC): User has roles (admin, user)
 *    - Permission-Based: User has permissions (read:users, write:posts)
 *    - Attribute-Based (ABAC): Rules based on attributes (age, location)
 *    - Access Control Lists (ACL): Per-resource permissions
 *    - Claims-Based: JWT claims determine access
 * 
 * Q: How to implement fine-grained permissions?
 * A: Instead of just roles, define specific permissions:
 *    User has: ['read:products', 'create:orders', 'read:own-profile']
 *    Check: req.user.permissions.includes('delete:products')
 *    More flexible than roles, allows granular control.
 * 
 * Q: Why give admins automatic access in authorizeOwner?
 * A: Common pattern - admins can manage all resources.
 *    Prevents needing separate routes for admin access.
 *    Could make configurable: authorizeOwner(options.adminBypass)
 * 
 * Q: How to handle hierarchical roles?
 * A: Define role hierarchy:
 *    const hierarchy = { admin: 3, moderator: 2, user: 1 };
 *    Check if req.user.role level >= required level
 *    Admin automatically has all lower role permissions.
 * 
 * Q: What is middleware chaining?
 * A: Multiple middleware functions in sequence:
 *    router.post('/products', middleware1, middleware2, middleware3, handler)
 *    Each calls next() to pass to next middleware
 *    Example: protect (auth) → authorize (check role) → validate (check input) → handler
 * 
 * Q: How to test authorization middleware?
 * A: Mock req.user with different roles:
 *    req.user = { id: '123', role: 'admin' };
 *    Call middleware, assert next() called or error thrown
 *    Test: with role, without role, without authentication
 */
