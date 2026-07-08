# TechShop — Tech Product E-commerce Website

Full-stack e-commerce app built with Next.js (App Router) + TypeScript + Tailwind CSS.
Includes: product catalog & search with filters, cart, checkout (COD or VNPay sandbox),
wishlist, product comparison, discount coupons, product/order admin panel, and product
reviews (only verified buyers can review).

## Tech Stack

- **Next.js 16** (App Router, Turbopack) + React 19 + TypeScript
- **Tailwind CSS 3** for the UI
- **NextAuth (Credentials)** for login/register, passwords hashed with bcryptjs
- **node:sqlite** (SQLite built into Node.js ≥ 22) as the database — no separate database
  engine to install, no native binaries to download
- **Zustand** for cart and product-comparison state (persisted to localStorage)
- **VNPay sandbox** integration for online payment (swap in real merchant credentials for
  production)

## Requirements

- Node.js **>= 22.5** (required for `node:sqlite`)
- npm

## Setup & Run

```bash
npm install
npm run seed     # Seed the database: categories, products, accounts, one sample order
npm run dev      # Runs at http://localhost:3000
```

Build & run in production mode:

```bash
npm run build
npm start
```

## Demo Accounts (after running `npm run seed`)

| Role | Email | Password |
|---|---|---|
| Admin | admin@techshop.vn | admin123 |
| Customer | demo@techshop.vn | demo123 |

The demo customer account already has one completed order and a few sample reviews so you
can preview the review feature right away.

## Project Structure

```
src/
  app/                 Pages (App Router) + API routes under app/api
  components/          Shared components (Navbar, ProductCard, forms...)
    ui/                Base UI primitives (Button, Card, Input, Badge)
  lib/
    db.ts              node:sqlite connection + schema/migrations
    repo.ts            All CRUD queries (users, products, orders, reviews, wishlist, coupons...)
    auth.ts            NextAuth configuration
    vnpay.ts           VNPay payment URL generation & signature verification
  store/               Zustand stores for cart and product comparison
scripts/seed.ts          Seed script for sample data
```

## VNPay Payment

The project ships with a **sandbox** VNPay payment flow (for demo/testing only, not real
money). To use it:

1. Register a sandbox merchant account at https://sandbox.vnpayment.vn
2. Update your `.env` file:
   ```
   VNPAY_TMN_CODE=<your merchant code>
   VNPAY_HASH_SECRET=<your secret key>
   VNPAY_URL=https://sandbox.vnpayment.vn/paymentv2/vpcpay.html
   VNPAY_RETURN_URL=http://localhost:3000/api/payment/vnpay-return
   ```
3. When a customer selects "Pay with VNPay" at checkout, the app builds a payment URL signed
   with HMAC-SHA512 and redirects to the VNPay gateway. After payment, VNPay redirects back to
   `/api/payment/vnpay-return`, where the signature is verified and the order status updated.
4. To go live in production, just swap `VNPAY_URL` for VNPay's production URL and use real
   merchant credentials — the signature-handling code stays the same.

## Key Features

- Home page, categories, product search with filters (price range, brand, minimum rating)
- Product detail page: specs, reviews & average rating, related products
- Wishlist — save products to revisit later
- Product comparison — compare specs of up to 4 products side by side
- Cart (Zustand, persisted in the browser), checkout with discount coupon codes, COD or
  VNPay payment
- "My Orders" page to track order status
- Admin panel (`/admin`, ADMIN role only): revenue overview, product CRUD, order status
  updates, discount coupon management
- Product reviews: only customers who purchased the product can leave a review (enforced
  server-side)

## Notes

- The database is a single SQLite file (`data/dev.db`), created automatically on first run —
  great for demos and learning. For production use, consider migrating to PostgreSQL/MySQL
  with a matching ORM.
- `NEXTAUTH_SECRET` in `.env` is a demo value — **make sure to change it** to a random string
  before deploying for real (`openssl rand -base64 32`).
