# 🚀 QUICK SETUP GUIDE

Get your MERN + PERN backend running in minutes.

---

## ✅ Prerequisites

Make sure you have these installed:

- **Node.js** (v14 or higher)
- **PostgreSQL** (v12 or higher)
- **MongoDB** (v4.4 or higher)
- **npm** or **yarn**

---

## 📦 Step 1: Install Dependencies

```bash
cd nodejs-resource
npm install
```

This installs all required packages from `package.json`.

---

## 🗄️ Step 2: Setup Databases

### PostgreSQL

**Mac (using Homebrew):**
```bash
# Install PostgreSQL
brew install postgresql@14

# Start PostgreSQL service
brew services start postgresql@14

# Create database
createdb ecommerce_db
```

**Ubuntu:**
```bash
# Install PostgreSQL
sudo apt update
sudo apt install postgresql postgresql-contrib

# Start service
sudo systemctl start postgresql

# Create database
sudo -u postgres createdb ecommerce_db

# Create user (optional)
sudo -u postgres psql
CREATE USER your_username WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE ecommerce_db TO your_username;
```

**Windows:**
- Download from [postgresql.org](https://www.postgresql.org/download/windows/)
- Run installer
- Use pgAdmin to create database `ecommerce_db`

### MongoDB

**Mac (using Homebrew):**
```bash
# Install MongoDB
brew tap mongodb/brew
brew install mongodb-community

# Start MongoDB service
brew services start mongodb-community
```

**Ubuntu:**
```bash
# Install MongoDB
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt update
sudo apt install -y mongodb-org

# Start service
sudo systemctl start mongod
```

**Windows:**
- Download from [mongodb.com](https://www.mongodb.com/try/download/community)
- Run installer
- MongoDB runs as Windows service

**Verify MongoDB is running:**
```bash
mongosh
# Should connect successfully
```

---

## ⚙️ Step 3: Configure Environment Variables

Create `.env` file in project root:

```bash
cp .env.example .env
```

Edit `.env` with your settings:

```env
# Server
NODE_ENV=development
PORT=5000

# PostgreSQL
PG_HOST=localhost
PG_PORT=5432
PG_DATABASE=ecommerce_db
PG_USER=postgres
PG_PASSWORD=your_postgres_password

# MongoDB
MONGODB_URI=mongodb://localhost:27017/ecommerce_db

# JWT Secrets (generate strong random strings)
JWT_SECRET=your_super_secret_jwt_key_min_32_characters_long
JWT_EXPIRE=7d
JWT_REFRESH_SECRET=your_super_secret_refresh_token_key_min_32_characters
JWT_REFRESH_EXPIRE=30d

# Security
BCRYPT_ROUNDS=10

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# CORS
CORS_ORIGIN=http://localhost:3000
```

**Generate secure secrets:**
```bash
# Option 1: Using Node.js
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Option 2: Using OpenSSL
openssl rand -hex 64
```

---

## 🚀 Step 4: Start the Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

You should see:
```
✅ PostgreSQL connection established successfully
✅ PostgreSQL models synchronized
✅ MongoDB connection established successfully
🚀 Server running in development mode on port 5000
📍 http://localhost:5000
💚 Health check: http://localhost:5000/health
```

---

## 🧪 Step 5: Test the API

### Option 1: Using cURL

**Check health:**
```bash
curl http://localhost:5000/health
```

**Register a user:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "Admin123!",
    "firstName": "Admin",
    "lastName": "User"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "Admin123!"
  }'
```

Save the `accessToken` from response!

**Create a product (Admin):**
```bash
curl -X POST http://localhost:5000/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "name": "Wireless Headphones",
    "description": "Premium noise-cancelling headphones",
    "price": 199.99,
    "category": "electronics",
    "brand": "AudioTech",
    "sku": "AUDIO-WH-001",
    "stock": 50,
    "images": [
      {
        "url": "https://example.com/headphones.jpg",
        "alt": "Wireless Headphones",
        "isPrimary": true
      }
    ]
  }'
```

### Option 2: Using Postman/Insomnia

1. **Import Collection**: Create new collection in Postman
2. **Base URL**: `http://localhost:5000/api`
3. **Auth**: Use Bearer Token type
4. **Test all endpoints** from API_DOCUMENTATION.md

---

## 🗂️ Step 6: Create Admin User

First user is regular user. To make admin, update directly in database:

**PostgreSQL:**
```bash
psql ecommerce_db

UPDATE users SET role = 'admin' WHERE email = 'admin@example.com';

# Or use pgAdmin GUI
```

**Or modify registration code temporarily:**
```javascript
// In src/models/postgres/User.js
role: {
  type: DataTypes.ENUM('user', 'admin'),
  defaultValue: 'admin', // Change temporarily
}
```

---

## 📁 Project Structure Overview

