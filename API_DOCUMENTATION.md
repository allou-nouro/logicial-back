# Supermarket Backend

## API Documentation

**Version:** 1.0.0

**Generation Date:** June 23, 2026

---

# Table of Contents

1. [Project Overview](#project-overview)
2. [Installation](#installation)
3. [Authentication](#authentication)
4. [Database](#database)
5. [API Endpoints](#api-endpoints)
   - [Products](#products)
   - [Categories](#categories)
   - [Customers](#customers)
   - [Invoices](#invoices)
   - [Debts](#debts)
   - [Users](#users)
   - [Dashboard](#dashboard)
   - [Settings](#settings)
   - [Health Check](#health-check)
6. [Models](#models)
7. [Error Handling](#error-handling)
8. [Security](#security)
9. [Project Flow](#project-flow)
10. [API Flow Diagrams](#api-flow-diagrams)
11. [Conclusion](#conclusion)

---

# Project Overview

## Purpose

The Supermarket Backend is a RESTful API designed to manage supermarket operations including inventory management, sales transactions, customer debt tracking, employee management, and sales reporting. It serves as the backend for a desktop POS (Point of Sale) application built with Electron.

## Technologies Used

| Technology        | Purpose                           |
|-------------------|-----------------------------------|
| Node.js v22       | JavaScript runtime                |
| Express 4.18      | Web framework & routing           |
| better-sqlite3 11 | SQLite3 database engine           |
| CORS 2.8          | Cross-Origin Resource Sharing     |

## Architecture Overview

The application follows a **Layered Architecture** with clear separation of concerns:

```
Routes → Controllers → Services → Repositories → Database
```

- **Routes** — Define URL endpoints and HTTP methods, delegating to controllers.
- **Controllers** — Handle HTTP request/response, parse input, validate required fields.
- **Services** — Implement business logic, orchestrate multiple repositories.
- **Repositories** — Abstract database access, execute SQL queries.
- **Database** — SQLite3 file-based database with migration support.

Dependency Injection is used throughout: dependencies are instantiated in `app.js` and passed down the chain.

## Folder Structure

```
backend/
├── app.js                          # Application factory (DI container)
├── server.js                       # Entry point, starts HTTP server
├── package.json                    # Dependencies and metadata
├── controllers/                    # Request/response handlers
│   ├── ProductController.js
│   ├── CategoryController.js
│   ├── CustomerController.js
│   ├── InvoiceController.js
│   ├── DebtController.js
│   ├── UserController.js
│   ├── DashboardController.js
│   └── SettingsController.js
├── services/                       # Business logic layer
│   ├── ProductService.js
│   ├── CategoryService.js
│   ├── CustomerService.js
│   ├── InvoiceService.js
│   ├── DebtService.js
│   ├── UserService.js
│   ├── DashboardService.js
│   └── SettingsService.js
├── repositories/                   # Data access layer
│   ├── BaseRepository.js           # Generic CRUD repository
│   ├── ProductRepository.js
│   ├── CategoryRepository.js
│   ├── CustomerRepository.js
│   ├── InvoiceRepository.js
│   ├── DebtInvoiceRepository.js
│   ├── UserRepository.js
│   └── SettingsRepository.js
├── routes/                         # Express route definitions
│   ├── productRoutes.js
│   ├── categoryRoutes.js
│   ├── customerRoutes.js
│   ├── invoiceRoutes.js
│   ├── debtRoutes.js
│   ├── userRoutes.js
│   ├── dashboardRoutes.js
│   └── settingsRoutes.js
├── database/                       # Database management
│   ├── database.js                 # DatabaseManager class
│   ├── migrations/
│   │   └── 001_initial.js          # Schema migration
│   └── seeds/
│       └── 001_seed.js             # Initial data seeding
```

---

# Installation

## Prerequisites

- Node.js >= 18
- npm (included with Node.js)

## Installation Steps

```bash
# Clone the repository
git clone <repository-url>
cd backend

# Install dependencies
npm install
```

## Environment Variables

The application uses the following environment variables (all optional):

| Variable         | Default                          | Description                           |
|------------------|----------------------------------|---------------------------------------|
| `PORT`           | `3001`                           | HTTP server port                      |
| `USER_DATA_PATH` | `~/.supermarket-data`            | Directory for SQLite database file    |

## Running in Development

```bash
npm start
# or
node server.js
```

The server starts on `http://localhost:3001` (or the port specified in `PORT`).

## Running in Production

```bash
NODE_ENV=production PORT=8080 node server.js
```

The database file is stored at `$USER_DATA_PATH/supermarket.db` (default: `~/.supermarket-data/supermarket.db`). On first run, migrations and seed data are automatically applied.

---

# Authentication

## Authentication Method

The API uses **plain-text password authentication** (no JWT, no sessions). Each request is authenticated by sending `username` and `password` in the request body to the login endpoint. The server validates credentials against the `users` table.

> **Security Note:** In this version, passwords are stored and compared in plain text. The application is designed for local/offline use within a trusted network.

## Required Headers

| Header           | Value                | Required for         |
|------------------|----------------------|----------------------|
| `Content-Type`   | `application/json`   | All POST/PUT requests|

## Token Expiration

There are **no tokens** issued. Authentication is stateless per-request. The frontend is expected to store the authenticated user object and include credentials with each request.

## Protected Routes

All routes under `/api/*` are considered protected. The application does not implement middleware-level authorization — access control is delegated to the frontend. The user's `role` field (`manager` or `employee`) is returned on login for frontend UI decisions.

## Authorization Flow

```
1. Frontend sends POST /api/users/login with { username, password }
2. Server validates credentials against the users table
3. On success, returns the full user object including role
4. Frontend stores the user object and uses role for UI permissions
5. For subsequent API calls, the frontend sends credentials as needed
```

---

# Database

## Database Type

**SQLite3** via `better-sqlite3` — a file-based, zero-configuration relational database.

## Main Tables

| Table            | Description                                  |
|------------------|----------------------------------------------|
| `users`          | System users (employees, managers)           |
| `categories`     | Product categories                           |
| `products`       | Inventory products with pricing and stock    |
| `customers`      | Customers with debt tracking                 |
| `invoices`       | Sales invoices                               |
| `invoice_items`  | Line items belonging to invoices             |
| `debt_invoices`  | Debt/credit invoices for customer financing  |
| `settings`       | Key-value store for application settings     |
| `_migrations`    | Migration tracking table (internal)          |

## Entity Relationships

```
users (id) ──< invoices (employee)           [employee name, not FK]
users (id) ──< debt_invoices (employee)       [employee name, not FK]

categories (name) ──< products (category)     [category name, not FK]

products (id) ──< invoice_items (productId)   [foreign key, nullable]

invoices (id) ──< invoice_items (invoiceId)   [foreign key, CASCADE delete]

customers (id) ──< debt_invoices (customerId) [foreign key, nullable]
```

---

# API Endpoints

---

## Products

Base URL: `/api/products`

### GET /api/products

Retrieve all products or search by name/barcode.

**Authentication:** Not enforced at API level

**Query Parameters:**

| Parameter | Type   | Required | Description                              |
|-----------|--------|----------|------------------------------------------|
| `search`  | String | No       | Search term for product name or barcode  |

**Success Response:** `200 OK`

```json
[
  {
    "id": 1,
    "name": "حليب كامل الدسم",
    "barcode": "6250123456789",
    "category": "الألبان",
    "sellPrice": 250,
    "buyPrice": 180,
    "stock": 150,
    "status": "active",
    "image": "",
    "created_at": "2026-06-23 12:00:00",
    "updated_at": "2026-06-23 12:00:00"
  }
]
```

**Example Request:**

```
GET /api/products?search=حليب
```

**Error Response:** N/A

---

### GET /api/products/:id

Retrieve a single product by ID.

**Authentication:** Not enforced at API level

**URL Parameters:**

| Parameter | Type   | Required | Description   |
|-----------|--------|----------|---------------|
| `id`      | Number | Yes      | Product ID    |

**Success Response:** `200 OK`

```json
{
  "id": 1,
  "name": "حليب كامل الدسم",
  "barcode": "6250123456789",
  "category": "الألبان",
  "sellPrice": 250,
  "buyPrice": 180,
  "stock": 150,
  "status": "active",
  "image": "",
  "created_at": "2026-06-23 12:00:00",
  "updated_at": "2026-06-23 12:00:00"
}
```

**Error Response:** `404 Not Found`

```json
{
  "error": "المنتج غير موجود"
}
```

**Example Request:**

```
GET /api/products/1
```

---

### POST /api/products

Create a new product.

**Authentication:** Not enforced at API level

**Request Body:**

| Field      | Type   | Required | Default    | Description          |
|------------|--------|----------|------------|----------------------|
| `name`     | String | Yes      | —          | Product name         |
| `barcode`  | String | Yes      | —          | Unique barcode       |
| `category` | String | Yes      | —          | Category name        |
| `sellPrice`| Number | Yes      | —          | Selling price        |
| `buyPrice` | Number | No       | `0`        | Purchase price       |
| `stock`    | Number | No       | `0`        | Current stock        |
| `status`   | String | No       | `"active"` | Product status       |
| `image`    | String | No       | `""`       | Image URL or path    |

**Validation Rules:**

- `name`, `barcode`, `category`, `sellPrice` are required
- If the category does not exist, it is automatically created

**Success Response:** `201 Created`

```json
{
  "id": 21,
  "name": "زيت زيتون 2ل",
  "barcode": "6250123456987",
  "category": "الزيوت",
  "sellPrice": 2400,
  "buyPrice": 1900,
  "stock": 50,
  "status": "active",
  "image": ""
}
```

**Error Response:** `400 Bad Request`

```json
{
  "error": "بيانات المنتج غير مكتملة"
}
```

**Example Request:**

```json
{
  "name": "زيت زيتون 2ل",
  "barcode": "6250123456987",
  "category": "الزيوت",
  "sellPrice": 2400,
  "buyPrice": 1900,
  "stock": 50
}
```

---

### PUT /api/products/:id

Update an existing product.

**Authentication:** Not enforced at API level

**URL Parameters:**

| Parameter | Type   | Required | Description   |
|-----------|--------|----------|---------------|
| `id`      | Number | Yes      | Product ID    |

**Request Body:** (partial update supported)

| Field      | Type   | Required | Description          |
|------------|--------|----------|----------------------|
| `name`     | String | No       | Product name         |
| `barcode`  | String | No       | Unique barcode       |
| `category` | String | No       | Category name        |
| `sellPrice`| Number | No       | Selling price        |
| `buyPrice` | Number | No       | Purchase price       |
| `stock`    | Number | No       | Current stock        |
| `status`   | String | No       | Product status       |
| `image`    | String | No       | Image URL or path    |

**Notes:** If a new category name is provided that doesn't exist, it is auto-created. The `updated_at` timestamp is automatically set to the current time.

**Success Response:** `200 OK`

```json
{
  "id": 1,
  "name": "حليب كامل الدسم",
  "barcode": "6250123456789",
  "category": "الألبان",
  "sellPrice": 260,
  "buyPrice": 185,
  "stock": 140,
  "status": "active",
  "image": "",
  "created_at": "2026-06-23 12:00:00",
  "updated_at": "2026-06-23 12:00:05"
}
```

**Error Response:** `404 Not Found`

```json
{
  "error": "المنتج غير موجود"
}
```

---

### DELETE /api/products/:id

Delete a product.

**Authentication:** Not enforced at API level

**URL Parameters:**

| Parameter | Type   | Required | Description   |
|-----------|--------|----------|---------------|
| `id`      | Number | Yes      | Product ID    |

**Success Response:** `200 OK`

```json
{
  "message": "تم حذف المنتج"
}
```

**Error Response:** N/A (always returns 200)

---

## Categories

Base URL: `/api/categories`

### GET /api/categories

Retrieve all categories with product counts.

**Authentication:** Not enforced at API level

**Success Response:** `200 OK`

```json
[
  {
    "id": 1,
    "name": "المواد الغذائية",
    "created_at": "2026-06-23 12:00:00",
    "productCount": 7
  },
  {
    "id": 2,
    "name": "المشروبات",
    "created_at": "2026-06-23 12:00:00",
    "productCount": 4
  }
]
```

**Notes:** The `productCount` field is dynamically computed by counting products belonging to each category.

---

## Customers

Base URL: `/api/customers`

### GET /api/customers

Retrieve all customers or search by name/phone.

**Authentication:** Not enforced at API level

**Query Parameters:**

| Parameter | Type   | Required | Description                             |
|-----------|--------|----------|-----------------------------------------|
| `search`  | String | No       | Search term for customer name or phone  |

**Success Response:** `200 OK`

```json
[
  {
    "id": 1,
    "name": "محمد علي",
    "phone": "0555 12 34 56",
    "totalDebt": 4500,
    "invoicesCount": 5,
    "lastActivity": "2026-06-20",
    "created_at": "2026-06-23 12:00:00"
  }
]
```

---

### GET /api/customers/:id

Retrieve a single customer by ID.

**Authentication:** Not enforced at API level

**URL Parameters:**

| Parameter | Type   | Required | Description    |
|-----------|--------|----------|----------------|
| `id`      | Number | Yes      | Customer ID    |

**Success Response:** `200 OK`

```json
{
  "id": 1,
  "name": "محمد علي",
  "phone": "0555 12 34 56",
  "totalDebt": 4500,
  "invoicesCount": 5,
  "lastActivity": "2026-06-20",
  "created_at": "2026-06-23 12:00:00"
}
```

**Error Response:** `404 Not Found`

```json
{
  "error": "العميل غير موجود"
}
```

---

### GET /api/customers/:id/invoices

Retrieve all debt invoices for a specific customer.

**Authentication:** Not enforced at API level

**URL Parameters:**

| Parameter | Type   | Required | Description    |
|-----------|--------|----------|----------------|
| `id`      | Number | Yes      | Customer ID    |

**Success Response:** `200 OK`

```json
[
  {
    "id": 1,
    "invoiceNumber": "DEBT-001",
    "date": "2026-06-20",
    "time": "14:30:00",
    "employee": "أحمد المدير",
    "customer": "محمد علي",
    "customerId": 1,
    "total": 4500,
    "paid": 0,
    "remaining": 4500,
    "status": "unpaid",
    "created_at": "2026-06-20 14:30:00"
  }
]
```

---

### POST /api/customers

Create a new customer.

**Authentication:** Not enforced at API level

**Request Body:**

| Field   | Type   | Required | Default | Description    |
|---------|--------|----------|---------|----------------|
| `name`  | String | Yes      | —       | Customer name  |
| `phone` | String | No       | `""`    | Phone number   |

**Validation Rules:**

- `name` is required

**Success Response:** `201 Created`

```json
{
  "id": 6,
  "name": "سارة أحمد",
  "phone": "0555 67 89 01",
  "totalDebt": 0,
  "invoicesCount": 0,
  "lastActivity": "2026-06-23"
}
```

**Error Response:** `400 Bad Request`

```json
{
  "error": "اسم العميل مطلوب"
}
```

---

### PUT /api/customers/:id

Update an existing customer.

**Authentication:** Not enforced at API level

**URL Parameters:**

| Parameter | Type   | Required | Description    |
|-----------|--------|----------|----------------|
| `id`      | Number | Yes      | Customer ID    |

**Request Body:** (partial update supported)

| Field   | Type   | Required | Description    |
|---------|--------|----------|----------------|
| `name`  | String | No       | Customer name  |
| `phone` | String | No       | Phone number   |

**Success Response:** `200 OK`

```json
{
  "id": 1,
  "name": "محمد علي",
  "phone": "0555 12 34 56",
  "totalDebt": 4500,
  "invoicesCount": 5,
  "lastActivity": "2026-06-20",
  "created_at": "2026-06-23 12:00:00"
}
```

**Error Response:** `404 Not Found`

```json
{
  "error": "العميل غير موجود"
}
```

---

## Invoices

Base URL: `/api/invoices`

### GET /api/invoices

Retrieve all invoices.

**Authentication:** Not enforced at API level

**Success Response:** `200 OK`

```json
[
  {
    "id": 1,
    "invoiceNumber": "INV-001",
    "date": "2026-06-23",
    "time": "14:30:00",
    "employee": "خالد الموظف",
    "items": 3,
    "total": 850.50,
    "discount": 0,
    "tax": 0,
    "paymentType": "cash",
    "created_at": "2026-06-23 14:30:00"
  }
]
```

---

### POST /api/invoices

Create a new invoice with line items.

**Authentication:** Not enforced at API level

**Request Body:**

| Field           | Type   | Required | Default    | Description                        |
|-----------------|--------|----------|------------|------------------------------------|
| `invoiceNumber` | String | Yes      | —          | Unique invoice number              |
| `date`          | String | Yes      | —          | Invoice date (YYYY-MM-DD)          |
| `time`          | String | No       | —          | Invoice time (HH:MM:SS)            |
| `employee`      | String | Yes      | —          | Employee name                      |
| `items`         | Array  | No       | `[]`       | Array of line items                |
| `total`         | Number | Yes      | —          | Invoice total                      |
| `discount`      | Number | No       | `0`        | Discount amount                    |
| `tax`           | Number | No       | `0`        | Tax amount                         |
| `paymentType`   | String | No       | `"cash"`   | Payment method                     |

**Items Array Structure:**

| Field         | Type    | Required | Description                |
|---------------|---------|----------|----------------------------|
| `productId`   | Number  | No       | Product ID (nullable)      |
| `productName` | String  | No       | Product name at sale time  |
| `quantity`    | Number  | Yes      | Quantity sold              |
| `price`       | Number  | Yes      | Unit price                 |

**Business Logic:**

- Each item with a `productId` will decrement the product's stock by the item's quantity
- The `items` field on the invoice stores the count of line items

**Validation Rules:**

- `invoiceNumber`, `date`, `employee`, and `total` are required

**Success Response:** `201 Created`

```json
{
  "id": 1,
  "invoiceNumber": "INV-001",
  "date": "2026-06-23",
  "time": "15:00:00",
  "employee": "خالد الموظف",
  "items": [
    {
      "productId": 1,
      "productName": "حليب كامل الدسم",
      "quantity": 2,
      "price": 250
    }
  ],
  "total": 500,
  "discount": 0,
  "tax": 0,
  "paymentType": "cash"
}
```

**Error Response:** `400 Bad Request`

```json
{
  "error": "بيانات الفاتورة غير مكتملة"
}
```

---

## Debts

Base URL: `/api/debts`

### GET /api/debts

Retrieve all debt invoices.

**Authentication:** Not enforced at API level

**Success Response:** `200 OK`

```json
[
  {
    "id": 1,
    "invoiceNumber": "DEBT-001",
    "date": "2026-06-20",
    "time": "14:30:00",
    "employee": "أحمد المدير",
    "customer": "محمد علي",
    "customerId": 1,
    "total": 4500,
    "paid": 1000,
    "remaining": 3500,
    "status": "partial",
    "created_at": "2026-06-20 14:30:00"
  }
]
```

---

### POST /api/debts

Create a new debt invoice.

**Authentication:** Not enforced at API level

**Request Body:**

| Field           | Type   | Required | Default         | Description                    |
|-----------------|--------|----------|-----------------|--------------------------------|
| `invoiceNumber` | String | Yes      | —               | Unique invoice number          |
| `date`          | String | Yes      | —               | Debt invoice date              |
| `time`          | String | No       | —               | Debt invoice time              |
| `employee`      | String | Yes      | —               | Employee name                  |
| `customer`      | String | Yes      | —               | Customer name                  |
| `customerId`    | Number | No       | `null`          | Customer ID (optional FK)      |
| `total`         | Number | Yes      | —               | Total debt amount              |
| `paid`          | Number | No       | `0`             | Amount already paid            |
| `remaining`     | Number | No       | `total`         | Remaining amount               |
| `status`        | String | No       | `"unpaid"`      | Debt status                    |

**Business Logic:**

- If `customerId` is provided, the customer's `totalDebt` and `invoicesCount` are updated

**Validation Rules:**

- `invoiceNumber`, `date`, `employee`, `customer`, and `total` are required

**Success Response:** `201 Created`

```json
{
  "id": 2,
  "invoiceNumber": "DEBT-002",
  "date": "2026-06-23",
  "time": "15:00:00",
  "employee": "أحمد المدير",
  "customer": "فاطمة حسن",
  "customerId": 3,
  "total": 2500,
  "paid": 0,
  "remaining": 2500,
  "status": "unpaid"
}
```

**Error Response:** `400 Bad Request`

```json
{
  "error": "بيانات الدين غير مكتملة"
}
```

---

### PUT /api/debts/:id/pay

Record a payment against a debt invoice.

**Authentication:** Not enforced at API level

**URL Parameters:**

| Parameter | Type   | Required | Description |
|-----------|--------|----------|-------------|
| `id`      | Number | Yes      | Debt ID     |

**Request Body:**

| Field    | Type   | Required | Description       |
|----------|--------|----------|-------------------|
| `amount` | Number | Yes      | Payment amount    |

**Business Logic:**

- Adds `amount` to the existing `paid` value
- Recalculates `remaining` as `total - newPaid`
- If `remaining <= 0`, status changes to `"paid"`; otherwise `"partial"`
- If `customerId` exists, the customer's `totalDebt` is recalculated

**Validation Rules:**

- `amount` must be greater than 0

**Success Response:** `200 OK`

```json
{
  "id": 1,
  "invoiceNumber": "DEBT-001",
  "date": "2026-06-20",
  "time": "14:30:00",
  "employee": "أحمد المدير",
  "customer": "محمد علي",
  "customerId": 1,
  "total": 4500,
  "paid": 1000,
  "remaining": 3500,
  "status": "partial",
  "created_at": "2026-06-20 14:30:00"
}
```

**Error Response:** `400 Bad Request`

```json
{
  "error": "مبلغ السداد غير صحيح"
}
```

**Error Response:** `404 Not Found`

```json
{
  "error": "فاتورة الدين غير موجودة"
}
```

---

## Users

Base URL: `/api/users`

### GET /api/users

Retrieve all users.

**Authentication:** Not enforced at API level

**Success Response:** `200 OK`

```json
[
  {
    "id": 1,
    "name": "أحمد المدير",
    "username": "admin",
    "password": "admin123",
    "phone": "",
    "role": "manager",
    "status": "active",
    "salesCount": 0,
    "created_at": "2026-06-23 12:00:00"
  }
]
```

> **Note:** Passwords are returned in plain text. This is a design limitation for local usage.

---

### POST /api/users/login

Authenticate a user by username and password.

**Authentication:** Not required (this is the login endpoint)

**Request Body:**

| Field      | Type   | Required | Description |
|------------|--------|----------|-------------|
| `username` | String | Yes      | Username    |
| `password` | String | Yes      | Password    |

**Success Response:** `200 OK`

```json
{
  "id": 1,
  "name": "أحمد المدير",
  "username": "admin",
  "password": "admin123",
  "phone": "",
  "role": "manager",
  "status": "active",
  "salesCount": 0,
  "created_at": "2026-06-23 12:00:00"
}
```

**Error Response:** `400 Bad Request`

```json
{
  "error": "اسم المستخدم وكلمة المرور مطلوبان"
}
```

**Error Response:** `401 Unauthorized`

```json
{
  "error": "بيانات الدخول غير صحيحة"
}
```

**Example Request:**

```json
{
  "username": "admin",
  "password": "admin123"
}
```

---

### POST /api/users

Create a new user.

**Authentication:** Not enforced at API level

**Request Body:**

| Field      | Type   | Required | Default      | Description        |
|------------|--------|----------|--------------|--------------------|
| `name`     | String | Yes      | —            | Full name          |
| `username` | String | Yes      | —            | Unique username    |
| `password` | String | Yes      | —            | Password           |
| `phone`    | String | No       | `""`         | Phone number       |
| `role`     | String | No       | `"employee"` | User role          |
| `status`   | String | No       | `"active"`   | Account status     |

**Validation Rules:**

- `name`, `username`, `password` are required

**Success Response:** `201 Created`

```json
{
  "id": 4,
  "name": "مريم البائع",
  "username": "maryam",
  "password": "pass123",
  "phone": "",
  "role": "employee",
  "status": "active",
  "salesCount": 0
}
```

**Error Response:** `400 Bad Request`

```json
{
  "error": "بيانات الموظف غير مكتملة"
}
```

---

### PUT /api/users/:id

Update an existing user.

**Authentication:** Not enforced at API level

**URL Parameters:**

| Parameter | Type   | Required | Description |
|-----------|--------|----------|-------------|
| `id`      | Number | Yes      | User ID     |

**Request Body:** (partial update supported)

| Field      | Type   | Required | Description        |
|------------|--------|----------|--------------------|
| `name`     | String | No       | Full name          |
| `username` | String | No       | Username           |
| `password` | String | No       | Password           |
| `phone`    | String | No       | Phone number       |
| `role`     | String | No       | User role          |
| `status`   | String | No       | Account status     |

**Success Response:** `200 OK`

```json
{
  "id": 1,
  "name": "أحمد المدير",
  "username": "admin",
  "password": "admin123",
  "phone": "0555 00 00 00",
  "role": "manager",
  "status": "active",
  "salesCount": 0,
  "created_at": "2026-06-23 12:00:00"
}
```

**Error Response:** `404 Not Found`

```json
{
  "error": "المستخدم غير موجود"
}
```

---

### DELETE /api/users/:id

Delete a user.

**Authentication:** Not enforced at API level

**URL Parameters:**

| Parameter | Type   | Required | Description |
|-----------|--------|----------|-------------|
| `id`      | Number | Yes      | User ID     |

**Success Response:** `200 OK`

```json
{
  "message": "تم حذف المستخدم"
}
```

---

### POST /api/users/change-password

Change a user's password.

**Authentication:** Not enforced at API level

**Request Body:**

| Field         | Type   | Required | Description     |
|---------------|--------|----------|-----------------|
| `username`    | String | Yes      | Username        |
| `newPassword` | String | Yes      | New password    |

**Success Response:** `200 OK`

```json
{
  "message": "تم تغيير كلمة المرور"
}
```

**Error Response:** `400 Bad Request`

```json
{
  "error": "بيانات تغيير كلمة المرور غير مكتملة"
}
```

**Error Response:** `404 Not Found`

```json
{
  "error": "المستخدم غير موجود"
}
```

---

## Dashboard

Base URL: `/api/dashboard`

### GET /api/dashboard

Retrieve dashboard statistics.

**Authentication:** Not enforced at API level

**Success Response:** `200 OK`

```json
{
  "todaySales": 15200,
  "todayInvoicesCount": 8,
  "totalInvoices": 245,
  "totalProfit": 48600,
  "totalDebt": 25300,
  "debtCustomers": 5,
  "totalProducts": 20,
  "totalEmployees": 3
}
```

**Notes:**

- `todaySales` — Sum of all invoice totals for today's date
- `totalProfit` — Estimated as `20%` of total sales across all invoices
- `totalDebt` — Sum of all `remaining` balances on unpaid/partial debt invoices

---

### GET /api/dashboard/low-stock

Retrieve products with low stock.

**Authentication:** Not enforced at API level

**Query Parameters:**

| Parameter   | Type   | Required | Default | Description              |
|-------------|--------|----------|---------|--------------------------|
| `threshold` | Number | No       | `10`    | Maximum stock threshold  |

**Success Response:** `200 OK`

```json
[
  {
    "id": 14,
    "name": "حفاضات أطفال",
    "barcode": "6250123456918",
    "category": "العناية",
    "sellPrice": 1800,
    "buyPrice": 1400,
    "stock": 3,
    "status": "active",
    "image": "",
    "created_at": "2026-06-23 12:00:00",
    "updated_at": "2026-06-23 12:00:00"
  }
]
```

---

### GET /api/dashboard/recent-invoices

Retrieve the most recent invoices.

**Authentication:** Not enforced at API level

**Query Parameters:**

| Parameter | Type   | Required | Default | Description            |
|-----------|--------|----------|---------|------------------------|
| `limit`   | Number | No       | `5`     | Number of invoices     |

**Success Response:** `200 OK`

```json
[
  {
    "id": 245,
    "invoiceNumber": "INV-245",
    "date": "2026-06-23",
    "time": "17:45:00",
    "employee": "سارة البائع",
    "items": 4,
    "total": 1200,
    "discount": 0,
    "tax": 0,
    "paymentType": "cash",
    "created_at": "2026-06-23 17:45:00"
  }
]
```

---

## Settings

Base URL: `/api/settings`

### GET /api/settings

Retrieve all application settings as a key-value object.

**Authentication:** Not enforced at API level

**Success Response:** `200 OK`

```json
{
  "storeName": "السوبر ماركت",
  "storePhone": "021 00 00 00",
  "storeAddress": "الجزائر العاصمة، الجزائر",
  "taxRate": "19",
  "currency": "د.ج",
  "currencyCode": "DZD",
  "receiptFooter": "شكراً لتسوقكم معنا",
  "lowStockAlert": "10",
  "enableBarcodeSound": "true",
  "autoPrint": "false",
  "language": "ar"
}
```

---

### PUT /api/settings

Update one or more settings.

**Authentication:** Not enforced at API level

**Request Body:** (any subset of settings)

```json
{
  "storeName": "سوبر ماركت السلام",
  "taxRate": "19",
  "receiptFooter": "شكراً لزيارتكم"
}
```

**Success Response:** `200 OK` — Returns the full settings object after update

```json
{
  "storeName": "سوبر ماركت السلام",
  "storePhone": "021 00 00 00",
  "storeAddress": "الجزائر العاصمة، الجزائر",
  "taxRate": "19",
  "currency": "د.ج",
  "currencyCode": "DZD",
  "receiptFooter": "شكراً لزيارتكم",
  "lowStockAlert": "10",
  "enableBarcodeSound": "true",
  "autoPrint": "false",
  "language": "ar"
}
```

**Notes:** Uses SQLite `INSERT ... ON CONFLICT DO UPDATE` (upsert) pattern.

---

## Health Check

### GET /api/health

Check if the server is running.

**Authentication:** Not required

**Success Response:** `200 OK`

```json
{
  "status": "ok",
  "timestamp": "2026-06-23T17:50:00.000Z"
}
```

---

# Models

## User

| Field         | Type    | Required | Default      | Description            |
|---------------|---------|----------|--------------|------------------------|
| `id`          | Integer | Auto     | —            | Primary key            |
| `name`        | String  | Yes      | —            | Full name              |
| `username`    | String  | Yes      | —            | Unique username        |
| `password`    | String  | Yes      | —            | Plain text password    |
| `phone`       | String  | No       | `""`         | Phone number           |
| `role`        | String  | No       | `"employee"` | `manager` or `employee`|
| `status`      | String  | No       | `"active"`   | `active` or other      |
| `salesCount`  | Integer | No       | `0`          | Number of sales        |
| `created_at`  | Date    | Auto     | `CURRENT_TIMESTAMP` | Creation timestamp |

**Relationships:** Referenced by `invoices.employee` and `debt_invoices.employee` (by name string, not foreign key)

---

## Category

| Field        | Type    | Required | Default                | Description     |
|--------------|---------|----------|------------------------|-----------------|
| `id`         | Integer | Auto     | —                      | Primary key     |
| `name`       | String  | Yes      | —                      | Unique name     |
| `created_at` | Date    | Auto     | `CURRENT_TIMESTAMP`    | Creation timestamp |

**Relationships:** Referenced by `products.category` (by name string)

---

## Product

| Field        | Type    | Required | Default                | Description          |
|--------------|---------|----------|------------------------|----------------------|
| `id`         | Integer | Auto     | —                      | Primary key          |
| `name`       | String  | Yes      | —                      | Product name         |
| `barcode`    | String  | Yes      | —                      | Unique barcode       |
| `category`   | String  | Yes      | —                      | Category name        |
| `sellPrice`  | Real    | Yes      | —                      | Selling price        |
| `buyPrice`   | Real    | No       | `0`                    | Purchase price       |
| `stock`      | Integer | No       | `0`                    | Current stock        |
| `status`     | String  | No       | `"active"`             | Status               |
| `image`      | String  | No       | `""`                   | Image URL/path       |
| `created_at` | Date    | Auto     | `CURRENT_TIMESTAMP`    | Creation timestamp   |
| `updated_at` | Date    | Auto     | `CURRENT_TIMESTAMP`    | Last update timestamp|

**Relationships:** Referenced by `invoice_items.productId` (foreign key)

---

## Customer

| Field           | Type    | Required | Default                | Description          |
|-----------------|---------|----------|------------------------|----------------------|
| `id`            | Integer | Auto     | —                      | Primary key          |
| `name`          | String  | Yes      | —                      | Customer name        |
| `phone`         | String  | No       | `""`                   | Phone number         |
| `totalDebt`     | Real    | No       | `0`                    | Total outstanding    |
| `invoicesCount` | Integer | No       | `0`                    | Number of invoices   |
| `lastActivity`  | String  | No       | —                      | Last activity date   |
| `created_at`    | Date    | Auto     | `CURRENT_TIMESTAMP`    | Creation timestamp   |

**Relationships:**
- Referenced by `debt_invoices.customerId` (foreign key)
- Related to invoices via `debt_invoices`

---

## Invoice

| Field           | Type    | Required | Default                | Description          |
|-----------------|---------|----------|------------------------|----------------------|
| `id`            | Integer | Auto     | —                      | Primary key          |
| `invoiceNumber` | String  | Yes      | —                      | Unique invoice number|
| `date`          | String  | Yes      | —                      | Invoice date         |
| `time`          | String  | No       | —                      | Invoice time         |
| `employee`      | String  | Yes      | —                      | Employee name        |
| `items`         | Integer | No       | `0`                    | Item count           |
| `total`         | Real    | Yes      | —                      | Invoice total        |
| `discount`      | Real    | No       | `0`                    | Discount amount      |
| `tax`           | Real    | No       | `0`                    | Tax amount           |
| `paymentType`   | String  | No       | `"cash"`               | Payment method       |
| `created_at`    | Date    | Auto     | `CURRENT_TIMESTAMP`    | Creation timestamp   |

**Relationships:**
- Has many `invoice_items` (CASCADE delete)
- Referenced by `invoice_items.invoiceId`

---

## Invoice Item

| Field         | Type    | Required | Default | Description                 |
|---------------|---------|----------|---------|-----------------------------|
| `id`          | Integer | Auto     | —       | Primary key                 |
| `invoiceId`   | Integer | Yes      | —       | FK to invoices.id           |
| `productId`   | Integer | No       | —       | FK to products.id (nullable)|
| `productName` | String  | No       | —       | Product name at sale time   |
| `quantity`    | Integer | Yes      | —       | Quantity sold               |
| `price`       | Real    | Yes      | —       | Unit price                  |

**Relationships:**
- Belongs to `invoices` (via `invoiceId`, CASCADE delete)
- Belongs to `products` (via `productId`, nullable)

---

## Debt Invoice

| Field           | Type    | Required | Default                | Description          |
|-----------------|---------|----------|------------------------|----------------------|
| `id`            | Integer | Auto     | —                      | Primary key          |
| `invoiceNumber` | String  | Yes      | —                      | Unique invoice number|
| `date`          | String  | Yes      | —                      | Invoice date         |
| `time`          | String  | No       | —                      | Invoice time         |
| `employee`      | String  | Yes      | —                      | Employee name        |
| `customer`      | String  | Yes      | —                      | Customer name        |
| `customerId`    | Integer | No       | —                      | FK to customers.id   |
| `total`         | Real    | Yes      | —                      | Total amount         |
| `paid`          | Real    | No       | `0`                    | Amount paid          |
| `remaining`     | Real    | No       | —                      | Remaining balance    |
| `status`        | String  | No       | `"unpaid"`             | `unpaid`, `partial`, `paid` |
| `created_at`    | Date    | Auto     | `CURRENT_TIMESTAMP`    | Creation timestamp   |

**Relationships:**
- Belongs to `customers` (via `customerId`, nullable)
- Related to `users` via `employee` (by name string)

---

## Settings

| Field   | Type    | Required | Default | Description        |
|---------|---------|----------|---------|--------------------|
| `key`   | String  | Yes      | —       | Primary key        |
| `value` | String  | Yes      | —       | Setting value      |

**Available Settings Keys:**

| Key                  | Example Value                        | Description                |
|----------------------|--------------------------------------|----------------------------|
| `storeName`          | `"السوبر ماركت"`                     | Store display name         |
| `storePhone`         | `"021 00 00 00"`                     | Store phone number         |
| `storeAddress`       | `"الجزائر العاصمة، الجزائر"`         | Store address              |
| `taxRate`            | `"19"`                                | Default tax rate (%)       |
| `currency`           | `"د.ج"`                              | Currency symbol            |
| `currencyCode`       | `"DZD"`                               | Currency ISO code          |
| `receiptFooter`      | `"شكراً لتسوقكم معنا"`                | Receipt footer message     |
| `lowStockAlert`      | `"10"`                                | Low stock threshold        |
| `enableBarcodeSound` | `"true"`                              | Barcode scanner sound      |
| `autoPrint`          | `"false"`                             | Auto-print receipt         |
| `language`           | `"ar"`                                | Interface language         |

---

# Error Handling

## Common Error Codes

| HTTP Status | Meaning                      | Typical Cause                        |
|-------------|------------------------------|--------------------------------------|
| `200`       | OK                           | Request succeeded                    |
| `201`       | Created                      | Resource created successfully        |
| `400`       | Bad Request                  | Missing or invalid request body      |
| `401`       | Unauthorized                 | Invalid credentials                  |
| `404`       | Not Found                    | Resource ID does not exist           |
| `500`       | Internal Server Error        | Unexpected server error              |

## Validation Errors

Validation is performed in controllers. When required fields are missing, a `400 Bad Request` is returned with an Arabic error message:

```json
{
  "error": "بيانات المنتج غير مكتملة"
}
```

## Authentication Errors

When login credentials are invalid:

```json
{
  "error": "بيانات الدخول غير صحيحة"
}
```

Status: **401 Unauthorized**

## Authorization Errors

The API does not implement role-based authorization at the middleware level. Role checking is delegated to the frontend application.

## Server Errors

Unhandled errors will result in a `500 Internal Server Error`. The application does not have a centralized error handler — production use should add one.

---

# Security

## Password Hashing

**No password hashing is implemented.** Passwords are stored and compared in plain text. This is a known limitation for local/offline usage scenarios.

## Authentication Strategy

Simple credentials-based authentication (username + password). No tokens, no sessions, no OAuth. Each login request independently validates credentials against the database.

## Authorization

Two roles exist at the data level:
- `manager` — Full access
- `employee` — Limited access (enforced by frontend)

The API does not enforce role-based access control. Authorization is the responsibility of the consuming frontend application.

## Rate Limiting

**No rate limiting** is implemented. This is appropriate for local/offline desktop use.

## Input Validation

Basic input validation is performed in controllers:
- Required field checks return `400 Bad Request`
- Numeric fields are parsed with `Number()` coercion
- No schema validation library is used (e.g., Joi, Zod)

## Security Middleware

The application uses:
- `cors()` — Allows cross-origin requests from any origin
- `express.json()` — Parses JSON request bodies

No additional security middleware (Helmet, rate limiting, sanitization) is currently implemented.

## CORS Configuration

CORS is enabled with **default settings** (all origins allowed). This enables the Electron frontend to make requests from any origin.

---

# Project Flow

## Request Lifecycle

```
┌─────────────────────────────────────────────────────────────┐
│                        Client                               │
│                    (Electron App)                           │
└──────────────────┬──────────────────────────────────────────┘
                   │  HTTP Request
                   ▼
┌─────────────────────────────────────────────────────────────┐
│                      Express Router                         │
│               (routes/*.js — method + path)                 │
└──────────────────┬──────────────────────────────────────────┘
                   │  Delegates to controller method
                   ▼
┌─────────────────────────────────────────────────────────────┐
│                     Controller                              │
│            (controllers/*.js — validation + response)        │
│                                                             │
│   • Parses req.body, req.params, req.query                  │
│   • Validates required fields                               │
│   • Calls appropriate service method                        │
│   • Formats and sends HTTP response                         │
└──────────────────┬──────────────────────────────────────────┘
                   │  Business logic
                   ▼
┌─────────────────────────────────────────────────────────────┐
│                      Service                                │
│               (services/*.js — business logic)               │
│                                                             │
│   • Orchestrates multiple repositories as needed            │
│   • Implements business rules (e.g., stock deduction)       │
│   • May call multiple repositories in sequence              │
└──────────────────┬──────────────────────────────────────────┘
                   │  Data access
                   ▼
┌─────────────────────────────────────────────────────────────┐
│                    Repository                               │
│           (repositories/*.js — SQL queries)                  │
│                                                             │
│   • Executes SQL statements via better-sqlite3              │
│   • Returns plain JavaScript objects                        │
└──────────────────┬──────────────────────────────────────────┘
                   │  SQL queries
                   ▼
┌─────────────────────────────────────────────────────────────┐
│                      Database                               │
│              (SQLite3 — supermarket.db)                      │
└─────────────────────────────────────────────────────────────┘
                   │
                   ▼
┌─────────────────────────────────────────────────────────────┐
│                      Response                               │
│   Data flows back up the chain as JavaScript objects,       │
│   ultimately serialized as JSON by Express                  │
└─────────────────────────────────────────────────────────────┘
```

## Authentication Flow

```
┌──────────┐         ┌────────────────┐         ┌──────────┐
│  Client  │         │  UserController │         │  Database │
└────┬─────┘         └───────┬────────┘         └─────┬────┘
     │                       │                        │
     │  POST /api/users/login│                        │
     │  {username, password} │                        │
     ├──────────────────────►│                        │
     │                       │                        │
     │                       │  userRepo              │
     │                       │  .findByUsername()     │
     │                       ├──────────────────────►│
     │                       │                        │
     │                       │  ◄─────────────────────│
     │                       │  user or null          │
     │                       │                        │
     │                       │  Compare password      │
     │                       │  (plain text)          │
     │                       │                        │
     │  200 OK (user object) │                        │
     │  ◄────────────────────┤                        │
     │                       │                        │
     │  or                   │                        │
     │                       │                        │
     │  401 Unauthorized     │                        │
     │  ◄────────────────────┤                        │
```

---

# API Flow Diagrams

```
                          ┌──────────────────────────────┐
                          │          DATABASE             │
                          │    (SQLite / supermarket.db)  │
                          └───┬────┬────┬────┬────┬──────┘
                              │    │    │    │    │
           ┌──────────────────┼────┼────┼────┼────┼──────────────────┐
           │     ┌────────┐   │    │    │    │    │   ┌────────┐     │
           │     │ Users  │◄──┘    │    │    │    └──►│Settings│     │
           │     └────────┘        │    │    │         └────────┘     │
           │         │             │    │    │                        │
           │         │ (by name)   │    │    │                        │
           │         ▼             ▼    │    │                        │
           │     ┌────────────────────┐ │    │                        │
           │     │   Invoices         │ │    │                        │
           │     └────────┬───────────┘ │    │                        │
           │              │             │    │                        │
           │              │ (CASCADE)   │    │                        │
           │              ▼             │    │                        │
           │     ┌──────────────────┐   │    │                        │
           │     │  invoice_items   │   │    │                        │
           │     └────────┬─────────┘   │    │                        │
           │              │ (FK)        │    │                        │
           │              ▼             │    │                        │
           │     ┌────────────┐         │    │                        │
           │     │  Products  │◄────────┘    │                        │
           │     └─────┬──────┘              │                        │
           │           │ (by name)           │                        │
           │           ▼                     │                        │
           │     ┌────────────┐              │                        │
           │     │ Categories │              │                        │
           │     └────────────┘              │                        │
           │                                 │                        │
           │     ┌───────────────────────────┘                        │
           │     │                                                    │
           │     ▼                                                    │
           │  ┌────────────────────┐                                  │
           │  │   debt_invoices    │                                  │
           │  └────────┬───────────┘                                  │
           │           │                                              │
           │           │ (FK)                                         │
           │           ▼                                              │
           │     ┌────────────┐                                       │
           │     │  Customers │                                       │
           │     └────────────┘                                       │
           └──────────────────────────────────────────────────────────┘
```

---

# Conclusion

## Notes for Frontend Developers

### Base URL

All API endpoints are prefixed with `/api`. The default server URL is:

```
http://localhost:3001
```

### Content Type

All requests and responses use `Content-Type: application/json`. No XML or form encoding is used.

### Arabic Language

Most user-facing messages and error responses are in **Arabic**. This includes:

- Validation error messages
- Success messages (e.g., `"تم حذف المنتج"`)
- Seed data

### Password Handling

Passwords are returned in API responses. Be careful **not to expose user data** in the UI unless necessary. Consider masking the password field in the frontend.

### Authentication

There is no token-based authentication. The login endpoint returns the full user object. The frontend should store this user object and use the `role` field to conditionally show/hide UI elements:

```javascript
// Example: Checking user role for UI permissions
if (currentUser.role === 'manager') {
  // Show admin features
} else {
  // Show limited employee features
}
```

### Invoice Creation

When creating an invoice with items, the `items` array should contain objects with `productId`, `productName`, `quantity`, and `price`. The service automatically decrements stock for products that have a `productId`.

### Debt Payment

To record a payment against a debt, use `PUT /api/debts/:id/pay` with `{ "amount": number }`. The system automatically calculates the new `remaining` balance and updates the debt status.

### Settings Update

The `PUT /api/settings` endpoint accepts a JSON object with any subset of settings keys. Only the provided keys are updated; existing keys are preserved.

### Error Handling

Always check the HTTP status code:
- `4xx` errors have a JSON body with an `error` field describing the issue
- `2xx` success responses contain the requested data
- Network-level errors should also be handled (server not running, etc.)

### Data Format

- Dates are in `YYYY-MM-DD` format
- Times are in `HH:MM:SS` format
- Prices are floating-point numbers (stored as REAL in SQLite)
- Timestamps include both date and time: `"2026-06-23 12:00:00"`
- All monetary values are in **Algerian Dinars (DZD)** by default

### Barcode Scanning

The product search endpoint (`GET /api/products?search=...`) searches both `name` and `barcode` fields, making it suitable for barcode scanner input.

### CORS

CORS is fully enabled. No special headers or preflight handling is needed from the frontend.

### Health Check

Use the health check endpoint to verify the server is running before making data requests:

```javascript
fetch('http://localhost:3001/api/health')
  .then(res => res.json())
  .then(data => console.log(data.status)); // "ok"
```
