# 🎯 MERN + PERN STACK INTERVIEW GUIDE

Complete interview preparation guide covering all aspects of backend development.

---

## 📋 TABLE OF CONTENTS

1. [Node.js & Express Fundamentals](#nodejs--express-fundamentals)
2. [Database Concepts](#database-concepts)
3. [Authentication & Authorization](#authentication--authorization)
4. [API Design & Best Practices](#api-design--best-practices)
5. [Security](#security)
6. [Performance & Scalability](#performance--scalability)
7. [Error Handling](#error-handling)
8. [Testing](#testing)
9. [Deployment](#deployment)
10. [System Design Questions](#system-design-questions)

---

## 🟢 Node.js & Express Fundamentals

### Q1: What is Node.js and how does it work?

**Answer:**
Node.js is a JavaScript runtime built on Chrome's V8 engine that executes JavaScript outside the browser.

**Key Features:**
- **Event-driven**: Uses event loop for non-blocking I/O
- **Single-threaded**: One thread handles many connections (via event loop)
- **Non-blocking I/O**: Asynchronous operations don't block execution
- **V8 Engine**: Compiles JS to machine code for fast execution

**Event Loop Phases:**
1. Timers (setTimeout, setInterval)
2. Pending callbacks
3. Idle/prepare
4. Poll (retrieve new I/O events)
5. Check (setImmediate)
6. Close callbacks

**When to use Node.js:**
✅ Real-time applications (chat, notifications)
✅ API servers
✅ Microservices
✅ I/O-heavy operations

**When NOT to use:**
❌ CPU-intensive tasks (video processing, ML)
❌ Blocking operations

---

### Q2: What is Express.js and why use it?

**Answer:**
Express is a minimal web framework for Node.js that simplifies building web applications and APIs.

**Benefits:**
- Routing system
- Middleware support
- Template engine integration
- Simplified request/response handling
- Large ecosystem

**Without Express:**
```javascript
const http = require('http');
http.createServer((req, res) => {
  if (req.url === '/api/users' && req.method === 'GET') {
    // Handle manually
  }
}).listen(3000);
```

**With Express:**
```javascript
const express = require('express');
const app = express();
app.get('/api/users', (req, res) => {
  res.json({ users: [] });
});
app.listen(3000);
```

---

### Q3: Explain middleware in Express

**Answer:**
Middleware are functions that execute during the request-response cycle. They have access to `req`, `res`, and `next`.

**Types:**
1. **Application-level**: `app.use(middleware)`
2. **Router-level**: `router.use(middleware)`
3. **Error-handling**: `(err, req, res, next) => {}`
4. **Built-in**: `express.json()`, `express.static()`
5. **Third-party**: `morgan`, `helmet`, `cors`

**Example:**
```javascript
// Logger middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next(); // Pass to next middleware
});

// Auth middleware
const auth = (req, res, next) => {
  if (!req.headers.authorization) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
};

// Use in route
app.get('/protected', auth, (req, res) => {
  res.json({ message: 'Protected data' });
});
```

**Execution Order:**
Request → Middleware 1 → Middleware 2 → Route Handler → Response
(If any middleware doesn't call `next()`, chain stops)

---

### Q4: Callbacks vs Promises vs Async/Await

**Answer:**

**1. Callbacks** (old way, callback hell):
```javascript
fs.readFile('file.txt', (err, data) => {
  if (err) throw err;
  processData(data, (err, result) => {
    if (err) throw err;
    saveResult(result, (err) => {
      if (err) throw err;
      console.log('Done');
    });
  });
});
```

**2. Promises** (better, chainable):
```javascript
readFile('file.txt')
  .then(data => processData(data))
  .then(result => saveResult(result))
  .then(() => console.log('Done'))
  .catch(err => console.error(err));
```

**3. Async/Await** (best, synchronous-looking):
```javascript
async function processFile() {
  try {
    const data = await readFile('file.txt');
    const result = await processData(data);
    await saveResult(result);
    console.log('Done');
  } catch (err) {
    console.error(err);
  }
}
```

**Key Differences:**
- Callbacks: Error-first pattern, callback hell
- Promises: `.then()` chains, `.catch()` for errors
- Async/Await: Syntactic sugar over promises, try-catch for errors

---

### Q5: What is the difference between require() and import?

**Answer:**

**require() - CommonJS (Node.js default):**
```javascript
// Synchronous loading
const express = require('express');
const { Router } = require('express');

// Dynamic imports
const module = require(dynamicPath);

// Can be called anywhere
if (condition) {
  const something = require('./module');
}
```

**import - ES6 Modules:**
```javascript
// Static imports (top-level only)
import express from 'express';
import { Router } from 'express';

// Must be at top of file
// Cannot be conditional
// Tree-shaking friendly (unused code removed)
```

**Which to use?**
- Node.js: CommonJS (require) by default
- ES Modules: Add `"type": "module"` to package.json
- Modern Node (v14+): Both supported
- This project: CommonJS for compatibility

---

## 💾 Database Concepts

### Q6: When to use SQL vs NoSQL?

**Answer:**

**PostgreSQL (SQL)** - Use when you need:
✅ ACID transactions (payments, orders)
✅ Complex JOINs (relational data)
✅ Referential integrity (foreign keys)
✅ Structured data with defined schema
✅ Strong consistency

**Example:** Users, Orders, Transactions, Financial data

**MongoDB (NoSQL)** - Use when you need:
✅ Flexible schema (varying attributes)
✅ Horizontal scalability
✅ Fast reads
✅ Nested/embedded documents
✅ Rapid development

**Example:** Product catalogs, Content management, Logs, Real-time data

**This Project Uses Both:**
- **PostgreSQL**: Users (auth), Orders (transactions)
- **MongoDB**: Products (flexible attributes), Reviews (nested data)

---

### Q7: What are database indexes and when to use them?

**Answer:**
Indexes are data structures that improve query performance by creating quick lookup paths.

**How they work:**
- Like a book's index - find pages quickly
- B-tree structure (sorted tree)
- Trade-off: Faster reads, slower writes

**When to index:**
✅ Columns in WHERE clauses
✅ Columns used in JOIN
✅ Columns used in ORDER BY
✅ Unique constraints (email, username)
✅ Foreign keys

**When NOT to index:**
❌ Small tables (full scan is fast)
❌ Columns with low cardinality (e.g., boolean)
❌ Tables with frequent writes
❌ Columns rarely queried

**Example:**
```javascript
// Mongoose
productSchema.index({ category: 1, price: 1 }); // Compound index
productSchema.index({ name: 'text', description: 'text' }); // Text search

// Sequelize
User.init({
  email: {
    type: DataTypes.STRING,
    unique: true // Creates index
  }
}, {
  indexes: [
    { fields: ['email'] },
    { fields: ['role'] }
  ]
});
```

---

### Q8: What are database transactions?

**Answer:**
Transactions ensure multiple operations succeed or fail together (atomicity).

**ACID Properties:**
- **A**tomicity: All or nothing
- **C**onsistency: Valid state before/after
- **I**solation: Concurrent transactions don't interfere
- **D**urability: Committed changes persist

**Example - Creating Order:**
```javascript
const transaction = await sequelize.transaction();

try {
  // 1. Create order
  const order = await Order.create(orderData, { transaction });
  
  // 2. Create order items
  await OrderItem.bulkCreate(items, { transaction });
  
  // 3. Update inventory
  await Product.decrement('stock', { where: { id: productId }, transaction });
  
  // All succeeded - commit
  await transaction.commit();
} catch (error) {
  // Something failed - rollback all
  await transaction.rollback();
  throw error;
}
```

**Isolation Levels:**
1. READ UNCOMMITTED (dirty reads possible)
2. READ COMMITTED (default in PostgreSQL)
3. REPEATABLE READ
4. SERIALIZABLE (complete isolation, slowest)

---

### Q9: What is the N+1 query problem?

**Answer:**
Fetching parent records (1 query) then fetching related records for each parent (N queries).

**Problem:**
```javascript
// 1 query to get all users
const users = await User.findAll();

// N queries - one per user!
for (const user of users) {
  user.orders = await Order.findAll({ where: { userId: user.id } });
}
// Total: 1 + N queries
```

**Solution - Eager Loading:**
```javascript
// Single query with JOIN
const users = await User.findAll({
  include: [{ model: Order, as: 'orders' }]
});
// Total: 1 query
```

**Mongoose:**
```javascript
// Bad (N+1)
const reviews = await Review.find();
for (const review of reviews) {
  review.product = await Product.findById(review.productId);
}

// Good (eager loading)
const reviews = await Review.find().populate('productId');
```

---

### Q10: Explain database normalization

**Answer:**
Process of organizing data to reduce redundancy.

**Normal Forms:**

**1NF - No repeating groups:**
```
❌ User: { id: 1, name: 'John', phones: '123,456,789' }
✅ User: { id: 1, name: 'John' }
   Phone: { id: 1, userId: 1, number: '123' }
```

**2NF - No partial dependencies:**
```
❌ OrderItem: { orderId, productId, productName, productPrice, orderDate }
   (productName depends only on productId, not full key)
✅ OrderItem: { orderId, productId, quantity }
   Product: { productId, name, price }
```

**3NF - No transitive dependencies:**
```
❌ Order: { id, userId, userName, userEmail }
   (userName depends on userId, not orderId)
✅ Order: { id, userId }
   User: { id, name, email }
```

**Denormalization:**
Sometimes break rules for performance:
```javascript
// Store user name in review (avoid JOIN)
Review: { id, userId, userName, comment }
// Trade-off: Faster reads, but must update if user changes name
```

---

## 🔐 Authentication & Authorization

### Q11: Explain JWT authentication flow

**Answer:**

**JWT Structure:** `Header.Payload.Signature`
- Header: Algorithm (HS256) + Type (JWT)
- Payload: User data (id, role, exp)
- Signature: HMAC signature to verify integrity

**Authentication Flow:**
```
1. User logs in (email + password)
2. Server verifies credentials
3. Server generates JWT with user data
4. Server returns JWT to client
5. Client stores JWT (localStorage/cookie)
6. Client sends JWT in Authorization header
7. Server verifies JWT signature
8. Server extracts user from JWT payload
9. Server processes request with user context
```

**Implementation:**
```javascript
// Generate token
const token = jwt.sign(
  { id: user.id, role: user.role }, // Payload
  process.env.JWT_SECRET,            // Secret key
  { expiresIn: '7d' }                // Options
);

// Verify token
const decoded = jwt.verify(token, process.env.JWT_SECRET);
const user = await User.findByPk(decoded.id);
```

---

### Q12: JWT vs Session-based authentication

**Answer:**

| Feature | JWT | Session |
|---------|-----|---------|
| **Storage** | Client (localStorage/cookie) | Server (memory/database) |
| **Stateless** | Yes (no server state) | No (server stores sessions) |
| **Scalability** | Easy (no shared state) | Hard (need sticky sessions) |
| **Security** | Can't revoke until expiry | Easy to revoke (delete session) |
| **Performance** | No DB lookup | DB lookup per request |
| **Size** | Larger (sent with every request) | Smaller (just session ID) |
| **Mobile-friendly** | Yes | Limited |

**When to use JWT:**
- Microservices
- Mobile apps
- Scalable systems
- Stateless APIs

**When to use Sessions:**
- Monolithic apps
- Need to revoke access immediately
- Smaller payload size needed

**Hybrid Approach (This Project):**
- Short-lived access token (JWT, 15 min)
- Long-lived refresh token (stored in DB, 30 days)
- Best of both worlds!

---

### Q13: What's the difference between authentication and authorization?

**Answer:**

**Authentication** - WHO you are
- Verify identity
- Login process
- Check credentials (email + password)
- Issue token/session
- Answers: "Are you who you claim to be?"

**Authorization** - WHAT you can do
- Verify permissions
- Check roles/permissions
- Protect resources
- Answers: "Are you allowed to do this?"

**Example:**
```javascript
// Authentication (protect middleware)
const protect = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Not authenticated' });
  
  const decoded = jwt.verify(token, SECRET);
  req.user = await User.findByPk(decoded.id);
  next();
};

// Authorization (authorize middleware)
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    next();
  };
};

// Usage
app.post('/products', protect, authorize('admin'), createProduct);
// Must be logged in (authenticated) AND be an admin (authorized)
```

**HTTP Status Codes:**
- 401 Unauthorized: Authentication failed
- 403 Forbidden: Authorization failed

---

### Q14: How to securely store passwords?

**Answer:**

**Never store plain text passwords!**

**Use bcrypt:**
```javascript
// Hash password
const salt = await bcrypt.genSalt(10); // Generate salt
const hashedPassword = await bcrypt.hash('password123', salt);

// Compare password
const isMatch = await bcrypt.compare('password123', hashedPassword);
```

**Why bcrypt?**
- Slow by design (prevents brute force)
- Includes salt (prevents rainbow tables)
- Adaptive (can increase rounds as computers get faster)

**Salt Rounds:**
- 10 rounds = 2^10 iterations (~100ms)
- 12 rounds = 2^12 iterations (~250ms)
- Higher = more secure but slower
- 10-12 recommended for production

**Alternatives:**
- scrypt (memory-hard)
- argon2 (modern, winner of password hashing competition)
- PBKDF2 (used by many companies)

**What NOT to do:**
❌ MD5 (too fast, collision attacks)
❌ SHA1 (too fast, deprecated)
❌ SHA256 alone (too fast)
❌ Encryption (reversible, not suitable for passwords)

---

## 🚀 API Design & Best Practices

### Q15: What is REST and RESTful API design?

**Answer:**
REST (Representational State Transfer) is an architectural style for APIs.

**REST Principles:**

**1. Client-Server Separation**
- Client and server are independent
- Can evolve separately

**2. Stateless**
- Each request contains all information needed
- Server doesn't store client state

**3. Cacheable**
- Responses should indicate if they're cacheable

**4. Uniform Interface**
- Resources identified by URIs
- Use HTTP methods correctly
- Self-descriptive messages

**5. Layered System**
- Client doesn't know if talking to end server or intermediary

**RESTful URL Design:**
```
GET    /api/products           - List all products
POST   /api/products           - Create product
GET    /api/products/:id       - Get single product
PUT    /api/products/:id       - Update product (full)
PATCH  /api/products/:id       - Update product (partial)
DELETE /api/products/:id       - Delete product

GET    /api/products/:id/reviews  - Get product reviews
POST   /api/products/:id/reviews  - Add review
```

**Best Practices:**
✅ Use nouns, not verbs (`/products`, not `/getProducts`)
✅ Use plural for collections (`/products`, not `/product`)
✅ Use HTTP methods correctly
✅ Use proper status codes
✅ Version your API (`/api/v1/products`)
✅ Use query params for filtering (`?category=electronics&sort=-price`)

---

### Q16: HTTP Methods and when to use them

**Answer:**

| Method | Purpose | Safe | Idempotent | Request Body | Response Body |
|--------|---------|------|------------|--------------|---------------|
| GET | Retrieve resource | ✅ | ✅ | ❌ | ✅ |
| POST | Create resource | ❌ | ❌ | ✅ | ✅ |
| PUT | Replace resource | ❌ | ✅ | ✅ | ✅ |
| PATCH | Partial update | ❌ | ❌ | ✅ | ✅ |
| DELETE | Remove resource | ❌ | ✅ | ❌ | ✅ |
| HEAD | Like GET but no body | ✅ | ✅ | ❌ | ❌ |
| OPTIONS | Get allowed methods | ✅ | ✅ | ❌ | ✅ |

**Safe:** Doesn't modify server state
**Idempotent:** Multiple identical requests = same result as single request

**Examples:**

**POST (Create):**
```javascript
POST /api/products
{ "name": "Phone", "price": 999 }
→ 201 Created
{ "id": "123", "name": "Phone", "price": 999 }
```

**PUT (Replace):**
```javascript
PUT /api/products/123
{ "name": "New Phone", "price": 1099 }
→ 200 OK
// Replaces entire resource
```

**PATCH (Partial Update):**
```javascript
PATCH /api/products/123
{ "price": 899 }
→ 200 OK
// Only updates price, keeps other fields
```

**DELETE:**
```javascript
DELETE /api/products/123
→ 200 OK or 204 No Content
```

---

### Q17: How to implement pagination?

**Answer:**

**1. Offset-Based Pagination (Page Numbers):**
```javascript
GET /api/products?page=2&limit=10

// Implementation
const page = parseInt(req.query.page) || 1;
const limit = parseInt(req.query.limit) || 10;
const offset = (page - 1) * limit;

const products = await Product.find()
  .limit(limit)
  .skip(offset);

const total = await Product.countDocuments();

res.json({
  products,
  pagination: {
    page,
    limit,
    total,
    pages: Math.ceil(total / limit),
    hasNext: page * limit < total,
    hasPrev: page > 1
  }
});
```

**Pros:** Simple, can jump to any page
**Cons:** Slow for large offsets, inconsistent results if data changes

**2. Cursor-Based Pagination (Recommended for large datasets):**
```javascript
GET /api/products?cursor=507f1f77bcf86cd799439011&limit=10

// Implementation
const cursor = req.query.cursor;
const limit = parseInt(req.query.limit) || 10;

const query = cursor ? { _id: { $gt: cursor } } : {};
const products = await Product.find(query)
  .sort({ _id: 1 })
  .limit(limit + 1); // Fetch one extra to check if more exist

const hasNext = products.length > limit;
if (hasNext) products.pop(); // Remove extra item

const nextCursor = hasNext ? products[products.length - 1]._id : null;

res.json({
  products,
  pagination: {
    nextCursor,
    hasNext
  }
});
```

**Pros:** Fast, consistent results, scalable
**Cons:** Can't jump to specific page

---

### Q18: How to version APIs?

**Answer:**

**1. URL Versioning (Most Common):**
```javascript
/api/v1/products
/api/v2/products

const v1Router = require('./routes/v1');
const v2Router = require('./routes/v2');

app.use('/api/v1', v1Router);
app.use('/api/v2', v2Router);
```

**2. Header Versioning:**
```javascript
Accept: application/vnd.api.v1+json

// Middleware
app.use((req, res, next) => {
  const version = req.get('Accept')?.match(/v(\d+)/)?.[1] || '1';
  req.apiVersion = version;
  next();
});
```

**3. Query Parameter:**
```javascript
/api/products?version=1

const version = req.query.version || '1';
```

**Best Practice:**
- URL versioning (explicit, easy to test)
- Only version when breaking changes
- Support older versions for reasonable time
- Document deprecation timeline

---

## 🔒 Security

### Q19: Common security vulnerabilities and how to prevent them

**Answer:**

**1. SQL/NoSQL Injection:**
```javascript
// ❌ BAD (vulnerable)
const query = `SELECT * FROM users WHERE email = '${req.body.email}'`;
// Attacker: email = "' OR '1'='1"

// ✅ GOOD (use ORM/ODM)
const user = await User.findOne({ where: { email: req.body.email } });
// Sequelize/Mongoose sanitize inputs
```

**2. Cross-Site Scripting (XSS):**
```javascript
// ❌ BAD
res.send(`<h1>Hello ${req.query.name}</h1>`);
// Attacker: ?name=<script>alert('XSS')</script>

// ✅ GOOD
// Use helmet middleware
app.use(helmet());
// Sanitize inputs
const sanitized = validator.escape(req.body.input);
// Use Content Security Policy
```

**3. Cross-Site Request Forgery (CSRF):**
```javascript
// ✅ Protection
const csrf = require('csurf');
app.use(csrf({ cookie: true }));

app.get('/form', (req, res) => {
  res.json({ csrfToken: req.csrfToken() });
});

app.post('/transfer', (req, res) => {
  // CSRF token validated automatically
});
```

**4. Brute Force Attacks:**
```javascript
// ✅ Rate limiting
const rateLimit = require('express-rate-limit');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts
  message: 'Too many login attempts'
});

app.post('/login', loginLimiter, loginHandler);
```

**5. Sensitive Data Exposure:**
```javascript
// ❌ BAD
res.json(user); // Includes password hash

// ✅ GOOD
delete user.password;
res.json(user);

// Or use toJSON override
User.prototype.toJSON = function() {
  const values = Object.assign({}, this.get());
  delete values.password;
  return values;
};
```

**6. Missing Authentication:**
```javascript
// ✅ Protect routes
app.get('/profile', protect, getProfile);
app.post('/products', protect, authorize('admin'), createProduct);
```

**7. Insecure Direct Object References (IDOR):**
```javascript
// ❌ BAD
app.get('/orders/:id', async (req, res) => {
  const order = await Order.findByPk(req.params.id);
  res.json(order); // Any user can access any order!
});

// ✅ GOOD
app.get('/orders/:id', protect, async (req, res) => {
  const order = await Order.findOne({
    where: {
      id: req.params.id,
      userId: req.user.id // Ensure user owns the order
    }
  });
  if (!order) return res.status(404).json({ error: 'Not found' });
  res.json(order);
});
```

---

### Q20: How to implement CORS securely?

**Answer:**

**What is CORS?**
Cross-Origin Resource Sharing - allows frontend (different domain) to access API.

**Configuration:**
```javascript
const cors = require('cors');

// ❌ BAD (allows all origins)
app.use(cors());

// ✅ GOOD (whitelist specific origins)
const corsOptions = {
  origin: (origin, callback) => {
    const whitelist = [
      'https://myapp.com',
      'https://admin.myapp.com'
    ];
    
    if (!origin || whitelist.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true, // Allow cookies
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));
```

**Preflight Requests:**
```javascript
// Browser sends OPTIONS request first for non-simple requests
app.options('*', cors(corsOptions)); // Handle preflight
```

**Production Best Practices:**
- Whitelist specific origins (not *)
- Enable credentials only if needed
- Limit allowed methods
- Set appropriate headers

---

## ⚡ Performance & Scalability

### Q21: How to optimize database queries?

**Answer:**

**1. Use Indexes:**
```javascript
// Add indexes to frequently queried fields
productSchema.index({ category: 1 });
productSchema.index({ price: 1 });
productSchema.index({ category: 1, price: 1 }); // Compound index
```

**2. Avoid N+1 Queries:**
```javascript
// ❌ BAD (N+1)
const users = await User.findAll();
for (const user of users) {
  user.orders = await Order.findAll({ where: { userId: user.id } });
}

// ✅ GOOD (single query)
const users = await User.findAll({
  include: [{ model: Order, as: 'orders' }]
});
```

**3. Pagination:**
```javascript
// Don't fetch all records
const products = await Product.find()
  .limit(10)
  .skip((page - 1) * 10);
```

**4. Select Only Needed Fields:**
```javascript
// ❌ Fetch everything
const users = await User.findAll();

// ✅ Select specific fields
const users = await User.findAll({
  attributes: ['id', 'name', 'email']
});
```

**5. Use Connection Pooling:**
```javascript
// PostgreSQL
const sequelize = new Sequelize(database, username, password, {
  pool: {
    max: 10, // Maximum connections
    min: 0,
    acquire: 30000,
    idle: 10000
  }
});
```

**6. Caching:**
```javascript
const redis = require('redis');
const client = redis.createClient();

// Check cache first
app.get('/products/:id', async (req, res) => {
  const cached = await client.get(`product:${req.params.id}`);
  if (cached) return res.json(JSON.parse(cached));
  
  const product = await Product.findById(req.params.id);
  await client.setex(`product:${req.params.id}`, 3600, JSON.stringify(product));
  res.json(product);
});
```

---

### Q22: How to scale a Node.js application?

**Answer:**

**1. Vertical Scaling (Scale Up):**
- Add more CPU/RAM to single server
- Limited by hardware
- Simpler but expensive

**2. Horizontal Scaling (Scale Out):**
- Add more servers
- Use load balancer
- Better for high traffic

**Clustering (Single Machine):**
```javascript
const cluster = require('cluster');
const os = require('os');

if (cluster.isMaster) {
  const numCPUs = os.cpus().length;
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork(); // Create worker process
  }
} else {
  require('./server'); // Worker runs server
}
```

**Load Balancing:**
```
        Load Balancer (NGINX)
              ↓
    ┌─────────┼─────────┐
    ↓         ↓         ↓
Server 1  Server 2  Server 3
```

**Database Scaling:**
- Read replicas (distribute reads)
- Sharding (partition data)
- Connection pooling

**Caching:**
- Redis/Memcached for frequently accessed data
- CDN for static assets

**Message Queues:**
- Offload long-running tasks
- Bull, RabbitMQ, Kafka

**Microservices:**
- Split into smaller services
- Scale independently
- More complex but flexible

---

### Q23: How to implement caching?

**Answer:**

**Types of Caching:**

**1. In-Memory Cache (Node-cache):**
```javascript
const NodeCache = require('node-cache');
const cache = new NodeCache({ stdTTL: 3600 });

app.get('/products/:id', async (req, res) => {
  const key = `product:${req.params.id}`;
  const cached = cache.get(key);
  if (cached) return res.json(cached);
  
  const product = await Product.findById(req.params.id);
  cache.set(key, product);
  res.json(product);
});
```

**2. Redis (Distributed Cache):**
```javascript
const redis = require('redis');
const client = redis.createClient();

app.get('/products', async (req, res) => {
  const cached = await client.get('products:all');
  if (cached) return res.json(JSON.parse(cached));
  
  const products = await Product.find();
  await client.setex('products:all', 3600, JSON.stringify(products));
  res.json(products);
});
```

**3. HTTP Caching (Headers):**
```javascript
app.get('/products/:id', async (req, res) => {
  const product = await Product.findById(req.params.id);
  
  // Cache for 1 hour
  res.set('Cache-Control', 'public, max-age=3600');
  res.set('ETag', product.updatedAt.getTime().toString());
  
  res.json(product);
});
```

**Cache Invalidation:**
```javascript
// Invalidate on update
app.put('/products/:id', async (req, res) => {
  const product = await Product.findByIdAndUpdate(req.params.id, req.body);
  
  // Clear cache
  await client.del(`product:${req.params.id}`);
  await client.del('products:all');
  
  res.json(product);
});
```

**Cache Strategies:**
- **Cache-Aside**: Check cache, fetch from DB if miss, populate cache
- **Write-Through**: Write to cache and DB simultaneously
- **Write-Behind**: Write to cache, async write to DB

---

## 🐛 Error Handling

### Q24: How to implement centralized error handling?

**Answer:**

**1. Custom Error Class:**
```javascript
class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}
```

**2. Async Handler Wrapper:**
```javascript
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
```

**3. Error Middleware:**
```javascript
const errorHandler = (err, req, res, next) => {
  let error = err;
  
  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(e => e.message).join(', ');
    error = new ApiError(400, message);
  }
  
  // Mongoose duplicate key
  if (err.code === 11000) {
    error = new ApiError(400, 'Duplicate field value');
  }
  
  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || 'Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  });
};

app.use(errorHandler); // Must be last
```

**4. Usage:**
```javascript
app.get('/products/:id', asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new ApiError(404, 'Product not found');
  res.json(product);
}));
```

---

## 🧪 Testing

### Q25: How to test Node.js applications?

**Answer:**

**Testing Types:**

**1. Unit Tests** (test individual functions):
```javascript
// product.test.js
const { createProduct } = require('./productService');

describe('Product Service', () => {
  test('should create product', async () => {
    const data = { name: 'Test', price: 99.99 };
    const product = await createProduct(data);
    expect(product.name).toBe('Test');
    expect(product.price).toBe(99.99);
  });
});
```

**2. Integration Tests** (test API endpoints):
```javascript
const request = require('supertest');
const app = require('./app');

describe('POST /api/products', () => {
  test('should create product', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Test', price: 99.99 })
      .expect(201);
    
    expect(res.body.success).toBe(true);
    expect(res.body.data.product).toHaveProperty('id');
  });
});
```

**3. End-to-End Tests** (test complete user flows):
```javascript
test('User can register, login, and create order', async () => {
  // 1. Register
  const registerRes = await request(app)
    .post('/api/auth/register')
    .send(userData);
  
  // 2. Login
  const loginRes = await request(app)
    .post('/api/auth/login')
    .send({ email, password });
  
  const token = loginRes.body.data.accessToken;
  
  // 3. Create order
  const orderRes = await request(app)
    .post('/api/orders')
    .set('Authorization', `Bearer ${token}`)
    .send(orderData);
  
  expect(orderRes.status).toBe(201);
});
```

**Testing Tools:**
- **Jest**: Test framework
- **Supertest**: HTTP assertions
- **Mocha**: Alternative test framework
- **Chai**: Assertion library
- **Sinon**: Mocking/stubbing

---

## 🚀 Deployment

### Q26: How to deploy Node.js application to production?

**Answer:**

**1. Environment Configuration:**
```javascript
// Use environment variables
const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Never commit .env file
// Use .env.example as template
```

**2. Process Manager (PM2):**
```bash
# Install PM2
npm install -g pm2

# Start app
pm2 start src/server.js --name "api"

# Cluster mode (use all CPUs)
pm2 start src/server.js -i max

# Auto-restart on file changes
pm2 start src/server.js --watch

# Logs
pm2 logs

# Monitor
pm2 monit
```

**3. Nginx Reverse Proxy:**
```nginx
server {
  listen 80;
  server_name api.example.com;
  
  location / {
    proxy_pass http://localhost:5000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_cache_bypass $http_upgrade;
  }
}
```

**4. Docker:**
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 5000

CMD ["node", "src/server.js"]
```

**5. CI/CD Pipeline:**
```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
      - run: npm ci
      - run: npm test
      - run: npm run build
      - run: deploy.sh
```

**Deployment Platforms:**
- AWS (EC2, ECS, Lambda)
- Heroku
- DigitalOcean
- Vercel
- Railway

---

## 🏗️ System Design Questions

### Q27: Design a scalable e-commerce backend

**Answer:**

**Architecture Overview:**
```
                 Load Balancer
                      ↓
        ┌─────────────┼─────────────┐
        ↓             ↓             ↓
    Server 1      Server 2      Server 3
        ↓             ↓             ↓
        └─────────────┼─────────────┘
                      ↓
        ┌─────────────┼─────────────┐
        ↓                           ↓
    PostgreSQL                   MongoDB
   (Users, Orders)            (Products, Reviews)
        ↓                           ↓
    Read Replicas               Replica Set
```

**Components:**

**1. Services:**
- Auth Service (user authentication)
- Product Service (catalog management)
- Order Service (order processing)
- Payment Service (payment processing)
- Notification Service (emails, SMS)

**2. Databases:**
- **PostgreSQL**: Users, Orders (ACID required)
- **MongoDB**: Products, Reviews (flexible schema)
- **Redis**: Caching, session storage

**3. Message Queue:**
- RabbitMQ/Kafka for async tasks
- Order confirmation emails
- Inventory updates
- Analytics events

**4. Storage:**
- AWS S3 for product images
- CloudFront CDN for delivery

**5. Monitoring:**
- Application: New Relic, Datadog
- Errors: Sentry
- Logs: ELK Stack (Elasticsearch, Logstash, Kibana)

**Scalability Strategies:**
- Horizontal scaling (multiple servers)
- Database sharding (partition by region/category)
- Caching (Redis for hot products)
- CDN (static assets)
- Async processing (message queues)
- Microservices (independent scaling)

---

### Q28: How to handle high traffic scenarios?

**Answer:**

**1. Load Balancing:**
- Distribute requests across servers
- Health checks
- Sticky sessions if needed

**2. Caching:**
```
Request → Cache (Redis)
    ↓ (miss)
  Database → Cache (store) → Response
```

**3. Rate Limiting:**
```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});

app.use('/api/', limiter);
```

**4. Database Optimization:**
- Read replicas (distribute reads)
- Connection pooling
- Indexing
- Query optimization

**5. Async Processing:**
```javascript
// Offload to queue
app.post('/orders', async (req, res) => {
  // Quick response
  const order = await Order.create(req.body);
  
  // Process async
  await queue.add('process-order', { orderId: order.id });
  
  res.status(201).json({ order });
});

// Worker processes queue
queue.process('process-order', async (job) => {
  await sendConfirmationEmail(job.data.orderId);
  await updateInventory(job.data.orderId);
});
```

**6. CDN:**
- Serve static assets from edge locations
- Reduce server load

**7. Graceful Degradation:**
- Return cached data if DB slow
- Disable non-critical features under load
- Show maintenance page if necessary

---

## 📝 Behavioral Tips

**When answering interview questions:**

1. **Think out loud**: Explain your reasoning
2. **Ask clarifying questions**: Don't make assumptions
3. **Consider trade-offs**: Every decision has pros/cons
4. **Use real examples**: Reference projects you've built
5. **Know your resume**: Be ready to dive deep into any project
6. **Discuss scale**: How would this work with millions of users?
7. **Mention monitoring**: How would you know if something breaks?
8. **Security first**: Always consider security implications

**Common follow-up questions:**
- "How would you scale this?"
- "What if [database/service] goes down?"
- "How would you monitor this?"
- "What security concerns would you have?"
- "How would you test this?"

---

## 🎓 Key Takeaways

**Master These Concepts:**
- [ ] Event loop and async programming
- [ ] Express middleware
- [ ] Database design (SQL vs NoSQL)
- [ ] Authentication (JWT, sessions)
- [ ] RESTful API design
- [ ] Security best practices
- [ ] Error handling
- [ ] Testing strategies
- [ ] Deployment process
- [ ] System design principles

**Practice:**
- Build projects from scratch
- Explain code to others
- Review this codebase thoroughly
- Practice on whiteboard/paper
- Mock interviews with peers

**Good Luck! 🚀**
