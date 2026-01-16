# 🚀 Production-Grade MERN + PERN Backend

A comprehensive backend application demonstrating **MongoDB** and **PostgreSQL** integration with industry best practices.

## 📋 Features

- ✅ **Hybrid Database Architecture** (MongoDB + PostgreSQL)
- ✅ **JWT Authentication** with refresh tokens
- ✅ **Role-Based Authorization** (Admin, User)
- ✅ **Input Validation** with Joi
- ✅ **Centralized Error Handling**
- ✅ **Security Best Practices** (Helmet, CORS, Rate Limiting)
- ✅ **Clean Architecture** (MVC + Service Layer)
- ✅ **RESTful API Design**
- ✅ **Production-Ready Code**

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Databases**:
  - MongoDB (Mongoose ORM)
  - PostgreSQL (Sequelize ORM)
- **Authentication**: JWT + bcrypt
- **Validation**: Joi
- **Security**: Helmet, CORS, express-rate-limit
- **Logging**: Morgan + Winston

## 📁 Project Structure

```
src/
├── config/          # Database & app configuration
├── models/          # Database models (Mongoose & Sequelize)
├── middleware/      # Express middleware
├── controllers/     # Route controllers
├── services/        # Business logic
├── routes/          # API routes
├── validators/      # Request validation schemas
├── utils/           # Helper functions
├── app.js           # Express app setup
└── server.js        # Entry point
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Environment Variables

```bash
cp .env.example .env
# Edit .env with your database credentials
```

### 3. Setup Databases

**PostgreSQL:**

```bash
# Install PostgreSQL
# Create database
createdb ecommerce_db
```

**MongoDB:**

```bash
# Install MongoDB
# Start MongoDB service
mongod
```

### 4. Run the Application

**Development:**

```bash
npm run dev
```

**Production:**

```bash
npm start
```

## 📚 API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh access token

### Users (PostgreSQL)

- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `GET /api/users` - Get all users (Admin only)

### Products (MongoDB)

- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create product (Admin only)
- `PUT /api/products/:id` - Update product (Admin only)
- `DELETE /api/products/:id` - Delete product (Admin only)

### Orders (Both Databases)

- `POST /api/orders` - Create order
- `GET /api/orders` - Get user orders
- `GET /api/orders/:id` - Get single order

## 🔐 Authentication Flow

1. User registers/logs in → Receives JWT access token
2. Client includes token in Authorization header: `Bearer <token>`
3. Middleware verifies token on protected routes
4. Authorization middleware checks user roles

## 💾 Database Usage Strategy

### PostgreSQL (Structured Data)

- **Users**: Authentication, user profiles
- **Orders**: Transactional data with ACID compliance
- **Order Items**: Relational data with foreign keys

### MongoDB (Flexible Data)

- **Products**: Varying attributes per category
- **Reviews**: Nested documents, flexible structure

## 🛡️ Security Features

- Password hashing with bcrypt (10 rounds)
- JWT token authentication
- Rate limiting (100 requests per 15 minutes)
- CORS configuration
- Helmet security headers
- Input validation and sanitization
- SQL/NoSQL injection prevention

## 📈 Performance Optimizations

- Database connection pooling
- Indexed database fields
- Pagination for large datasets
- Compression middleware
- Async/await for non-blocking operations

## 📝 Interview Preparation

See `ARCHITECTURE.md` for:

- Architecture explanations
- Common interview questions
- Database selection rationale
- Scalability considerations
- Best practices explained

## 🤝 Contributing

This is an educational project for interview preparation.

## 📄 License

ISC
