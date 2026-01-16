# 🔄 PostgreSQL to MongoDB Migration Guide

## ✅ Migration Completed!

Your backend has been successfully migrated from a hybrid PostgreSQL + MongoDB setup to **MongoDB only**.

---

## 📊 What Changed

### **Before (Hybrid):**
- ✅ PostgreSQL: Users, Orders, OrderItems
- ✅ MongoDB: Products, Reviews

### **After (MongoDB Only):**
- ✅ MongoDB: Users, Orders (with embedded items), Products, Reviews

---

## 🔑 Key Changes

### **1. Database Models**

**New MongoDB Models:**
- `src/models/mongodb/User.js` - User authentication (was in PostgreSQL)
- `src/models/mongodb/Order.js` - Orders with embedded items (was in PostgreSQL)
- `src/models/mongodb/Product.js` - Products (unchanged)
- `src/models/mongodb/Review.js` - Reviews (unchanged)

**Removed:**
- `src/models/postgres/` folder (no longer needed)
- `src/config/database.js` (PostgreSQL config - removed)

### **2. Data Structure Changes**

**Orders:**
```javascript
// Before (PostgreSQL - separate tables)
Order: { id, userId, orderNumber, ... }
OrderItem: { id, orderId, productId, quantity, ... }

// After (MongoDB - embedded)
Order: {
  _id,
  userId,
  orderNumber,
  items: [
    { productId, productName, quantity, ... }
  ]
}
```

**Users:**
```javascript
// Before (PostgreSQL)
User: { id (UUID), email, password, ... }

// After (MongoDB)
User: { _id (ObjectId), email, password, ... }
```

### **3. Services Updated**

**Authentication Service (`src/services/authService.js`):**
- Changed from `User.findOne({ where: { email } })` to `User.findOne({ email })`
- Changed from `User.findByPk(id)` to `User.findById(id)`
- Changed from `user.update()` to `user.save()`
- Use `user._id` instead of `user.id`

**Order Service (`src/services/orderService.js`):**
- Replaced Sequelize transactions with MongoDB sessions
- Embedded order items instead of separate table
- Changed query methods to Mongoose syntax

### **4. Middleware Updated**

**Auth Middleware (`src/middleware/auth.js`):**
- Changed `User.findByPk()` to `User.findById()`
- Password/refreshToken automatically excluded by schema

**Authorize Middleware (`src/middleware/authorize.js`):**
- Compare ObjectIds using `.toString()`

### **5. Configuration**

**Environment Variables (`.env`):**
```bash
# Removed
PG_HOST=...
PG_PORT=...
PG_DATABASE=...
PG_USER=...
PG_PASSWORD=...

# Only MongoDB now
MONGODB_URI=mongodb://localhost:27017/ecommerce_db
```

**Dependencies Removed:**
- `sequelize`
- `pg`
- `pg-hstore`

---

## 🚀 How to Run

### **1. Install Dependencies**
```bash
npm install
```

### **2. Setup MongoDB**

**Make sure MongoDB is running:**
```bash
# Check if MongoDB is running
mongosh

# If not, start it:
# Mac
brew services start mongodb-community

# Ubuntu
sudo systemctl start mongod

# Windows
# MongoDB runs as a Windows service
```

### **3. Update Environment**

Your `.env` file has been updated. Verify it:
```bash
cat .env
```

Should contain:
- `MONGODB_URI=mongodb://localhost:27017/ecommerce_db`
- No PostgreSQL variables

### **4. Start Server**
```bash
npm run dev
```

You should see:
```
✅ MongoDB connection established successfully
🚀 Server running on port 5000
```

---

## 🔄 MongoDB Transactions

MongoDB now handles transactions for orders:

```javascript
// Creating an order with transaction
const session = await mongoose.startSession();
session.startTransaction();

try {
  // Create order
  await Order.create([orderData], { session });
  
  // Update product stock
  await Product.findByIdAndUpdate(productId, { $inc: { stock: -qty } }, { session });
  
  // Commit
  await session.commitTransaction();
} catch (error) {
  // Rollback
  await session.abortTransaction();
  throw error;
}
```

