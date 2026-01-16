/**
 * Request Validation Middleware
 * 
 * INTERVIEW TIP: Validate input before processing
 * Prevents invalid data from reaching business logic
 */

const ApiError = require('../utils/ApiError');

/**
 * Validate request using Joi schema
 * @param {Object} schema - Joi validation schema
 * @param {string} property - Property to validate (body, query, params)
 */
const validate = (schema, property = 'body') => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false, // Return all errors, not just first
      stripUnknown: true, // Remove unknown keys
      errors: {
        wrap: {
          label: '' // Remove quotes around field names
        }
      }
    });
    
    if (error) {
      const message = error.details.map(detail => detail.message).join(', ');
      throw new ApiError(400, message);
    }
    
    // Replace request data with validated/sanitized value
    req[property] = value;
    next();
  };
};

module.exports = validate;

/**
 * USAGE EXAMPLE:
 * 
 * const userSchema = Joi.object({
 *   email: Joi.string().email().required(),
 *   password: Joi.string().min(8).required()
 * });
 * 
 * router.post('/register', validate(userSchema), registerController);
 * 
 * 
 * INTERVIEW QUESTIONS:
 * 
 * Q: Why validate input?
 * A: Security and data integrity:
 *    - Prevent injection attacks (SQL, NoSQL, XSS)
 *    - Ensure data types are correct
 *    - Catch errors early (before hitting database)
 *    - Provide clear error messages to client
 * 
 * Q: Where should validation happen?
 * A: Multiple layers (defense in depth):
 *    1. Client-side: UX, immediate feedback
 *    2. Middleware: API request validation (Joi)
 *    3. Model: Database schema validation (Mongoose/Sequelize)
 *    4. Business logic: Complex validation rules
 * 
 * Q: Why use Joi instead of manual validation?
 * A: - Declarative schema definitions
 *    - Rich validation rules (email, URL, date, custom)
 *    - Consistent error messages
 *    - Type coercion (string '123' → number 123)
 *    - Sanitization (trim, lowercase, etc.)
 * 
 * Q: What is abortEarly: false?
 * A: Return ALL validation errors, not just the first one.
 *    Better UX - user sees all issues at once instead of
 *    fixing one error at a time.
 * 
 * Q: What is stripUnknown: true?
 * A: Remove fields not defined in schema.
 *    Security: Prevents mass assignment vulnerabilities
 *    Example: User sends { email, password, role: 'admin' }
 *    Only email and password are kept if role not in schema
 * 
 * Q: What are mass assignment vulnerabilities?
 * A: User sends extra fields to modify restricted data:
 *    POST /users { email, password, isAdmin: true }
 *    Without validation, might accidentally set isAdmin
 *    Always explicitly define allowed fields
 * 
 * Q: Alternatives to Joi?
 * A: - Yup (similar to Joi, React-friendly)
 *    - Zod (TypeScript-first)
 *    - Validator.js (function-based)
 *    - AJV (JSON Schema)
 *    - express-validator (wrapper for validator.js)
 * 
 * Q: How to validate nested objects?
 * A: Joi.object({
 *      address: Joi.object({
 *        street: Joi.string().required(),
 *        city: Joi.string().required()
 *      })
 *    })
 * 
 * Q: How to validate arrays?
 * A: Joi.object({
 *      tags: Joi.array().items(Joi.string()).min(1).max(10)
 *    })
 */
