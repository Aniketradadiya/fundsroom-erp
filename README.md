# Fundsroom Mini ERP + CRM Operations Portal

A full-stack Operations Portal built for wholesale and distribution business workflows as required by the **Fundsroom Full Stack Developer Case Study**.

---

## 🚀 Quick Demo Credentials

For quick 1-click evaluation, you can use the predefined credentials on the Login screen or log in manually:

| Role | Email | Password | Access Rights |
|---|---|---|---|
| **Admin** | `admin@fundsroom.com` | `admin123` | Full System Access, User Role Management, All Modules |
| **Sales** | `sales@fundsroom.com` | `sales123` | Customer CRM, Follow-ups, Create Sales Challan (Draft/Confirm) |
| **Warehouse** | `warehouse@fundsroom.com` | `warehouse123` | Stock Adjustment (IN/OUT), Confirm Sales Challan & Dispatch |
| **Accounts** | `accounts@fundsroom.com` | `accounts123` | View Sales Challans, Customers & Product Catalog Read-Only |

---

## 🏗️ System Architecture & Workflow

```text
                                  FUNDSROOM ERP + CRM PORTAL
                                              │
                                   ┌──────────┴──────────┐
                                   │  JWT Auth & Roles   │
                                   └──────────┬──────────┘
                                              │
                                      DASHBOARD METRICS
                                              │
       ┌──────────────────┬───────────────────┼───────────────────┬──────────────────┐
       ↓                  ↓                   ↓                   ↓                  ↓
  Customer CRM    Products Catalog    Stock Movements     Sales Challans      User Roles (Admin)
       │                  │                   │                   │
  Follow-up Notes    Min Stock Alerts     IN/OUT Movement    Stock Reduction &
  & Status History   & Warehouse Racks    Audit History Log   PDF Invoice Export
```

---

## ⚡ Core Business Logic Features

1. **Sales Challan Stock Reduction**:
   - When a Sales Challan is set to **Confirmed** (either upon creation or via `/api/challans/:id/confirm`), the backend checks current inventory for every line item.
   - **Insufficient Stock Guard**: If `current_stock < requested_quantity` for any product, the transaction fails immediately with a `400 Bad Request` specifying the product name, SKU, requested quantity, and available stock.
   - **Automatic Stock Deduction**: If stock is sufficient, the system deducts stock from `products.current_stock` and automatically logs an `OUT` movement in `stock_movements` with reference to the Sales Challan number.
2. **Snapshot Item Preservation**:
   - `challan_items` stores historical snapshots of `product_name`, `sku`, and `unit_price` at the time of challan creation so price adjustments later do not alter old challans.
3. **Dual Database Connectivity (MySQL + Zero-Config SQLite Fallback)**:
   - Built to run seamlessly on **MySQL** or **SQLite**.
   - If MySQL is configured in `.env`, it connects to MySQL. If MySQL is not running locally, it defaults to a local zero-config SQLite file (`fundsroom_erp.sqlite`) with auto-migrated schema and pre-seeded accounts!

---

## 📁 Repository Structure

```text
fundsroom-erp/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.ts        # Unified MySQL & SQLite pool driver
│   │   ├── controllers/           # Auth, Customers, Products, Stock, Challans, Dashboard
│   │   ├── middleware/            # JWT authentication & RBAC authorization
│   │   ├── routes/                # Express API routes
│   │   ├── database/
│   │   │   ├── schema.sql         # Raw MySQL DDL scripts
│   │   │   └── initDb.ts          # Auto-table migration & initial seed script
│   │   └── server.ts              # Entry point (Port 5000)
│   ├── .env
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── components/            # Layout, Navbar, Sidebar, ProtectedRoute, StatCard, Modal
│   │   ├── context/               # AuthContext (JWT state & role helpers)
│   │   ├── pages/                 # Login, Dashboard, Customers, CustomerDetail, Products, Inventory, Challans, CreateChallan, Users
│   │   ├── services/              # Axios client with JWT bearer interceptor
│   │   ├── utils/                 # PDF Challan Invoice exporter
│   │   ├── App.tsx
│   │   └── index.css              # Custom CSS theme & tokens
│   ├── package.json
│   └── vite.config.ts
│
├── postman_collection.json        # Pre-configured Postman API test suite
└── README.md
```

