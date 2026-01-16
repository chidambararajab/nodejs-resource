/**
 * Product Validation Schemas
 */

const Joi = require('joi');

/**
 * Create Product Validation
 */
const createProductSchema = Joi.object({
  name: Joi.string()
    .min(3)
    .max(200)
    .trim()
    .required(),
  
  description: Joi.string()
    .min(10)
    .max(2000)
    .trim()
    .required(),
  
  price: Joi.number()
    .positive()
    .precision(2)
    .required()
    .messages({
      'number.positive': 'Price must be a positive number'
    }),
  
  compareAtPrice: Joi.number()
    .positive()
    .precision(2)
    .greater(Joi.ref('price'))
    .optional()
    .messages({
      'number.greater': 'Compare at price must be greater than price'
    }),
  
  category: Joi.string()
    .valid('electronics', 'clothing', 'books', 'home', 'sports', 'other')
    .required(),
  
  brand: Joi.string()
    .max(100)
    .trim()
    .optional(),
  
  sku: Joi.string()
    .uppercase()
    .alphanum()
    .min(3)
    .max(50)
    .required()
    .messages({
      'string.alphanum': 'SKU must contain only letters and numbers'
    }),
  
  stock: Joi.number()
    .integer()
    .min(0)
    .default(0),
  
  images: Joi.array()
    .items(
      Joi.object({
        url: Joi.string().uri().required(),
        alt: Joi.string().max(200).optional(),
        isPrimary: Joi.boolean().default(false)
      })
    )
    .min(1)
    .required()
    .messages({
      'array.min': 'At least one product image is required'
    }),
  
  attributes: Joi.object()
    .pattern(Joi.string(), Joi.any())
    .optional(),
  
  tags: Joi.array()
    .items(Joi.string().lowercase().trim().max(50))
    .max(10)
    .optional(),
  
  isFeatured: Joi.boolean()
    .default(false)
});

/**
 * Update Product Validation (all fields optional)
 */
const updateProductSchema = Joi.object({
  name: Joi.string().min(3).max(200).trim(),
  description: Joi.string().min(10).max(2000).trim(),
  price: Joi.number().positive().precision(2),
  compareAtPrice: Joi.number().positive().precision(2),
  category: Joi.string().valid('electronics', 'clothing', 'books', 'home', 'sports', 'other'),
  brand: Joi.string().max(100).trim(),
  sku: Joi.string().uppercase().alphanum().min(3).max(50),
  stock: Joi.number().integer().min(0),
  images: Joi.array().items(
    Joi.object({
      url: Joi.string().uri().required(),
      alt: Joi.string().max(200),
      isPrimary: Joi.boolean()
    })
  ),
  attributes: Joi.object().pattern(Joi.string(), Joi.any()),
  tags: Joi.array().items(Joi.string().lowercase().trim().max(50)).max(10),
  isActive: Joi.boolean(),
  isFeatured: Joi.boolean()
}).min(1); // At least one field must be provided

/**
 * Query Parameters Validation
 */
const productQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  category: Joi.string().valid('electronics', 'clothing', 'books', 'home', 'sports', 'other'),
  minPrice: Joi.number().positive(),
  maxPrice: Joi.number().positive().greater(Joi.ref('minPrice')),
  search: Joi.string().max(100).trim(),
  sortBy: Joi.string().valid('price', '-price', 'createdAt', '-createdAt', 'rating', '-rating').default('-createdAt')
});

module.exports = {
  createProductSchema,
  updateProductSchema,
  productQuerySchema
};

/**
 * INTERVIEW QUESTIONS:
 * 
 * Q: What is Joi.ref()?
 * A: References another field in the same object.
 *    Example: compareAtPrice must be greater than price
 *    Validates relationships between fields
 * 
 * Q: What is .pattern() for objects?
 * A: Validates dynamic keys in objects.
 *    attributes: { color: 'red', size: 'M' }
 *    pattern(Joi.string(), Joi.any()) allows any string key with any value
 * 
 * Q: Why separate create and update schemas?
 * A: Create: All required fields
 *    Update: All optional (partial update), but at least one required
 *    Different rules for different operations
 */
