# Kamal Medical Store – MERN Pharmacy, FEFO Inventory & Order Platform

A full-stack **MERN (MongoDB, Express.js, React, Node.js, TypeScript)** e-commerce pharmacy storefront, batch/FEFO inventory management system, doctor prescription verification portal, and order fulfillment platform built for **Kamal Medical**.

- **GitHub Repository:** `<your-public-github-repo-url>` *(Branch: `main`)*
- **Demo / Video Walkthrough:** *(Add your screen-recording link here)*

---

## Table of Contents
1. [Problem Statement & Solution](#problem-statement--solution)
2. [Features & Functionality](#features--functionality)
3. [Technologies Used](#technologies-used)
4. [Application Architecture](#application-architecture)
5. [Engineering & Problem-Solving Highlights](#engineering--problem-solving-highlights)
6. [Setup & Installation Instructions](#setup--installation-instructions)
7. [Running & Testing the Application](#running--testing-the-application)
8. [API Overview](#api-overview)
9. [AI Development Experience (Code0 VS Code Extension)](#ai-development-experience-code0-vs-code-extension)
10. [Known Limitations](#known-limitations)
11. [Screenshots](#screenshots)

---

## Problem Statement & Solution

Local pharmacies frequently struggle with disconnected spreadsheets or manual registers for medicine stock, batch expiry dates, doctor prescriptions, and local delivery/takeaway orders. This causes expired batches to remain listed, inventory overselling under concurrent checkouts, and slow prescription verification.

**Kamal Medical Store** solves this with:
- **Batch-driven FEFO (First-Expired, First-Out) inventory** using `Asia/Kolkata` (IST) business-day expiry cutoffs.
- **Automated stock & expiry alerts** (`OUT_OF_STOCK`, `LOW_STOCK`, `EXPIRED`, `EXPIRING_SOON`, `EXPIRING_MEDIUM`).
- **Secure doctor prescription uploads** with private disk storage and **inline** pharmacist preview/approval in the Admin Panel.
- **Takeaway (`PACKED`) & ~15 km Local Delivery (`COD`) checkout** with server-authoritative pricing, GST extraction, and stock restoration on cancellation.

---

## Features & Functionality

### Customer Storefront & Workflows
- **Authentication & Account (`/register`, `/login`, `/account`):** HTTP-only JWT cookie authentication, bcryptjs password hashing, `tokenVersion` session invalidation on password change, and profile management.
- **Catalogue Browsing (`/shop`, `/products/:slug`):** Server-side search, category/brand/price filtering, sorting (`popular`, `price-asc`, `price-desc`, `newest`), pagination, MRP discount badges, and `Rx Required` indicators.
- **Shopping Cart (`/cart`):** Persistent `localStorage` cart (`CartContext`) with live stock/price revalidation against the backend before checkout.
- **Checkout (`/checkout`):**
  - Fulfillment options: **Delivery (within ~15 km radius — COD)** or **Takeaway (Store Pickup, ₹0 delivery fee)**.
  - Server-side `StoreSettings` enforcement (`codEnabled`, `storePickupEnabled`, `deliveryFee`, `freeDeliveryThreshold`, `minOrderValue`).
  - Inline **Doctor Prescription** upload (required automatically when cart contains Rx-only medicines).
  - Duplicate-submission protection (`Idempotency-Key` header).
- **Doctor Prescription Upload (`/upload-prescription`):** Upload `JPEG`, `PNG`, `WEBP`, or `PDF` prescriptions (up to 8 MB), select Takeaway or ~15 km Delivery, and track pharmacist verification status.
- **My Orders (`/orders`, `/orders/:id`):** View order snapshots, pricing/GST breakdown, status history timeline, **`PACKED — Ready for Takeaway Pickup`** status, and self-service cancellation while `PENDING` (restoring exact original batch quantities).

### Admin & Medical Owner Panel
- **Admin Orders (`/admin/orders`, `/admin/orders/:id`):** Search by order #, customer name/email/phone; filter by order status, payment status, and method; inspect FEFO `batchAllocations`; view linked prescriptions inline; update payment status (`PENDING` → `PAID`) and enforce valid order transitions (`PENDING` → `CONFIRMED` → `PROCESSING` → `PACKED` → `READY_FOR_DISPATCH` → `SHIPPED` → `DELIVERED` / `CANCELLED`).
- **Admin Prescriptions (`/admin/prescriptions`):** View customer-uploaded prescription images and PDFs **inline** directly in the dashboard, see Delivery (~15 km) vs. Takeaway details, and `Approve`, `Request Info`, or `Reject` with pharmacist notes.
- **Admin Inventory (`/admin/inventory`):**
  - 8 exact KPI summary cards + `Alerts` tab (`OUT_OF_STOCK`, `LOW_STOCK`, `EXPIRED`, `EXPIRING_SOON`, `EXPIRING_MEDIUM`) with direct drill-down into filtered batches.
  - **Record Stock-In** modal with live medicine search across 2,400+ products.
  - **Adjust Batch Stock** modal with two-step confirmation and `409 Conflict` optimistic concurrency protection (`expectedPreviousQuantity`).
  - Immutable **Transaction Ledger** (`STOCK_IN`, `STOCK_OUT`, `ADJUSTMENT`, `ORDER_DEDUCTION`, `ORDER_RESTORE`).
- **Admin Products & Categories (`/admin/products`, `/admin/categories`):** Full CRUD, magic-byte validated image uploads, CSV bulk import with formula-injection neutralization, and soft archiving.
- **Admin Store Settings (`/admin/settings`):** Toggle COD/Store Pickup and configure delivery fee, free delivery threshold, and minimum order value.

---

## Technologies Used

- **Frontend (`client/`):** React 19, TypeScript, Vite 6, Tailwind CSS v4, React Router v7, Axios, Lucide Icons, Vitest
- **Backend (`server/`):** Node.js, Express 4, TypeScript (ESM), MongoDB, Mongoose 8, Zod, bcryptjs, jsonwebtoken, Helmet, CORS, cookie-parser, express-rate-limit, Multer
- **Testing & Quality:** Vitest, Supertest, strict `tsc --noEmit` across both `server/` and `client/`

---

## Application Architecture

Feature-sliced modular backend (`model` / `schema` / `service` / `controller` / `routes`) paired with a feature-organized React frontend with route-level code splitting (`React.lazy` + `Suspense` for all admin pages, keeping the main initial JS bundle at ~432 kB / ~129 kB gzip).

```text
kamal_medical/
├── client/                        # React + Vite + TypeScript frontend
│   ├── src/
│   │   ├── components/            # Auth guards, MainLayout, ProductCard, admin inventory/catalog UI
│   │   ├── context/               # AuthContext, CartContext
│   │   ├── hooks/                 # useAuth, useCart
│   │   ├── lib/                   # env, INR currency & Asia/Kolkata date formatting
│   │   ├── pages/                 # Customer & lazy-loaded Admin pages
│   │   ├── services/              # Typed Axios API modules
│   │   └── types/                 # TypeScript DTO & domain types
│   └── tests/                     # Client Vitest unit tests (3 tests)
├── server/                        # Express + Mongoose + TypeScript backend
│   ├── src/
│   │   ├── config/                # Zod-validated env, MongoDB connection
│   │   ├── middleware/            # Centralized errorHandler, 404 notFoundHandler
│   │   ├── modules/
│   │   │   ├── auth/              # User model, HTTP-only JWT cookies, RBAC, rate limiting
│   │   │   ├── categories/        # Category CRUD, unique slug generation, dependency guards
│   │   │   ├── products/          # Product CRUD, CSV import, public/admin DTO serializers
│   │   │   ├── uploads/           # Magic-byte validated public product image uploads
│   │   │   ├── inventory/         # Batches, transactions, alerts, FEFO & fenced restoration
│   │   │   ├── orders/            # Order model, checkout, customer & admin workflows
│   │   │   ├── prescriptions/     # Private prescription storage & owner/admin file streaming
│   │   │   └── settings/          # Singleton StoreSettings model & APIs
│   │   └── routes/                # Central /api router
│   ├── scripts/                   # Idempotent 2,400-medicine mock catalog seeder
│   └── tests/                     # Vitest + Supertest integration suites (12 files, 80 tests)
└── scripts/                       # Root MERN dev runner (dev-mern.mjs)
```

---

## Engineering & Problem-Solving Highlights

1. **Concurrency-Safe FEFO Deduction Without Multi-Document ACID Transactions:**
   - Standalone local MongoDB does not assume replica-set transactions. `deductFefoStockForOrder()` uses conditional atomic `ProductBatchModel.findOneAndUpdate` (`quantityAvailable >= take` and `expiryDate > IST cutoff`) paired with explicit multi-batch compensating rollbacks and `COMPENSATION_FAILED` surfacing.
2. **Fenced Lease-Based Order Stock Restoration (`orderRestorations`):**
   - Prevents double restoration on retries or concurrent cancellations by combining the batch `$inc` and an `IN_PROGRESS` ownership lease (`attemptId`, `leaseExpiresAt`) into one atomic MongoDB update, allowing expired-lease takeover without double-incrementing, fencing finalization/rollback on `attemptId`, and enforcing a partial unique index on `ORDER_RESTORE` transactions.
3. **Zero-Trust Server Pricing & Private Medical File Storage:**
   - `POST /api/orders` rejects client-supplied prices/totals via `.strict()` Zod schemas and computes all totals, inclusive GST, and delivery fees from MongoDB.
   - Doctor prescriptions are validated by binary file signatures (JPEG/PNG/WEBP/PDF), saved outside `public/` in `server/storage/prescriptions/`, and streamed only after verifying `userId === req.user.id || req.user.role === "ADMIN"`.

---

## Setup & Installation Instructions

### Prerequisites
- **Node.js 20+**
- **MongoDB 7+ / 8+** running locally (`mongodb://127.0.0.1:27017`)

### 1. Install Dependencies
```powershell
npm run mern:install
```

### 2. Configure Environment Variables
```powershell
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
```
Generate strong secrets for `COOKIE_SECRET` and `JWT_SECRET` in `server/.env`:
```powershell
node -e "console.log('COOKIE_SECRET=' + require('crypto').randomBytes(32).toString('hex')); console.log('JWT_SECRET=' + require('crypto').randomBytes(32).toString('hex'));"
```
Ensure `server/.env` points to `MONGODB_URI=mongodb://127.0.0.1:27017/kamal_medical_mern` and `client/.env` has `VITE_API_BASE_URL=/api`.

### 3. (Optional) Seed 2,400 Mock Medicines Across 12 Categories
```powershell
npm --prefix server run seed:mock
```

### 4. Create an Admin Account
No default admin credentials are seeded for security. Register an account via `/register`, then promote it in MongoDB (`kamal_medical_mern` → `users`):
```javascript
db.users.updateOne({ email: "your-email@example.com" }, { $set: { role: "ADMIN" } })
```

---

## Running & Testing the Application

```powershell
# Start both Express backend (:5000) and Vite React frontend (:5173)
npm run mern:dev

# Run all automated tests (12 server files / 80 tests + 1 client file / 3 tests = 83 tests)
npm run mern:test

# Typecheck server and client
npm run mern:typecheck

# Build production bundles (server tsc + client Vite split build)
npm run mern:build
```

---

## API Overview

| Domain | Endpoints | Access |
| --- | --- | --- |
| **Health** | `GET /api/health` | Public |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PATCH /api/auth/profile`, `POST /api/auth/change-password` | Public / Auth |
| **Categories** | `GET /api/categories`, `POST /api/categories`, `PATCH /api/categories/:id`, `DELETE /api/categories/:id` | Public read / Admin write |
| **Products** | `GET /api/products`, `GET /api/products/slug/:slug`, `GET /api/products/:id`, `POST /api/products`, `PATCH /api/products/:id`, `DELETE /api/products/:id`, `POST /api/products/import` | Public read / Admin write |
| **Uploads** | `POST /api/uploads/image` | Admin |
| **Inventory** | `GET /api/admin/inventory`, `GET /api/admin/inventory/alerts`, `GET /api/admin/inventory/batches`, `POST /api/admin/inventory/batches`, `PATCH /api/admin/inventory/batches/:id/adjust`, `GET /api/admin/inventory/transactions` | Admin |
| **Orders** | `POST /api/orders`, `GET /api/orders`, `GET /api/orders/:id`, `POST /api/orders/:id/cancel` | Customer (own orders) |
| **Prescriptions** | `POST /api/prescriptions`, `GET /api/prescriptions`, `GET /api/prescriptions/:id/file` | Owner / Admin |
| **Admin Orders** | `GET /api/admin/orders`, `GET /api/admin/orders/:id`, `PATCH /api/admin/orders/:id/status` | Admin |
| **Admin Prescriptions** | `GET /api/admin/prescriptions`, `PATCH /api/admin/prescriptions/:id` | Admin |
| **Store Settings** | `GET /api/settings`, `GET /api/admin/settings`, `PATCH /api/admin/settings` | Public read / Admin write |

---

## AI Development Experience (Code0 VS Code Extension)

During development, the **Code0 VS Code Extension** was used across architecture planning, security review, concurrency debugging, and verification:

1. **M3 Product Catalogue Architecture & DTO Security:**
   - *Task:* Design the MERN product and category modules with SKU/slug uniqueness and cost protection.
   - *How Code0 Helped:* Analyzed schema relationships and highlighted keeping `purchasePrice` out of public responses and isolating batch stock updates from catalog edits.
   - *Independent Verification:* Verified Mongoose indexes, `toPublicProductDto` vs. `toAdminProductDto` field stripping, and magic-byte upload tests in `server/tests/catalog.test.ts`.
   - *Outcome:* Clean separation of `categories`, `products`, and `uploads` modules with 7 passing integration tests.
2. **M5 Order Foundation & Legacy Gap Audit:**
   - *Task:* Scope minimal `Order` and `StoreSettings` models without importing legacy security flaws.
   - *How Code0 Helped:* Identified missing ownership checks on unauthenticated order confirmation pages and Rx IDOR risks in legacy logic.
   - *Independent Verification:* Wrote strict Zod schemas rejecting client-supplied prices/totals and tested ownership guards (`403` for cross-customer access) in `server/tests/orders-api.test.ts`.
   - *Outcome:* Secure customer-scoped order APIs and singleton `StoreSettings`.
3. **M5.2 Restoration Idempotency Code Review:**
   - *Task:* Audit `restoreOrderBatchStock()` for crash windows between stock increments and ledger writes.
   - *How Code0 Helped:* Flagged that incrementing a batch before inserting the `ORDER_RESTORE` unique record could allow double restoration on a process crash/retry, plus unchecked `matchedCount` during rollback.
   - *Independent Verification:* Implemented an atomic `ProductBatchModel.findOneAndUpdate` combining `$inc` with an embedded `orderRestorations` marker and added simulated post-crash recovery tests.
   - *Outcome:* Eliminated double-increment crash windows in M5.2.1.
4. **M5.2.1 Concurrency & Fencing Stress Review:**
   - *Task:* Verify concurrent compensation vs. ledger repair in `restoreOrderBatchStock()`.
   - *How Code0 Helped:* Traced a race where a second request could repair an `ORDER_RESTORE` ledger entry while the first request rolled back its batch increment.
   - *Independent Verification:* Added `attemptId` + `leaseExpiresAt` ownership leases, fenced expired-lease takeover, post-loop finalization, and `attemptId`-fenced rollback, verified with real MongoDB concurrency tests in `server/tests/inventory-order.test.ts`.
   - *Outcome:* All 17 FEFO deduction, fencing, and restoration tests pass cleanly.

---

## Known Limitations

- **Standalone MongoDB Compensation:** Multi-product order creation and multi-batch FEFO deduction/restoration use atomic per-document updates with compensating rollbacks rather than MongoDB replica-set ACID transactions.
- **Payment Gateway & Notifications:** Checkout supports `COD` (~15 km delivery) and `STORE_PICKUP` (Takeaway); online payment gateways and automated email/WhatsApp notifications are intentionally deferred.
- **Frontend UI Testing:** Automated tests cover 80 backend integration/concurrency cases and 3 client utility cases; full interactive React DOM click-through testing is manual.

---

## Screenshots

*(Add screenshots of `/shop`, `/checkout`, `/upload-prescription`, `/orders/:id` showing `PACKED`, `/admin/inventory` Alerts, and `/admin/prescriptions` inline preview here before submitting.)*
