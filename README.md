# Violet — Full-Stack E-Commerce Storefront & Admin Console

**Violet** is a full-stack e-commerce application built with **Next.js App Router**, **TypeScript**, **MongoDB / Mongoose**, **NextAuth.js v5**, **Zustand**, **React Hook Form**, **Zod**, and **Tailwind CSS v4**. It supports guest shopping with persistent local carts, seamless database cart/wishlist merging on login, Cash on Delivery (COD) checkout, a role-guarded 9-status order & return workflow, verified-purchase reviews, and an aggregation-backed admin operations dashboard.

---

## Tech Stack

- **Framework & UI:** Next.js 16 (`App Router`), React 19, TypeScript 5, Tailwind CSS v4, Google Fonts (`Plus Jakarta Sans` & `Fraunces`)
- **Database & ODM:** MongoDB & Mongoose 9
- **Authentication & Security:** NextAuth.js v5 (`Credentials` provider + JWT sessions), `bcryptjs`, route proxy + server layout/API role checks
- **State, Forms & Validation:** Zustand (`persist` middleware for cart & wishlist), React Hook Form + `@hookform/resolvers`, Zod 4

---

## Key Features

### Storefront (`/`)
- **Home & Discovery:** Hero showcase, department tiles (`Shop by Category`), Featured Products, and New Arrivals.
- **Catalog & Filtering (`/products`):** Grid view with URL-synced sidebar filters (search, category, subcategory, brand, min/max price), sorting (`newest`, `price-asc`, `price-desc`, `rating`), and pagination.
- **Categories (`/categories`, `/categories/[...slug]`):** Dynamic department and subcategory pages pre-rendered with SSG + ISR.
- **Product Details (`/products/[id]`):** Multi-image gallery switcher, stock status (disables checkout/add when out of stock), variant selector, quantity clamping, wishlist toggle, customer reviews, and related products.
- **Rendering & Revalidation:**
  - **Static:** `/about`, `/contact`, `/terms`
  - **ISR (60s):** `/`, `/products`, `/categories`
  - **SSG + ISR (60s):** `/products/[id]`, `/categories/[...slug]`
  - **Client-Side Store:** `/cart`
  - **Dynamic (Session/Role):** `/checkout`, `/orders`, `/orders/[id]`, `/wishlist`, `/profile`, `/admin/*`
  - Storefront and order pages automatically revalidate via `revalidatePath` and `revalidateTag` when products, reviews, or order statuses change.

### Cart, Wishlist & COD Checkout
- **Guest & Auth Cart Sync:** Guest carts persist in `localStorage`. On sign-in, local cart items are merged into MongoDB (`PUT /api/cart`)—summing matching `productId + variant` quantities capped at available stock, appending new items, and dropping inactive/removed items. Every authenticated cart update syncs directly to MongoDB; sign-out clears local storage while keeping DB carts saved.
- **Wishlist (`/wishlist`):** Zustand-backed product IDs with DB synchronization (`PUT /api/wishlist`).
- **Checkout (`/checkout`):** React Hook Form + Zod validated shipping form supporting Cash on Delivery (`COD`). Server Actions verify authentication, read items from the DB cart, validate live product prices and stock, create the `PENDING` order, decrement product stock, clear the user's cart, and redirect to `/orders/[id]/success`.

### Order Status Workflow & Verified Reviews
- **9-Status State Machine (`src/lib/order-status.ts`):**
  - `PENDING`, `CONFIRMED`, `SHIPPED`, `DELIVERED`, `CANCELLED`, `REJECTED`, `RETURN_REQUESTED`, `RETURNED`, `RETURN_REJECTED`
  - Shared transition map enforces allowed transitions and actor roles (`ADMIN` vs `USER`) on both the server and UI.
  - Uses conditional atomic updates (`Order.findOneAndUpdate({ _id, status: currentStatus }, ..., { returnDocument: "after" })`) to prevent race conditions.
  - Requires short reasons & confirmation for cancelling, rejecting, requesting returns, approving returns, and rejecting returns.
  - Records `deliveredAt` on delivery and enforces a **7-day return window**; automatically restores product stock on `CANCELLED`, `REJECTED`, and `RETURNED`, and logs every change in `statusHistory`.
