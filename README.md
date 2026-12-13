# Suraksha - Packaged Drinking Water Business Website & Management System

> **A Premium, Modern, Full-Stack Web Application for Water Bottling & Distribution Operations**

Suraksha provides two integrated systems in a single cohesive platform:
1. **Public Business Website**: Premium customer-facing digital presence communicating water purity, multi-stage RO/UV filtration, product sizes (250ml, 500ml, 1L, 2L, 5L, 20L jar), manufacturing cleanrooms, and interactive commercial quotation enquiries.
2. **Private Admin & Staff Management Portal**: Enterprise ERP portal for managing sales billing, dedicated vehicle/driver dispatch tracking, real-time inventory deduction, customer account balances, payment collections, staff roles, and analytics reports.

---

## Demonstration Credentials (Prototype Preview)

The private management portal is located at route: **`/admin/login`**.

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@suraksha.com` | `admin123` | Full enterprise access: manage staff, products, pricing, stock, dispatches, billing, reports, and system settings. |
| **Staff** | `staff@suraksha.com` | `staff123` | Operations access: billing, dispatches, record payments, view stock, add customers, view transactions. |

> **Note**: A 1-click **"Quick Fill"** button is integrated right into the login interface for seamless demonstration.

---

## Key Features

### 1. Public Business Website
- **Modern Ocean-Themed Aesthetics**: Deep ocean blues (`#0c4a6e`, `#082f49`), vibrant cyan accents (`#22d3ee`), clean Inter/Poppins typography, and micro-animations.
- **Home Page**: Hero showcase with water bottle imagery, headline *"Pure Water. Trusted Quality. Every Drop Matters."*, 6-phase purification process, fleet logistics information, demo customer testimonials, and contact CTAs.
- **About Us**: Mission & vision, 6-phase purification cycle (RO, Sand filtration, UV, Ozonization, Cleanroom bottling), and compliance verification placeholders.
- **Product Catalog**: Configurable product cards for:
  - 250 ML Pocket Bottle (Events, airlines, banquets)
  - 500 ML Daily Bottle (Commute, active fitness)
  - 1 Litre Prime Bottle (Dining, retail counters)
  - 2 Litre Family Pack (Travel, long journeys)
  - 5 Litre Pantry Can (Residential kitchens, clinics)
  - 20 Litre Dispenser Jar (Offices, residential towers)
- **Interactive Enquiry Modal**: Visitors can submit supply enquiries for any bottle size or bulk volume with instant feedback.
- **Contact & Quotation Desk**: Bulk delivery request form, phone & email placeholders, WhatsApp chat button, and interactive GPS location preview.

### 2. Private Admin & Staff Management Portal
- **Role-Based Access Control (RBAC)**: Distinguishes Admin from Staff roles with JWT authentication and protected routes.
- **Executive Operations Dashboard**: Summary metrics (Sales Today, Orders Today, Units Dispatched, Available Stock, Pending Payments, Total Customers), Recharts visualizations (Monthly Revenue vs Collections, Product Breakdown Donut Chart), and activity feeds.
- **Product Management**: SKU generation, bottle size configurations, selling prices, unit cost prices, stock thresholds, and status toggles.
- **Customer Directory & Accounts**: Customer types (Retailer, Wholesaler, Distributor, Individual), credit limits, and full transaction history modal (all bills, dispatches, and payments per customer).
- **Sales Billing & Invoice Generator**:
  - Select customer or add new
  - Multi-item dynamic selection with auto-price fetching
  - Subtotal, discounts, and configurable GST calculation
  - Payment recording (Paid, Partially Paid, Unpaid)
  - **Professional Printable Invoice**: Clean invoice layout with company logo, tax details, itemization, and `window.print()` print CSS.
  - **PDF Invoice Download**: 1-click PDF download generated client-side via jsPDF.
- **Dispatch Management (CORE Feature)**:
  - Tracks water bottles sent to each customer with vehicle and driver assignments.
  - **Real-Time Stock Deduction**: Automatically decreases product stock upon confirmation.
  - **Strict Stock Validation**: Prevents dispatching more than current available plant stock.
  - Logs complete dispatch history with partial dispatch tracking (Ordered vs Dispatched vs Remaining).
