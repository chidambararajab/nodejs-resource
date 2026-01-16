# 📚 API DOCUMENTATION

Complete API reference with request/response examples for interview preparation.

**Base URL**: `http://localhost:5000/api`

**Authentication**: Bearer Token in Authorization header

```
Authorization: Bearer <your_access_token>
```

---

## 🔐 Authentication Endpoints

### Register User

**POST** `/auth/register`

Create a new user account.

**Request Body**:
```json
{
  "email": "john.doe@example.com",
  "password": "SecurePass123",
  "firstName": "John",
  "lastName": "Doe"
}
```

**Success Response** (201 Created):
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "john.doe@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "user",
      "isActive": true,
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Error Response** (400 Bad Request):
```json
{
  "success": false,
  "status": "fail",
  "statusCode": 400,
  "message": "Email already registered"
}
```

---

### Login User

**POST** `/auth/login`

Authenticate existing user.

**Request Body**:
```json
{
  "email": "john.doe@example.com",
  "password": "SecurePass123"
}
```

**Success Response** (200 OK):
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "john.doe@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "user",
      "lastLoginAt": "2024-01-15T10:35:00.000Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### Refresh Token

**POST** `/auth/refresh`

Get new access token using refresh token.

**Request Body**:
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Success Response** (200 OK):
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### Logout User

**POST** `/auth/logout`

🔒 **Requires Authentication**

Logout and invalidate refresh token.

**Headers**:
```
Authorization: Bearer <access_token>
```

**Success Response** (200 OK):
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

### Get Current User

**GET** `/auth/me`

🔒 **Requires Authentication**

Get currently authenticated user's profile.

**Success Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "email": "john.doe@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "user",
      "isActive": true,
      "lastLoginAt": "2024-01-15T10:35:00.000Z"
    }
  }
}
```

---

## 📦 Product Endpoints (MongoDB)

### Get All Products

**GET** `/products`

Get paginated list of products with optional filtering.

**Query Parameters**:
- `page` (integer): Page number (default: 1)
- `limit` (integer): Items per page (default: 10, max: 100)
- `category` (string): Filter by category
- `minPrice` (number): Minimum price
- `maxPrice` (number): Maximum price
- `search` (string): Search in name and description
- `sortBy` (string): Sort field (e.g., `price`, `-price`, `createdAt`, `-createdAt`)

**Example Request**:
```
GET /api/products?page=1&limit=10&category=electronics&sortBy=-price
```

**Success Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "products": [
      {
        "id": "507f1f77bcf86cd799439011",
        "name": "Wireless Headphones",
        "slug": "wireless-headphones",
        "description": "Premium noise-cancelling headphones",
        "price": 199.99,
        "compareAtPrice": 249.99,
        "category": "electronics",
        "brand": "AudioTech",
        "sku": "AUDIO-WH-001",
        "stock": 50,
        "images": [
          {
            "url": "https://example.com/images/headphones.jpg",
            "alt": "Wireless Headphones",
            "isPrimary": true
          }
        ],
        "attributes": {
          "color": "Black",
          "connectivity": "Bluetooth 5.0",
          "batteryLife": "30 hours"
        },
        "tags": ["wireless", "bluetooth", "noise-cancelling"],
        "isActive": true,
        "isFeatured": true,
        "rating": {
          "average": 4.5,
          "count": 128
        },
        "views": 1523,
        "soldCount": 87,
        "discountPercentage": 20,
        "inStock": true,
        "createdAt": "2024-01-10T08:00:00.000Z",
        "updatedAt": "2024-01-15T12:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 45,
      "pages": 5
    }
  }
}
```

---

### Get Single Product

**GET** `/products/:id`

Get detailed information about a specific product.