- **Verified Purchase Reviews:** Only users with a `DELIVERED` order for a product can review it (`1` review per user per product, editable and deletable by the author or deleted by admins). Displays a **Verified Purchase** badge and recalculates product average rating and `reviewCount` via MongoDB aggregation.

### Admin Console (`/admin`)
- **Dashboard (`/admin`):** Server-side MongoDB aggregations (`$group`, `$facet`, `countDocuments`) for Today / Yesterday / This Week / Last Week / This Month / All-Time Net revenue, order status breakdown cards, 7-day revenue bar chart, low-stock alerts (`stock <= 5`), top-selling products, and recent orders table.
- **COD Revenue Ledger:** Records `RevenueEntry` (`SALE` `+order.total` on `DELIVERED`, `REFUND` `-order.total` on `RETURNED`). `PENDING`, `CONFIRMED`, `SHIPPED`, `CANCELLED`, and `REJECTED` orders never inflate revenue.
- **Orders (`/admin/orders`, `/admin/orders/[id]`):** Opens on `PENDING` by default, with status tabs, search by order number or customer email/name, pagination, customer/shipping breakdown, allowed transition action buttons, and audit timeline.
- **Products (`/admin/products`, `/new`, `/[id]/edit`):** Searchable/filterable table, React Hook Form + Zod + Server Action forms (with `.bind(null, id)` for edits), image URL & variant managers, and order-aware delete (soft-archives `isActive: false` if ordered to preserve history, or hard-deletes unused items).
- **Users & Reviews (`/admin/users`, `/admin/reviews`):** User table with aggregated order counts and total spend; review moderation with rating recalculation on deletion.

---

## Project Structure

```text
src/
├── actions/          # Next.js Server Actions (auth, cart, orders, products, reviews)
├── app/
│   ├── (account)/    # Protected customer routes (/checkout, /orders, /profile, /wishlist)
│   ├── (auth)/       # /login, /register
│   ├── (store)/      # Storefront routes (/, /products, /categories, /cart, static pages)
│   ├── admin/        # Protected admin console (/admin/*)
│   └── api/          # REST route handlers (/api/auth, /api/cart, /api/orders, /api/products, /api/wishlist, /api/admin/stats)
├── components/       # UI primitives, storefront, cart, orders, and admin client/server components
├── lib/
│   ├── hooks/        # Client cart actions hook
│   ├── services/     # Database business logic & MongoDB aggregations
│   ├── stores/       # Zustand cart, wishlist, and login-sync stores
│   ├── validations/  # Zod schemas
│   ├── auth-helpers.ts
│   ├── date-ranges.ts
│   ├── mongodb.ts
│   ├── order-status.ts
│   └── revalidation.ts
├── models/           # Mongoose schemas (User, Product, Cart, Order, Review, RevenueEntry)
└── types/            # Shared TypeScript definitions
scripts/
└── seed.ts           # Seeds initial products (from product.json) and the admin user
```

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and configure your values:

```env
STORE_NAME="Violet"
NEXT_PUBLIC_STORE_NAME="Violet"
DB_URL="mongodb://127.0.0.1:27017/ecomm_m"
MONGODB_URI="mongodb://127.0.0.1:27017/ecomm_m"
AUTH_SECRET="replace-with-a-secure-random-secret"
NEXTAUTH_URL="http://localhost:3000"
SEED_ADMIN_EMAIL="admin@example.com"
SEED_ADMIN_PASSWORD="AdminPassword123!"
```

> If using MongoDB Atlas (`mongodb+srv://...`), make sure your current IP address is whitelisted in Atlas Network Access.

### 3. Seed the Database

```bash
npm run seed
```

This seeds sample catalog items from `product.json` and creates the default admin account (`admin@example.com` / `AdminPassword123!` unless overridden in `.env.local`).

### 4. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Available Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle (`next build`) |
| `npm run start` | Start built production server |
| `npm run lint` | Run ESLint checks |
| `npm run seed` | Seed MongoDB with products and default admin user |
| `npx tsc --noEmit` | Run TypeScript type checking |