- **Inventory Management**:
  - Tracks stock separately for each bottle SKU (250 ML, 500 ML, 1L, 2L, 5L, 20L Jar).
  - Production Stock-In modal for adding new bottling batches.
  - Audit trail logging every movement (Production, Dispatch, Adjustment) with previous stock, change quantity, and new stock.
  - Low-stock visual thresholds and warnings.
- **Payment & Collections Ledger**:
  - Accepts Cash, UPI, Bank Transfer (NEFT/RTGS), and Cheques.
  - Automatically reconciles invoice balance and customer outstanding ledger.
  - Printable official payment receipt slips.
- **Business Intelligence & Reports**:
  - Distinguishes billed sales from cash collections and physical dispatches.
  - Product-wise volume matrix, customer purchasing ranks, and monthly trends.
  - 1-click **Export to CSV** for products, invoices, and dispatches.
- **Staff Management (Admin Only)**:
  - Add staff accounts, set roles, and toggle active/inactive access.
- **System Settings (Admin Only)**:
  - Plant profile, GSTIN, invoice/dispatch prefixes, and customer bank/UPI coordinates.

---

## Tech Stack

- **Frontend**:
  - React 18
  - Vite 6
  - Tailwind CSS 3
  - React Router DOM 6
  - Lucide React (Icons)
  - Recharts (Charts)
  - jsPDF & jsPDF-AutoTable (PDF Generation)
- **Backend**:
  - Node.js & Express.js
  - JSON Web Tokens (JWT) & bcryptjs
  - Mongoose & MongoDB (with built-in high-performance persistent fallback store if MongoDB server is offline)
  - CORS, REST API endpoints

---

## Project Structure

```
water-bottle-business/
├── backend/
│   ├── src/
│   │   ├── config/          # Database configuration (MongoDB / Store)
│   │   ├── controllers/     # Auth, Products, Customers, Billing, Dispatch, Inventory, Reports, Staff
│   │   ├── data/            # Initial demo seed data & persistent store
│   │   ├── middleware/      # JWT authentication and RBAC authorization
│   │   ├── models/          # Mongoose models for User, Product, Customer, Invoice, Dispatch, etc.
│   │   ├── routes/          # Express REST API routes
│   │   ├── services/        # Store engine with real-time stock deduction & validation
│   │   └── server.js        # Express HTTP server setup
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Navbar, Footer, Sidebar, EnquiryModal, etc.
│   │   ├── context/         # AuthContext & BusinessContext with toast alerts
│   │   ├── layouts/         # PublicLayout & AdminLayout
│   │   ├── pages/
│   │   │   ├── public/      # Home, About, Products, Contact
│   │   │   ├── auth/        # Login (with quick-fill demo buttons)
│   │   │   └── admin/       # Dashboard, Products, Inventory, Customers, Billing, Dispatch, Payments, Reports, Staff, Settings
│   │   ├── services/        # Frontend API client
│   │   ├── utils/           # Formatters (currency, dates, badges)
│   │   ├── App.jsx          # Route declarations
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
├── .env.example
└── README.md
```

---

## Setup & Execution Instructions

### 1. Prerequisites
- **Node.js** v18+ (tested on Node v24.16.0)
- **npm** v9+

### 2. Start the Backend API Server
In a terminal, run:
```powershell
cd backend
npm install
npm start
```
The backend API server will start on **`http://localhost:5000`**.

### 3. Start the Frontend Development Server
In a second terminal, run:
```powershell
cd frontend
npm install
npm run dev
```
The frontend application will start on **`http://localhost:5173`**.

Open your browser to:
- **Public Business Website**: `http://localhost:5173/`
- **Private Staff / Admin Portal**: `http://localhost:5173/admin/login`

---

## Demonstration Data Disclaimer
All figures, customer names, transactions, and company details presented in the prototype are simulated demonstration records for presentation purposes.