```
nodejs-resource/
├── src/
│   ├── config/          # Database & app configuration
│   ├── models/          # Sequelize & Mongoose models
│   │   ├── postgres/    # PostgreSQL models
│   │   └── mongodb/     # MongoDB models
│   ├── middleware/      # Express middleware
│   ├── controllers/     # Route controllers
│   ├── services/        # Business logic
│   ├── routes/          # API routes
│   ├── validators/      # Joi validation schemas
│   ├── utils/           # Helper functions
│   ├── app.js          # Express app setup
│   └── server.js       # Server entry point
├── logs/               # Application logs (auto-created)
├── .env                # Environment variables (create this)
├── package.json        # Dependencies
└── README.md          # Project overview
```

---

## 🔍 Troubleshooting

### PostgreSQL Connection Failed

**Issue:** `ECONNREFUSED` or `password authentication failed`

**Solutions:**
1. Ensure PostgreSQL is running:
   ```bash
   # Mac
   brew services list
   
   # Ubuntu
   sudo systemctl status postgresql
   ```

2. Check credentials in `.env`
3. Reset password:
   ```bash
   psql postgres
   ALTER USER postgres PASSWORD 'newpassword';
   ```

4. Allow local connections:
   - Edit `pg_hba.conf`
   - Change `peer` to `md5` for local connections
   - Restart PostgreSQL

### MongoDB Connection Failed

**Issue:** `connect ECONNREFUSED`

**Solutions:**
1. Ensure MongoDB is running:
   ```bash
   # Mac
   brew services list
   
   # Ubuntu
   sudo systemctl status mongod
   ```

2. Check URI in `.env`: `mongodb://localhost:27017/ecommerce_db`

3. Start MongoDB manually:
   ```bash
   # Mac
   brew services start mongodb-community
   
   # Ubuntu
   sudo systemctl start mongod
   ```

### Port Already in Use

**Issue:** `EADDRINUSE: address already in use`

**Solutions:**
1. Change port in `.env`:
   ```env
   PORT=5001
   ```

2. Or kill process using port:
   ```bash
   # Find process
   lsof -i :5000
   
   # Kill process
   kill -9 PID
   ```

### Module Not Found

**Issue:** `Cannot find module 'express'`

**Solution:**
```bash
# Delete and reinstall
rm -rf node_modules package-lock.json
npm install
```

### JWT Token Errors

**Issue:** `Invalid token` or `Token expired`

**Solutions:**
1. Ensure `JWT_SECRET` in `.env` is at least 32 characters
2. Token expired - login again to get new token
3. Check `Authorization` header format: `Bearer <token>`

---

## 📚 Next Steps

1. **Read Documentation:**
   - `ARCHITECTURE.md` - System architecture explanation
   - `API_DOCUMENTATION.md` - Complete API reference
   - `INTERVIEW_GUIDE.md` - Interview preparation

2. **Test All Endpoints:**
   - Register users
   - Create products
   - Place orders
   - Test error cases

3. **Understand the Code:**
   - Read through models
   - Study middleware
   - Review services and controllers
   - Examine validation schemas

4. **Practice Interview Questions:**
   - Explain architecture choices
   - Discuss database design
   - Talk through authentication flow
   - Demonstrate security practices

---

## 🎯 For Your Interview Tomorrow

### What to Study Tonight:

1. **Architecture Overview** (30 min)
   - Read `ARCHITECTURE.md`
   - Understand why both databases
   - Be able to draw the architecture

2. **Run the Application** (30 min)
   - Get it running
   - Test all endpoints
   - Understand request flow

3. **Key Concepts** (1 hour)
   - JWT authentication
   - Middleware pattern
   - Database relationships
   - Error handling
   - API design principles

4. **Interview Q&A** (1 hour)
   - Read `INTERVIEW_GUIDE.md`
   - Practice explaining out loud
   - Prepare examples from this project

### Be Ready to Explain:

✅ Why you chose this architecture
✅ How JWT authentication works
✅ Database schema design decisions
✅ Security measures implemented
✅ How to scale the application
✅ Error handling strategy
✅ Testing approach
✅ Deployment process

### Practice These:

- Explain the code structure
- Walk through a request lifecycle
- Discuss trade-offs in your decisions
- Talk about production considerations

---

## 💡 Tips

- **Don't memorize code** - Understand concepts
- **Use this project as reference** - "In my recent project..."
- **Show enthusiasm** - Talk about what you learned
- **Ask questions** - Shows critical thinking
- **Admit what you don't know** - Better than faking

---

## 🆘 Need Help?

**Common Issues:**
- Database won't connect → Check services are running
- Port in use → Change port or kill process
- Module errors → Reinstall dependencies
- Auth errors → Check JWT secrets and token format

**Documentation:**
- Express.js: https://expressjs.com/
- Sequelize: https://sequelize.org/
- Mongoose: https://mongoosejs.com/
- JWT: https://jwt.io/

---

## ✨ You've Got This!

Remember:
- You've built a production-grade backend
- You understand both SQL and NoSQL
- You know security best practices
- You can explain your decisions

**Good luck with your interview! 🚀**