**Requirements:**
- MongoDB 4.0+ with replica set (for transactions)
- For local dev without replica set, transactions will error
- Alternative: Remove transaction code or setup replica set

---

## 📝 API Changes

### **ID Format**

**Before (PostgreSQL UUID):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000"
}
```

**After (MongoDB ObjectId):**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "id": "507f1f77bcf86cd799439011"
}
```

### **Embedded Data**

**Order Response:**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "orderNumber": "ORD-1234567890-ABC123",
  "userId": "507f1f77bcf86cd799439012",
  "items": [
    {
      "productId": "507f1f77bcf86cd799439013",
      "productName": "Product Name",
      "quantity": 2,
      "subtotal": 199.98
    }
  ],
  "totalAmount": 199.98,
  "status": "pending"
}
```

---

## 🎯 Benefits of MongoDB Only

### **1. Simpler Architecture**
- One database to manage
- No need to coordinate between databases
- Easier deployment

### **2. Better Performance**
- No cross-database queries
- Embedded documents (fewer queries)
- Faster reads

### **3. Easier Scaling**
- MongoDB horizontal scaling (sharding)
- No complex distributed transactions
- Better for microservices

### **4. Development Speed**
- Flexible schema
- Faster iterations
- Less boilerplate code

---

## ⚠️ Important Notes

### **Transactions Require Replica Set**

MongoDB transactions need a replica set. For local development:

**Option 1: Disable transactions (simplest for local dev)**
```javascript
// In orderService.js, replace transaction code with:
const order = await Order.create(orderData);
await Product.findByIdAndUpdate(productId, { $inc: { stock: -qty } });
```

**Option 2: Setup local replica set**
```bash
# Start MongoDB with replica set
mongod --replSet rs0

# Initialize replica set
mongosh
rs.initiate()
```

### **Data Migration**

If you had existing data in PostgreSQL:

1. Export data from PostgreSQL
2. Transform to MongoDB format
3. Import to MongoDB

**Example script:**
```javascript
// migrate.js
const { User: PgUser } = require('./old-models/postgres');
const { User: MongoUser } = require('./src/models/mongodb');

async function migrateUsers() {
  const pgUsers = await PgUser.findAll();
  
  for (const pgUser of pgUsers) {
    await MongoUser.create({
      email: pgUser.email,
      password: pgUser.password, // Already hashed
      firstName: pgUser.firstName,
      lastName: pgUser.lastName,
      role: pgUser.role,
      isActive: pgUser.isActive
    });
  }
}
```

---

## 🔍 Testing

Test all endpoints to ensure they work:

```bash
# Register user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"Test123!","firstName":"Test","lastName":"User"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"Test123!"}'

# Get products
curl http://localhost:5000/api/products

# Create order (with your access token)
curl -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"items":[{"productId":"PRODUCT_ID","quantity":1}],"shippingAddress":{...},"paymentMethod":"credit_card"}'
```

---

## 📚 Learn More

**MongoDB Concepts:**
- [MongoDB Transactions](https://docs.mongodb.com/manual/core/transactions/)
- [Mongoose Schemas](https://mongoosejs.com/docs/guide.html)
- [Data Modeling](https://docs.mongodb.com/manual/core/data-modeling-introduction/)
- [Embedded vs Referenced](https://docs.mongodb.com/manual/core/data-model-design/)

**Migration Resources:**
- [SQL to MongoDB Mapping](https://docs.mongodb.com/manual/reference/sql-comparison/)
- [Mongoose Migration Guide](https://mongoosejs.com/docs/migrating_to_8.html)

---

## ✅ Checklist

- [x] Created MongoDB User model
- [x] Created MongoDB Order model (with embedded items)
- [x] Updated authService to use MongoDB
- [x] Updated orderService to use MongoDB
- [x] Updated auth middleware
- [x] Updated authorize middleware
- [x] Removed PostgreSQL dependencies
- [x] Updated .env file
- [x] Updated server.js
- [x] Updated config.js

**Ready to use!** 🚀

---

## 💡 Next Steps

1. Test all API endpoints
2. Review MongoDB transaction requirements
3. Consider adding indexes for performance
4. Setup MongoDB backup strategy
5. Plan for production deployment

**Your backend is now running on MongoDB only!** 🎉
