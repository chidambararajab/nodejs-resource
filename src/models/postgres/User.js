/**
 * User Model (PostgreSQL - Sequelize)
 * 
 * INTERVIEW TIP: User data requires ACID compliance
 * PostgreSQL ensures data integrity and consistency
 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../../config/database');
const { hashPassword } = require('../../utils/password');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    comment: 'UUID prevents ID enumeration attacks'
  },
  
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: {
        msg: 'Must be a valid email address'
      }
    },
    comment: 'Unique email for authentication'
  },
  
  password: {
    type: DataTypes.STRING,
    allowNull: false,
    comment: 'Bcrypt hashed password'
  },
  
  firstName: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      len: {
        args: [2, 50],
        msg: 'First name must be between 2 and 50 characters'
      }
    }
  },
  
  lastName: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      len: {
        args: [2, 50],
        msg: 'Last name must be between 2 and 50 characters'
      }
    }
  },
  
  role: {
    type: DataTypes.ENUM('user', 'admin'),
    defaultValue: 'user',
    allowNull: false,
    comment: 'Role-based access control'
  },
  
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    allowNull: false,
    comment: 'Soft delete - disable instead of deleting'
  },
  
  lastLoginAt: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: 'Track user activity'
  },
  
  refreshToken: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Store refresh token for token refresh flow'
  }
}, {
  tableName: 'users',
  timestamps: true, // Adds createdAt and updatedAt
  indexes: [
    {
      unique: true,
      fields: ['email']
    },
    {
      fields: ['role']
    }
  ]
});

/**
 * Hooks - Execute before/after database operations
 * INTERVIEW TIP: Hooks are lifecycle callbacks
 */

// Hash password before creating user
User.beforeCreate(async (user) => {
  if (user.password) {
    user.password = await hashPassword(user.password);
  }
});

// Hash password before updating if password changed
User.beforeUpdate(async (user) => {
  if (user.changed('password')) {
    user.password = await hashPassword(user.password);
  }
});

/**
 * Instance Methods - Methods on individual records
 */

// Don't send password in JSON responses
User.prototype.toJSON = function() {
  const values = { ...this.get() };
  delete values.password;
  delete values.refreshToken;
  return values;
};

module.exports = User;

/**
 * INTERVIEW QUESTIONS:
 * 
 * Q: Why use UUID instead of auto-increment ID?
 * A: - Prevents ID enumeration (security)
 *    - Globally unique across distributed systems
 *    - Can generate on client-side
 *    - No collision risk when merging databases
 *    Downside: Larger storage, slower indexing than integers
 * 
 * Q: What are Sequelize hooks?
 * A: Lifecycle callbacks that run before/after operations:
 *    beforeCreate, afterCreate, beforeUpdate, afterUpdate, etc.
 *    Used for: password hashing, data transformation, validation
 * 
 * Q: Why store refreshToken in database?
 * A: Allows token revocation - when user logs out, delete refresh token.
 *    Makes JWT "revocable" without losing stateless benefit.
 * 
 * Q: What is soft delete?
 * A: Setting isActive=false instead of deleting record.
 *    Benefits: Data recovery, audit trails, referential integrity
 * 
 * Q: Why use ENUM for role?
 * A: Database-level constraint ensures only valid values.
 *    Better than string (prevents typos, enforces consistency)
 * 
 * Q: What are indexes and why use them?
 * A: Database structures that speed up queries.
 *    Index email (unique lookups), role (filter by role)
 *    Trade-off: Faster reads, slower writes
 * 
 * Q: Why override toJSON()?
 * A: Prevents accidentally sending password/tokens in API responses.
 *    Sequelize calls toJSON() when serializing to JSON.
 * 
 * Q: What's the difference between validation and constraints?
 * A: - Validation: Application-level (Sequelize), before DB query
 *    - Constraints: Database-level (PostgreSQL), enforced by DB
 *    Use both for defense in depth!
 */