**Success Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "product": {
      "id": "507f1f77bcf86cd799439011",
      "name": "Wireless Headphones",
      "description": "Premium noise-cancelling headphones...",
      "price": 199.99,
      "stock": 50,
      "rating": {
        "average": 4.5,
        "count": 128
      }
    }
  }
}
```

---

### Create Product

**POST** `/products`

🔒 **Requires Authentication** | 👑 **Admin Only**

Create a new product.

**Request Body**:
```json
{
  "name": "Smart Watch Pro",
  "description": "Advanced fitness tracking smartwatch with heart rate monitor",
  "price": 299.99,
  "compareAtPrice": 349.99,
  "category": "electronics",
  "brand": "TechWear",
  "sku": "TECH-SW-PRO-001",
  "stock": 100,
  "images": [
    {
      "url": "https://example.com/images/smartwatch.jpg",
      "alt": "Smart Watch Pro",
      "isPrimary": true
    }
  ],
  "attributes": {
    "display": "AMOLED",
    "waterResistance": "5ATM",
    "batteryLife": "7 days"
  },
  "tags": ["smartwatch", "fitness", "wearable"],
  "isFeatured": false
}
```

**Success Response** (201 Created):
```json
{
  "success": true,
  "message": "Product created successfully",
  "data": {
    "product": {
      "id": "507f1f77bcf86cd799439012",
      "name": "Smart Watch Pro",
      "slug": "smart-watch-pro",
      "price": 299.99,
      "sku": "TECH-SW-PRO-001",
      "createdAt": "2024-01-15T14:30:00.000Z"
    }
  }
}
```

---

### Update Product

**PUT** `/products/:id`

🔒 **Requires Authentication** | 👑 **Admin Only**

Update existing product (partial update supported).

**Request Body** (only include fields to update):
```json
{
  "price": 279.99,
  "stock": 150,
  "isFeatured": true
}
```

**Success Response** (200 OK):
```json
{
  "success": true,
  "message": "Product updated successfully",
  "data": {
    "product": {
      "id": "507f1f77bcf86cd799439012",
      "name": "Smart Watch Pro",
      "price": 279.99,
      "stock": 150,
      "isFeatured": true,
      "updatedAt": "2024-01-15T15:00:00.000Z"
    }
  }
}
```

---

### Delete Product

**DELETE** `/products/:id`

🔒 **Requires Authentication** | 👑 **Admin Only**

Soft delete product (sets isActive to false).

**Success Response** (200 OK):
```json
{
  "success": true,
  "message": "Product deleted successfully"
}
```

---

## 🛒 Order Endpoints (PostgreSQL + MongoDB)

### Create Order

**POST** `/orders`

🔒 **Requires Authentication**

Create a new order.

**Request Body**:
```json
{
  "items": [
    {
      "productId": "507f1f77bcf86cd799439011",
      "quantity": 2
    },
    {
      "productId": "507f1f77bcf86cd799439012",
      "quantity": 1
    }
  ],
  "shippingAddress": {
    "street": "123 Main St",
    "city": "San Francisco",
    "state": "CA",
    "zipCode": "94105",
    "country": "US"
  },
  "paymentMethod": "credit_card",
  "notes": "Please deliver after 5 PM"
}
```

**Success Response** (201 Created):
```json
{
  "success": true,
  "message": "Order created successfully",
  "data": {
    "order": {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "orderNumber": "ORD-1705324800000-A7X9K2",
      "userId": "550e8400-e29b-41d4-a716-446655440000",
      "status": "pending",
      "paymentStatus": "pending",
      "totalAmount": "699.97",
      "currency": "USD",
      "shippingAddress": {
        "street": "123 Main St",
        "city": "San Francisco",
        "state": "CA",
        "zipCode": "94105",
        "country": "US"
      },
      "paymentMethod": "credit_card",
      "notes": "Please deliver after 5 PM",
      "items": [
        {
          "id": "770e8400-e29b-41d4-a716-446655440001",
          "orderId": "660e8400-e29b-41d4-a716-446655440001",
          "productId": "507f1f77bcf86cd799439011",
          "productName": "Wireless Headphones",
          "productPrice": "199.99",
          "quantity": 2,
          "subtotal": "399.98"
        },
        {
          "id": "770e8400-e29b-41d4-a716-446655440002",
          "orderId": "660e8400-e29b-41d4-a716-446655440001",
          "productId": "507f1f77bcf86cd799439012",
          "productName": "Smart Watch Pro",
          "productPrice": "299.99",
          "quantity": 1,
          "subtotal": "299.99"
        }
      ],
      "createdAt": "2024-01-15T16:00:00.000Z",
      "updatedAt": "2024-01-15T16:00:00.000Z"
    }
  }
}
```

---

### Get User Orders

**GET** `/orders`

🔒 **Requires Authentication**

Get authenticated user's orders.

**Query Parameters**:
- `page` (integer): Page number
- `limit` (integer): Items per page
- `status` (string): Filter by status
- `sortBy` (string): Sort field

**Success Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "orders": [
      {
        "id": "660e8400-e29b-41d4-a716-446655440001",
        "orderNumber": "ORD-1705324800000-A7X9K2",
        "status": "delivered",
        "paymentStatus": "paid",
        "totalAmount": "699.97",
        "items": [
          {
            "productName": "Wireless Headphones",
            "quantity": 2,
            "subtotal": "399.98"
          }
        ],
        "createdAt": "2024-01-15T16:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 5,
      "pages": 1
    }
  }
}
```

---

### Get Single Order

**GET** `/orders/:id`

🔒 **Requires Authentication**

