# Multi-Tenant SaaS POS — Frontend

A modern, role-based Point-of-Sale (POS) web application built with **React 19**, **Vite 7**, **Redux Toolkit**, **Tailwind CSS v4**, and **Radix UI**. Designed as the frontend companion for the [Spring Boot Multi-Tenant POS Backend](https://github.com/dvijaykumarr/multi-tenant-pos-system), it provides dedicated operational portals for Platform Super Admins, Store Admins, Store Managers, Branch Managers, and Cashiers.

---

## Key Features

### 1. Multi-Role Portals & Access Routing
- **Super Admin (`/super-admin/*`):** Platform KPIs, store registration trends, store status distribution, pending store approval/blocking workflow, and store directory.
- **Store Admin & Store Manager (`/store/*`):** Store-wide sales overview, branch sales comparison, multi-branch/category/product/employee management, store alerts (inactive cashiers, low stock, refund spikes, no-sale branches), reports, and role-guarded store settings.
- **Branch Manager (`/branch/*`):** Branch dashboard & KPIs, order history, refund tracking, transactions, inventory management with **category-wise stock breakdown pills** & SKU/name search, employee management, customer directory, and analytics reports.
- **Cashier POS Terminal (`/cashier/*`):** High-speed product catalog & cart management, percentage/fixed discounts, order notes, hold/resume orders, customer lookup/creation, payment modal (Cash tender + change calculation, Card/UPI confirmation), printable & downloadable PDF Tax Invoices, Returns/Refunds with automatic returned-order tracking, and Shift Summary.

### 2. Core Engineering Highlights
- **Centralized API & Auth Handling:** Configured Axios client (`src/api/client.js`) with JWT Bearer injection (`src/utils/authStorage.js`), normalized API error extraction (`src/api/errors.js`), and automatic `401` session expiration redirect.
- **State Management:** Modular Redux Toolkit slices and async thunks (`src/Redux Toolkit/features/`) covering auth, users, stores, branches, categories, products, inventory, cart, orders, refunds, customers, employees, shift reports, and multi-tier analytics.
- **Data Visualization & Documents:** Interactive Recharts dashboards (daily/weekly/monthly revenue trends, payment mix donuts, category performance, cashier rankings) and client-side PDF/print Tax Invoices via `@react-pdf/renderer`.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Core** | React 19, Vite 7, React Router 7 |
| **State & Networking** | Redux Toolkit, React Redux, Axios |
| **UI & Styling** | Tailwind CSS v4, Radix UI Primitives, Lucide React, Sonner |
| **Forms & Validation** | React Hook Form, Formik, Yup, Zod |
| **Charts & PDF** | Recharts, `@react-pdf/renderer` |

---

## Project Structure

```text
pos-frontend-vite/
├── public/                     # Static assets & SVG previews
├── src/
│   ├── api/                    # Axios client & normalized error utilities
│   ├── components/             # Shared Radix/Tailwind UI & chart primitives
│   ├── pages/
│   │   ├── Auth / Landing      # Login, signup, landing, 404 pages
│   │   ├── onboarding/         # Multi-step store owner onboarding
│   │   ├── SuperAdminDashboard/# Platform admin dashboard & store moderation
│   │   ├── store/              # Store Admin & Store Manager portals
│   │   ├── Branch Manager/     # Branch operations, inventory & reports
│   │   └── cashier/            # POS terminal, payment, invoice, returns & shifts
│   ├── Redux Toolkit/          # Store config, slices & async thunks
│   ├── routes/                 # Role-based route trees
│   ├── utils/                  # Auth storage, formatting, PDF/helper utilities
│   └── App.jsx                 # Root role-aware router & session hydration
├── .env.example                # Backend API URL template
├── package.json
└── vite.config.js
```

---

## Role Routes Overview

| Role | Base Path | Key Pages |
| :--- | :--- | :--- |
| `ROLE_ADMIN` | `/super-admin` | `dashboard`, `stores`, `requests`, `subscriptions`, `settings` |
| `ROLE_STORE_ADMIN` / `ROLE_STORE_MANAGER` | `/store` | `dashboard`, `branches`, `categories`, `products`, `employees`, `sales`, `reports`, `alerts`, `settings` *(plus `stores` & `upgrade` for Store Admin)* |
| `ROLE_BRANCH_MANAGER` | `/branch` | `dashboard`, `orders`, `refunds`, `transactions`, `inventory`, `employees`, `customers`, `reports`, `settings` |
| `ROLE_BRANCH_CASHIER` | `/cashier` | `/` (POS Terminal), `orders`, `returns`, `customers`, `shift-summary` |

---

## Getting Started

### Prerequisites
- **Node.js** `>= 18` and **npm**
- Running instance of the Spring Boot backend ([multi-tenant-pos-system](https://github.com/dvijaykumarr/multi-tenant-pos-system)) on `http://localhost:5000`

### Installation & Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/dvijaykumarr/pos-frontend.git
   cd pos-frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Update `.env` if your backend runs on a different host/port:
   ```env
   VITE_API_BASE_URL=http://localhost:5000
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:5173`.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts Vite development server with HMR (`localhost:5173`) |
| `npm run build` | Builds optimized production bundle into `dist/` |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs ESLint across the codebase |

---

## Related Repository

- **Backend API (Java / Spring Boot / MySQL):** [dvijaykumarr/multi-tenant-pos-system](https://github.com/dvijaykumarr/multi-tenant-pos-system)
