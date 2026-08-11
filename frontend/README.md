# Fundsroom ERP & CRM - Frontend Portal

A state-of-the-art, high-performance web application built with React, TypeScript, Vite, and custom CSS Glassmorphism design tokens. Designed specifically for Fundsroom ERP & CRM operations, providing wholesale stock management, lead tracking, sales challan creation, and instant PDF invoice export.

---

## ✨ Features & Modules

- **Operational Dashboard**: Real-time business KPIs, total revenue, inventory stock warnings, and quick action shortcuts.
- **Customer CRM**: Lead pipeline management, follow-up scheduling, notes history, and client details.
- **Products Catalog**: Inventory master lists, SKU tracking, wholesale pricing, location mapping, and low-stock indicators.
- **Stock Movement Audit Logs**: Detailed IN/OUT warehouse transaction history with auto-logging.
- **Sales Challans & PDF Generator**: Multi-item sales order creation, stock validation, confirmation workflows, and 1-click PDF invoice downloading.
- **User Roles & Security**: Dynamic UI rendering based on active staff role (`Admin`, `Sales`, `Warehouse`, `Accounts`).
- **Interactive UI System**: Integrated custom Toast notification system, modal confirmation dialogs, fixed sidebar layout, and client-side pagination.

---

## 🎨 Design System

- **Styling**: Pure, modular Vanilla CSS with curated dark-mode glassmorphism design tokens (no heavy external utility frameworks).
- **Typography**: Google Fonts - *Plus Jakarta Sans*
- **Icons**: Lucide React Icons
- **PDF Export**: Html2Canvas & jsPDF client-side generation

---

## 📁 Project Structure

```
frontend/
├── src/
│   ├── assets/          # Static assets & images
│   ├── components/      # Reusable UI components (Sidebar, Navbar, Modal, StatCard, Pagination, Layout)
│   ├── context/         # React Contexts (AuthContext for user state, ToastContext for alerts/confirms)
│   ├── pages/           # Page views (Dashboard, Customers, CustomerDetail, Products, Inventory, Challans, CreateChallan, Users, Login)
│   ├── services/        # Axios API client with bearer token request interceptors
│   ├── utils/           # Helper utilities & client-side PDF export
│   ├── App.tsx          # Application router & routes configuration
│   ├── main.tsx         # React root mounting
│   └── index.css        # Global CSS design system tokens & layout styles
├── package.json
└── vite.config.ts
```

---

## 🛠️ Installation & Setup

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Run Frontend Development Server**:
   ```bash
   npm run dev
   ```
   *The application will open at `http://localhost:5173`.*

3. **Build for Production**:
   ```bash
   npm run build
   ```

---

## 🔑 Quick Login Demo Accounts

On the login page (`/login`), use the **1-Click Demo Account** buttons to instantly test role-based permissions:

- 🔑 **Admin**: Full access to all 6 modules and administration actions.
- 💼 **Sales**: Dashboard, Customer CRM, Products Catalog, and Sales Challans creation.
- 📦 **Warehouse**: Dashboard, Products Catalog, Stock Movements, and Sales Challans dispatch confirmation.
- 📊 **Accounts**: Dashboard, Customer CRM, Products Catalog, and Sales Challans invoices.
