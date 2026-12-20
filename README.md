<div align="center">

<img src="./assets/hero.svg" alt="Kamal Medical Store" width="100%"/>

<a href="https://github.com/princevaya/pharmacy_crm">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=20&pause=1200&color=14B8A6&center=true&vCenter=true&width=720&lines=Batch+%26+FEFO+inventory+that+never+sells+expired+stock;Doctor+prescription+upload+%2B+pharmacist+approval;Takeaway+or+~15+km+COD+delivery;Zero-trust+server-side+pricing+%26+GST" alt="Typing animation"/>
</a>

<br/>

![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Vite](https://img.shields.io/badge/Vite_6-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tests](https://img.shields.io/badge/tests-83_passing-14b8a6?style=for-the-badge)

**A full-stack MERN pharmacy storefront, batch/FEFO inventory system, prescription verification portal and order platform, built for Kamal Medical.**

[Repository](https://github.com/princevaya/pharmacy_crm) · Demo video: *(add your link here)*

</div>

---

## Quick Navigation

[The Problem](#-the-problem) · [Features](#-features) · [How It Works](#-how-it-works-in-60-seconds) · [Tech Stack](#-tech-stack) · [Architecture](#-architecture) · [Engineering Highlights](#-engineering-highlights) · [Setup](#-setup--installation) · [Run & Test](#-running--testing) · [API](#-api-overview) · [AI Workflow](#-ai-development-experience-code0) · [Limitations](#-known-limitations) · [Screenshots](#-screenshots)

---

## 🩺 The Problem

Local pharmacies often juggle spreadsheets and paper registers for stock, expiry dates, prescriptions and delivery orders. That leads to:

| Pain | Result |
| --- | --- |
| Expired batches stay listed | Customers can buy unsafe medicine |
| Two people check out at once | Stock gets oversold |
| Prescriptions checked by hand | Slow, error-prone approvals |

**Kamal Medical Store fixes all three** with batch-driven FEFO stock (using `Asia/Kolkata` expiry cutoffs), automatic stock and expiry alerts, secure private prescription handling, and server-authoritative checkout for **Takeaway** and **~15 km COD Delivery**.

---

## ⚙️ How It Works in 60 Seconds

### 1. Follow a request through the system

<img src="./assets/architecture.svg" alt="Animated architecture: client, API, MongoDB and private storage" width="100%"/>

### 2. See FEFO pick the right stock

Every medicine has **batches**, each with its own expiry date. When an order arrives, the system always uses the batch that expires **first**, and skips expired batches completely.

<img src="./assets/fefo.svg" alt="Animated FEFO stock deduction" width="100%"/>

### 3. Watch an order move from placed to delivered

<img src="./assets/order-lifecycle.svg" alt="Animated order lifecycle" width="100%"/>

### 4. The customer journey, step by step

```mermaid
flowchart LR
    A[Browse /shop] --> B[Add to cart]
    B --> C{Contains Rx medicine?}
    C -- Yes --> D[Upload prescription]
    C -- No --> E[Checkout]
    D --> E
    E --> F{Fulfilment}
    F -- Takeaway --> G[PACKED: ready for pickup]
    F -- Delivery --> H[COD within ~15 km]
    D -.-> I[Pharmacist approves in Admin Panel]
    I -.-> G
    I -.-> H
```

---

## ✨ Features

<details open>
<summary><b>🛍️ Customer Storefront</b></summary>

- **Auth & Account** (`/register`, `/login`, `/account`): HTTP-only JWT cookies, bcryptjs hashing, `tokenVersion` session invalidation on password change, profile management.
- **Catalogue** (`/shop`, `/products/:slug`): server-side search, category/brand/price filters, sorting (`popular`, `price-asc`, `price-desc`, `newest`), pagination, MRP discount badges, `Rx Required` indicators.
- **Cart** (`/cart`): persistent `localStorage` cart (`CartContext`) with live stock and price revalidation before checkout.
- **Checkout** (`/checkout`):
  - **Delivery** (within ~15 km, COD) or **Takeaway** (store pickup, ₹0 delivery fee).
  - Server-side `StoreSettings` enforcement (`codEnabled`, `storePickupEnabled`, `deliveryFee`, `freeDeliveryThreshold`, `minOrderValue`).
  - Inline prescription upload, required automatically for Rx-only medicines.
  - Duplicate-submit protection via the `Idempotency-Key` header.
- **Prescription Upload** (`/upload-prescription`): `JPEG`, `PNG`, `WEBP` or `PDF` up to 8 MB, choose Takeaway or Delivery, track verification status.
- **My Orders** (`/orders`, `/orders/:id`): order snapshots, pricing and GST breakdown, status timeline, **`PACKED — Ready for Takeaway Pickup`**, and self-service cancellation while `PENDING` (restores the exact original batch quantities).

</details>

<details open>
<summary><b>🧑‍⚕️ Admin & Medical Owner Panel</b></summary>

- **Orders** (`/admin/orders`): search by order #, name, email or phone; filter by status, payment and method; inspect FEFO `batchAllocations`; view linked prescriptions inline; update payment (`PENDING` → `PAID`); enforced transitions `PENDING → CONFIRMED → PROCESSING → PACKED → READY_FOR_DISPATCH → SHIPPED → DELIVERED / CANCELLED`.
- **Prescriptions** (`/admin/prescriptions`): view images and PDFs **inline**, see Delivery vs Takeaway, then `Approve`, `Request Info` or `Reject` with pharmacist notes.
- **Inventory** (`/admin/inventory`):
  - 8 KPI cards plus an **Alerts** tab: `OUT_OF_STOCK`, `LOW_STOCK`, `EXPIRED`, `EXPIRING_SOON`, `EXPIRING_MEDIUM`, with drill-down into filtered batches.
  - **Record Stock-In** modal with live search across 2,400+ products.
  - **Adjust Batch Stock** with two-step confirmation and `409 Conflict` optimistic concurrency (`expectedPreviousQuantity`).
  - Immutable **Transaction Ledger**: `STOCK_IN`, `STOCK_OUT`, `ADJUSTMENT`, `ORDER_DEDUCTION`, `ORDER_RESTORE`.
- **Products & Categories**: full CRUD, magic-byte validated image uploads, CSV bulk import with formula-injection neutralisation, soft archiving.
- **Store Settings** (`/admin/settings`): toggle COD / Store Pickup; set delivery fee, free-delivery threshold and minimum order value.

</details>

---

## 🧰 Tech Stack

| Layer | Tools |
| --- | --- |
| **Frontend** (`client/`) | React 19, TypeScript, Vite 6, Tailwind CSS v4, React Router v7, Axios, Lucide Icons, Vitest |
| **Backend** (`server/`) | Node.js, Express 4, TypeScript (ESM), MongoDB, Mongoose 8, Zod, bcryptjs, jsonwebtoken, Helmet, CORS, cookie-parser, express-rate-limit, Multer |
| **Quality** | Vitest, Supertest, strict `tsc --noEmit` on both `server/` and `client/` |

---

## 🏗️ Architecture

A feature-sliced backend (`model / schema / service / controller / routes`) paired with a feature-organised React frontend. All admin pages are lazy-loaded (`React.lazy` + `Suspense`), keeping the initial JS bundle at about **432 kB (~129 kB gzip)**.

<details>
<summary><b>📁 Project structure (click to expand)</b></summary>

```text
kamal_medical/
├── client/                        # React + Vite + TypeScript frontend
│   ├── src/
│   │   ├── components/            # Auth guards, MainLayout, ProductCard, admin UI
│   │   ├── context/               # AuthContext, CartContext
│   │   ├── hooks/                 # useAuth, useCart
│   │   ├── lib/                   # env, INR currency & Asia/Kolkata date formatting
│   │   ├── pages/                 # Customer & lazy-loaded Admin pages
│   │   ├── services/              # Typed Axios API modules
│   │   └── types/                 # DTO & domain types
│   └── tests/                     # Client Vitest tests (3)
├── server/                        # Express + Mongoose + TypeScript backend
│   ├── src/
│   │   ├── config/                # Zod-validated env, MongoDB connection
│   │   ├── middleware/            # errorHandler, notFoundHandler
│   │   ├── modules/
│   │   │   ├── auth/              # User model, JWT cookies, RBAC, rate limiting
│   │   │   ├── categories/        # CRUD, unique slugs, dependency guards
│   │   │   ├── products/          # CRUD, CSV import, public/admin DTOs
│   │   │   ├── uploads/           # Magic-byte validated image uploads
│   │   │   ├── inventory/         # Batches, ledger, alerts, FEFO & fenced restore
│   │   │   ├── orders/            # Checkout, customer & admin workflows
│   │   │   ├── prescriptions/     # Private storage & owner/admin streaming
│   │   │   └── settings/          # Singleton StoreSettings
│   │   └── routes/                # Central /api router
│   ├── scripts/                   # Idempotent 2,400-medicine seeder
│   └── tests/                     # Vitest + Supertest (12 files, 80 tests)
└── scripts/                       # Root dev runner (dev-mern.mjs)
```

</details>

---

## 🧠 Engineering Highlights

<details>
<summary><b>1. Concurrency-safe FEFO without multi-document transactions</b></summary>

<br/>

Standalone local MongoDB has no replica-set transactions. `deductFefoStockForOrder()` uses conditional atomic `ProductBatchModel.findOneAndUpdate` (`quantityAvailable >= take` **and** `expiryDate > IST cutoff`) with explicit multi-batch compensating rollbacks and `COMPENSATION_FAILED` surfacing.

</details>

<details>
<summary><b>2. Fenced, lease-based stock restoration (<code>orderRestorations</code>)</b></summary>

<br/>

Prevents double restoration on retries or concurrent cancellations. The batch `$inc` and an `IN_PROGRESS` ownership lease (`attemptId`, `leaseExpiresAt`) are combined in **one atomic update**. Expired leases can be taken over safely, finalisation and rollback are fenced on `attemptId`, and a partial unique index guards `ORDER_RESTORE` transactions.

</details>

<details>
<summary><b>3. Zero-trust pricing and private medical files</b></summary>

<br/>

- `POST /api/orders` rejects client-supplied prices and totals through `.strict()` Zod schemas; totals, inclusive GST and delivery fees all come from MongoDB.
- Prescriptions are validated by binary signature (JPEG/PNG/WEBP/PDF), stored outside `public/` in `server/storage/prescriptions/`, and streamed only after checking `userId === req.user.id || req.user.role === "ADMIN"`.

</details>

---

## 🚀 Setup & Installation

**Prerequisites:** Node.js 20+ and MongoDB 7+/8+ running at `mongodb://127.0.0.1:27017`.

**1. Install dependencies**
```powershell
npm run mern:install
```

**2. Configure environment variables**
```powershell
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
```
Generate strong secrets for `server/.env`:
```powershell
node -e "console.log('COOKIE_SECRET=' + require('crypto').randomBytes(32).toString('hex')); console.log('JWT_SECRET=' + require('crypto').randomBytes(32).toString('hex'));"
```
Make sure `server/.env` has `MONGODB_URI=mongodb://127.0.0.1:27017/kamal_medical_mern` and `client/.env` has `VITE_API_BASE_URL=/api`.

**3. (Optional) Seed 2,400 mock medicines across 12 categories**
```powershell
npm --prefix server run seed:mock
```

**4. Create an admin account**

No default admin is seeded, for security. Register at `/register`, then promote the user in MongoDB (`kamal_medical_mern` → `users`):
```javascript
db.users.updateOne({ email: "your-email@example.com" }, { $set: { role: "ADMIN" } })
```

---

## 🧪 Running & Testing

```powershell
npm run mern:dev        # Express backend (:5000) + Vite frontend (:5173)
npm run mern:test       # 12 server files / 80 tests + 1 client file / 3 tests = 83 tests
npm run mern:typecheck  # tsc --noEmit for server and client
npm run mern:build      # server tsc + client Vite split build
```

---

## 🔌 API Overview

<details>
<summary><b>Click to view all endpoints</b></summary>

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

</details>

---

## 🤖 AI Development Experience (Code0)

The **Code0 VS Code Extension** was used for architecture planning, security review, concurrency debugging and verification.

| Milestone | Task | How Code0 helped | Independent verification | Outcome |
| --- | --- | --- | --- | --- |
| **M3** Catalogue & DTO security | Design product/category modules with SKU/slug uniqueness and cost protection | Highlighted keeping `purchasePrice` out of public responses and isolating batch updates from catalog edits | Checked Mongoose indexes, `toPublicProductDto` vs `toAdminProductDto`, magic-byte upload tests in `server/tests/catalog.test.ts` | Clean module separation, 7 passing integration tests |
| **M5** Order foundation & legacy gap audit | Scope minimal `Order` and `StoreSettings` models without legacy flaws | Found missing ownership checks on order confirmation pages and Rx IDOR risks | Strict Zod schemas rejecting client prices; `403` cross-customer tests in `server/tests/orders-api.test.ts` | Secure customer-scoped order APIs |
| **M5.2** Restoration idempotency review | Audit `restoreOrderBatchStock()` for crash windows | Flagged double-restore risk if a batch is incremented before the unique `ORDER_RESTORE` insert, plus unchecked `matchedCount` | Atomic `findOneAndUpdate` with embedded `orderRestorations` marker, simulated post-crash recovery tests | Removed double-increment windows (M5.2.1) |
| **M5.2.1** Concurrency & fencing stress | Verify concurrent compensation vs ledger repair | Traced a race where a second request repaired the ledger while the first rolled back | `attemptId` + `leaseExpiresAt` leases, fenced takeover, real-MongoDB concurrency tests in `server/tests/inventory-order.test.ts` | All 17 FEFO, fencing and restoration tests pass |

---

## ⚠️ Known Limitations

- **Standalone MongoDB compensation:** multi-product orders and multi-batch FEFO use atomic per-document updates with compensating rollbacks, not replica-set ACID transactions.
- **Payments & notifications:** checkout supports `COD` (~15 km) and `STORE_PICKUP`; online payment gateways and email/WhatsApp notifications are intentionally deferred.
- **Frontend UI testing:** 80 backend integration/concurrency tests and 3 client utility tests; full React click-through testing is manual.

---

## 📸 Screenshots

> Add screenshots (or a GIF) of the pages below before submitting. Tip: record with ScreenToGif and save to `assets/` for an animated preview.

| Page | Screenshot |
| --- | --- |
| `/shop` | *(add image)* |
| `/checkout` | *(add image)* |
| `/upload-prescription` | *(add image)* |
| `/orders/:id` showing `PACKED` | *(add image)* |
| `/admin/inventory` Alerts | *(add image)* |
| `/admin/prescriptions` inline preview | *(add image)* |

---

<div align="center">

**Built with care by [Prince](https://github.com/princevaya)**

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0b1f2a,100:0f766e&height=100&section=footer" width="100%" alt="footer"/>

</div>
