# Fundsroom ERP & CRM - Backend API Service

A robust, enterprise-grade RESTful API backend built with Node.js, Express, TypeScript, and PostgreSQL (via Sequelize ORM). This service powers the Fundsroom ERP & CRM portal, managing wholesale operations, inventory stock movements, sales challans, customer relationships, and staff access control.

---

## 🚀 Tech Stack & Core Features

- **Runtime & Language**: Node.js & TypeScript
- **Framework**: Express.js
- **Database & ORM**: PostgreSQL & Sequelize ORM
- **Authentication**: JSON Web Tokens (JWT) & Bcrypt password hashing
- **Payload Validation**: AJV (Another JSON Schema Validator) with AJV-Formats
- **Architecture**: Service-Controller pattern with centralized error handling and middleware
- **Features**:
  - Role-Based Access Control (RBAC) for `Admin`, `Sales`, `Warehouse`, and `Accounts`
  - Automated PostgreSQL model synchronization & demo data seeding
  - Auto-calculated stock deductions upon Sales Challan confirmation
  - Standardized Pagination on all list GET endpoints (`page`, `limit`)

---

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/          # Database configuration (PostgreSQL connection pool)
│   ├── controllers/     # Route handlers & request response logic
│   ├── database/        # Database initialization & initial seed data
│   ├── middleware/      # Auth (JWT & RBAC), AJV validation, Error Handling
│   ├── models/          # Sequelize models (User, Customer, Product, StockMovement, Challan, ChallanItem, FollowUp)
│   ├── routes/          # Express route definitions (auth, customer, product, stock, challan, dashboard)
│   ├── services/        # Business logic & database access layer
│   ├── utils/           # Helper utilities & environment variable parser
│   ├── validations/     # AJV JSON schema validation definitions
│   └── app.ts           # Application entry point
├── package.json
└── tsconfig.json
```

---

## ⚙️ Environment Configuration

Create a `.env` file in the `backend/` directory or rely on default fallbacks:

```env
PORT=5000
NODE_ENV=development
JWT_SECRET=fundsroom_erp_super_secret_jwt_key_2026

# PostgreSQL Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=fundsroom_erp
DB_USER=postgres
DB_PASSWORD=postgres
```

---

## 🛠️ Installation & Setup

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run Development Server**:
   ```bash
   npm run dev
   ```
   *The server will start at `http://127.0.0.1:5000/api` and automatically sync database models and seed demo accounts.*

3. **Build for Production**:
   ```bash
   npm run build
   ```

---

## 🔑 Demo Login Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@fundsroom.com` | `admin123` |
| **Sales** | `sales@fundsroom.com` | `sales123` |
| **Warehouse** | `warehouse@fundsroom.com` | `warehouse123` |
| **Accounts** | `accounts@fundsroom.com` | `accounts123` |

---

## 🛡️ Role-Based Access Control (RBAC) Matrix

| Endpoint Route | HTTP Method | Allowed Roles | Description |
| :--- | :---: | :--- | :--- |
| `/api/auth/login` | POST | Public | User authentication |
| `/api/auth/me` | GET | All Authenticated | Verify active token session |
| `/api/auth/users` | GET, POST | `Admin` | Manage staff accounts |
| `/api/customers` | GET | All Authenticated | List CRM customers with pagination |
| `/api/customers` | POST, PUT | `Admin`, `Sales` | Create or update customer profiles |
| `/api/customers/:id` | DELETE | `Admin` | Permanently delete customer record |
| `/api/products` | GET | All Authenticated | List products catalog with pagination |
| `/api/products` | POST, PUT | `Admin`, `Warehouse` | Create or edit products |
| `/api/products/:id` | DELETE | `Admin` | Remove product item |
| `/api/stock/movements` | GET | All Authenticated | Audit trail of stock adjustments |
| `/api/stock/movements` | POST | `Admin`, `Warehouse` | Record manual stock IN/OUT |
| `/api/challans` | GET | All Authenticated | View sales challans list |
| `/api/challans` | POST | `Admin`, `Sales`, `Accounts` | Create new sales challan |
| `/api/challans/:id/confirm` | PUT | `Admin`, `Warehouse`, `Sales`, `Accounts` | Confirm challan & reduce stock |

---

## 📑 API Pagination Contract

All list GET requests support pagination parameters:
- `page`: Page number (default: `1`)
- `limit`: Items per page (default: `10`)

**Sample Request**: `GET /api/customers?page=1&limit=10&search=Apex`

**Sample Response**:
```json
{
  "success": true,
  "customers": [...],
  "pagination": {
    "totalItems": 42,
    "totalPages": 5,
    "currentPage": 1,
    "limit": 10
  }
}
```