---

## 🛠️ Local Setup & Run Instructions

### Prerequisites
- Node.js (v18+)
- npm

### 1. Start Backend Server
```bash
cd backend
npm install
npm run dev
```
Backend will start on `http://localhost:5000`. On startup, tables will be automatically created and populated with demo users, customers, products, and initial stock!

### 2. Start Frontend Application
Open a new terminal window:
```bash
cd frontend
npm install
npm run dev
```
Frontend will open on `http://localhost:5173`.

---

## 🗄️ Database Schema Details

### 1. `users`
`id`, `name`, `email`, `password` (bcrypt hash), `role` (`Admin`, `Sales`, `Warehouse`, `Accounts`), `created_at`.

### 2. `customers`
`id`, `name`, `mobile`, `email`, `business_name`, `gst_number`, `customer_type` (`Retail`, `Wholesale`, `Distributor`), `address`, `status` (`Lead`, `Active`, `Inactive`), `follow_up_date`, `notes`, `created_at`.

### 3. `products`
`id`, `name`, `sku` (UNIQUE), `category`, `unit_price`, `current_stock`, `min_stock_quantity`, `warehouse_location`, `created_at`.

### 4. `stock_movements`
`id`, `product_id`, `quantity`, `movement_type` (`IN`, `OUT`), `reason`, `created_by`, `created_at`.

### 5. `challans`
`id`, `challan_number` (UNIQUE), `customer_id`, `total_quantity`, `total_amount`, `status` (`Draft`, `Confirmed`, `Cancelled`), `notes`, `created_by`, `created_at`.

### 6. `challan_items`
`id`, `challan_id`, `product_id`, `product_name`, `sku`, `unit_price`, `quantity`.

### 7. `follow_ups`
`id`, `customer_id`, `note`, `follow_up_date`, `created_by`, `created_at`.

---

## 📮 Key REST API Endpoints

### Authentication
- `POST /api/auth/login` - User login & JWT issuance
- `GET /api/auth/me` - Current logged in user info
- `GET /api/auth/users` - List all users (Admin only)
- `POST /api/auth/users` - Create user account (Admin only)

### Customer CRM
- `GET /api/customers` - List customers with search & filter
- `POST /api/customers` - Create customer
- `GET /api/customers/:id` - Get customer profile & follow-up timeline
- `PUT /api/customers/:id` - Update customer
- `POST /api/customers/:id/follow-ups` - Add follow-up note

### Products & Inventory
- `GET /api/products` - List products with low stock filter
- `POST /api/products` - Add product (Admin / Warehouse)
- `PUT /api/products/:id` - Update product
- `GET /api/stock/movements` - View stock movement audit log
- `POST /api/stock/movements` - Record manual stock adjustment (IN / OUT)

### Sales Challans
- `GET /api/challans` - List sales challans
- `GET /api/challans/:id` - Get challan details & line item snapshots
- `POST /api/challans` - Create sales challan (Draft / Confirmed)
- `PUT /api/challans/:id/confirm` - Confirm sales challan & reduce stock

---

## 🌐 Deployment Instructions

### Frontend (Vercel / Netlify)
1. Push repository to GitHub.
2. Link the `frontend` folder to Vercel/Netlify.
3. Set environment variable `VITE_API_BASE_URL` pointing to live backend API URL.

### Backend (Render / Railway)
1. Link the `backend` folder to Render Web Service.
2. Set Environment Variables:
   - `PORT=5000`
   - `JWT_SECRET=your_production_secret`
   - `DB_TYPE=mysql` (or `sqlite`)
   - `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` (e.g. Neon PostgreSQL or PlanetScale MySQL).
3. Build Command: `npm run build`
4. Start Command: `npm start`

---

## 📌 Assumptions Made
1. **Roles & Permissions**:
   - `Sales`: Focuses on Customer CRM, follow-ups, and creating sales challans.
   - `Warehouse`: Manages physical stock intakes (IN), stock adjustments, and confirming sales dispatches (OUT).
   - `Accounts`: Has view access to sales challan invoices and billing figures.
   - `Admin`: Unrestricted access across all operational modules and staff account administration.
2. **Stock Reduction**: Stock reduction occurs exclusively upon confirming a sales challan. Draft challans do not lock physical inventory.
