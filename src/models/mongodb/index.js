/**
 * MongoDB Models Index
 * All models now use MongoDB
 */

const User = require('./User');
const Product = require('./Product');
const Review = require('./Review');
const Order = require('./Order');

module.exports = {
  User,
  Product,
  Review,
  Order
};