Get detailed order information.

**Success Response** (200 OK):
```json
{
  "success": true,
  "data": {
    "order": {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "orderNumber": "ORD-1705324800000-A7X9K2",
      "status": "delivered",
      "paymentStatus": "paid",
      "totalAmount": "699.97",
      "shippingAddress": { /* ... */ },
      "items": [ /* ... */ ],
      "paidAt": "2024-01-15T16:05:00.000Z",
      "shippedAt": "2024-01-16T10:00:00.000Z",
      "deliveredAt": "2024-01-18T14:30:00.000Z"
    }
  }
}
```

---

### Update Order Status

**PATCH** `/orders/:id/status`

🔒 **Requires Authentication** | 👑 **Admin Only**

Update order fulfillment and payment status.

**Request Body**:
```json
{
  "status": "shipped",
  "paymentStatus": "paid"
}
```

**Success Response** (200 OK):
```json
{
  "success": true,
  "message": "Order status updated successfully",
  "data": {
    "order": {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "status": "shipped",
      "paymentStatus": "paid",
      "shippedAt": "2024-01-16T10:00:00.000Z"
    }
  }
}
```

---

### Cancel Order

**POST** `/orders/:id/cancel`

🔒 **Requires Authentication**

Cancel pending or processing order.

**Success Response** (200 OK):
```json
{
  "success": true,
  "message": "Order cancelled successfully",
  "data": {
    "order": {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "status": "cancelled",
      "updatedAt": "2024-01-15T17:00:00.000Z"
    }
  }
}
```

---

## ❌ Error Responses

All error responses follow this format:

**Validation Error** (400 Bad Request):
```json
{
  "success": false,
  "status": "fail",
  "statusCode": 400,
  "message": "\"email\" must be a valid email address, \"password\" is required"
}
```

**Authentication Error** (401 Unauthorized):
```json
{
  "success": false,
  "status": "fail",
  "statusCode": 401,
  "message": "Invalid token"
}
```

**Authorization Error** (403 Forbidden):
```json
{
  "success": false,
  "status": "fail",
  "statusCode": 403,
  "message": "Role 'user' is not authorized to access this resource"
}
```

**Not Found Error** (404 Not Found):
```json
{
  "success": false,
  "status": "fail",
  "statusCode": 404,
  "message": "Product not found"
}
```

**Server Error** (500 Internal Server Error):
```json
{
  "success": false,
  "status": "error",
  "statusCode": 500,
  "message": "Internal Server Error"
}
```

---

## 🧪 Testing with cURL

### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!",
    "firstName": "Test",
    "lastName": "User"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!"
  }'
```

### Get Products (with auth)
```bash
curl -X GET "http://localhost:5000/api/products?page=1&limit=5" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Create Product (Admin)
```bash
curl -X POST http://localhost:5000/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "name": "Test Product",
    "description": "A test product",
    "price": 99.99,
    "category": "electronics",
    "sku": "TEST-001",
    "stock": 10,
    "images": [{"url": "https://example.com/image.jpg", "isPrimary": true}]
  }'
```

---

## 📊 HTTP Status Codes Reference

| Code | Meaning | When Used |
|------|---------|-----------|
| 200 | OK | Successful GET, PUT, PATCH, DELETE |
| 201 | Created | Successful POST (resource created) |
| 204 | No Content | Successful DELETE (no response body) |
| 400 | Bad Request | Invalid input/validation error |
| 401 | Unauthorized | Not authenticated |
| 403 | Forbidden | Authenticated but not authorized |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate resource (email, SKU) |
| 422 | Unprocessable Entity | Valid syntax but semantic error |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Something broke on server |
| 503 | Service Unavailable | Server temporarily down |

---

## 🔑 Interview Tips

**Common API Design Questions:**

1. **Why use RESTful principles?**
   - Standard conventions, predictable URLs
   - Stateless, scalable
   - Cacheable responses
   - Use HTTP methods appropriately

2. **PUT vs PATCH vs POST?**
   - POST: Create new resource
   - PUT: Replace entire resource
   - PATCH: Partial update
   - All are idempotent except POST

3. **How to version APIs?**
   - URL: `/api/v1/products`
   - Header: `Accept: application/vnd.api.v1+json`
   - Query param: `/api/products?version=1`
   - URL versioning most common

4. **How to handle pagination?**
   - Offset-based: `?page=1&limit=10`
   - Cursor-based: `?cursor=abc123&limit=10`
   - Response includes total, pages, current page

5. **How to implement API rate limiting?**
   - Per IP address or user
   - Sliding window or fixed window
   - Return 429 with Retry-After header
   - Use Redis for distributed rate limiting
