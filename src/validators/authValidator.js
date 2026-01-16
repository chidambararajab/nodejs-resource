/**
 * Authentication Validation Schemas
 * Define validation rules for auth endpoints
 */

const Joi = require('joi');

/**
 * Register Validation
 */
const registerSchema = Joi.object({
  email: Joi.string()
    .email()
    .lowercase()
    .trim()
    .required()
    .messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required'
    }),
  
  password: Joi.string()
    .min(8)
    .max(128)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .required()
    .messages({
      'string.min': 'Password must be at least 8 characters long',
      'string.pattern.base': 'Password must contain at least one uppercase letter, one lowercase letter, and one number',
      'any.required': 'Password is required'
    }),
  
  firstName: Joi.string()
    .min(2)
    .max(50)
    .trim()
    .required()
    .messages({
      'string.min': 'First name must be at least 2 characters',
      'string.max': 'First name cannot exceed 50 characters',
      'any.required': 'First name is required'
    }),
  
  lastName: Joi.string()
    .min(2)
    .max(50)
    .trim()
    .required()
    .messages({
      'string.min': 'Last name must be at least 2 characters',
      'string.max': 'Last name cannot exceed 50 characters',
      'any.required': 'Last name is required'
    })
});

/**
 * Login Validation
 */
const loginSchema = Joi.object({
  email: Joi.string()
    .email()
    .lowercase()
    .trim()
    .required()
    .messages({
      'string.email': 'Please provide a valid email address',
      'any.required': 'Email is required'
    }),
  
  password: Joi.string()
    .required()
    .messages({
      'any.required': 'Password is required'
    })
});

/**
 * Refresh Token Validation
 */
const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string()
    .required()
    .messages({
      'any.required': 'Refresh token is required'
    })
});

module.exports = {
  registerSchema,
  loginSchema,
  refreshTokenSchema
};

/**
 * INTERVIEW TIP: Password Security Rules
 * 
 * Minimum Requirements:
 * - At least 8 characters (better: 12+)
 * - Mix of uppercase and lowercase
 * - At least one number
 * - At least one special character (optional but recommended)
 * 
 * Don't:
 * - Set maximum length too low (allow passphrases)
 * - Require rotation (leads to weak passwords)
 * - Prevent password managers (no paste blocking)
 * 
 * Do:
 * - Check against breached password databases (haveibeenpwned API)
 * - Implement rate limiting on login
 * - Add account lockout after failed attempts
 * - Use bcrypt/scrypt/argon2 for hashing
 */
