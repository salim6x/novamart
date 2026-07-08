# NovaMart

A MERN-stack e-commerce storefront and admin dashboard: MongoDB, Express, React (Vite), Node.js. Built as a working core MVP — see **Scope** below for what's included versus what you'd add next.

## Scope

This build covers, fully working end-to-end:

**Storefront:** registration with email OTP verification, login (JWT access token + httpOnly refresh cookie), forgot/reset password, profile + address book, product browsing with search/autocomplete/filters/sort/pagination, product detail with reviews & ratings & related products, wishlist, cart, checkout with **Razorpay (test mode)** or **Cash on Delivery**, order history, order tracking, cancel & return requests, dark mode.

**Admin:** secure admin login (same JWT system, role-gated), sales dashboard with a revenue chart and order/product stats, product CRUD with multi-image upload to Cloudinary and variants (size/color/SKU/stock), category CRUD, order management with status/tracking updates and return approvals, customer list with enable/disable.

**Not included in this pass** (noted in the original brief but out of scope for a first working build — the code is structured so they're straightforward to add): Stripe/PayPal, coupon system, invoice PDF generation, banner management, Excel/CSV/PDF exports, live chat, multi-language, currency selector, Google Maps/Analytics, sitemap generation. Static pages (About, Contact, FAQ, policies) are included as simple content pages you should fill in with real copy.

## Tech stack

- **Client:** React 18 + Vite, Tailwind CSS, Context API for state, React Router, Framer Motion, Chart.js, React Icons, React Toastify
- **Server:** Node.js + Express, Mongoose/MongoDB, JWT (access + refresh), bcrypt, Multer + Cloudinary, Razorpay, Nodemailer, Helmet, rate limiting, mongo-sanitize, xss-clean
- **Infra:** Docker + Nginx for the client, Dockerfile for the API, docker-compose for the full stack + MongoDB

## Project structure

```
novamart/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── api/            # axios instance with token refresh
│   │   ├── components/     # Navbar, Footer, ProductCard, route guards...
│   │   ├── context/        # AuthContext, CartContext
│   │   ├── pages/          # storefront pages
│   │   └── pages/admin/    # admin dashboard pages
│   ├── Dockerfile
│   └── nginx.conf
├── server/                 # Express API
│   ├── config/             # db.js, razorpay.js
│   ├── controllers/
│   ├── middleware/         # auth, upload, error handling, validation
│   ├── models/             # User, Category, Product, Cart, Order
│   ├── routes/
│   ├── seed/                # sample data seed script
│   └── Dockerfile
└── docker-compose.yml
```

## Getting started (local, without Docker)

### 1. Backend

```bash
cd server
cp .env.example .env       # fill in MongoDB URI, JWT secrets, Cloudinary, Razorpay test keys
npm install
npm run seed                # creates an admin user, categories, and sample products
npm run dev                  # starts on http://localhost:5000
```

Default seeded admin login: `admin@novamart.com` / `Admin@12345` (or whatever you set as `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env`).

### 2. Frontend

```bash
cd client
cp .env.example .env
npm install
npm run dev                  # starts on http://localhost:5173, proxies /api to the server
```

Open `http://localhost:5173`. The Vite dev server proxies `/api` requests to `http://localhost:5000`, so both must be running.

### Required third-party keys

- **MongoDB:** a local instance (`mongodb://127.0.0.1:27017/novamart`) or a free MongoDB Atlas cluster.
- **Cloudinary:** free account for product image uploads — cloud name, API key, API secret.
- **Razorpay:** free test-mode account — `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` (test keys start with `rzp_test_`). Use Razorpay's [test card numbers](https://razorpay.com/docs/payments/payments/test-card-upi-details/) to simulate payments.
- **SMTP (optional but recommended):** any SMTP provider (Gmail with an app password works) for OTP and password-reset emails. If left blank, the server logs a warning and skips sending — OTPs will only be visible in the server console during development, so you'll want to log `emailOtp` temporarily or configure SMTP to test registration end-to-end.

## Running with Docker

```bash
cp server/.env.example server/.env   # fill in real values first
docker compose up --build
```

This starts MongoDB, the API (port 5000), and the client served by Nginx (port 80). Nginx proxies `/api/*` to the `server` container. Run the seed script once against the containerized DB with:

```bash
docker compose exec server npm run seed
```

## Notes on production-readiness

- Rotate `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` to long random values before deploying — the `.env.example` placeholders are not secure.
- Set `NODE_ENV=production` and a real `CLIENT_URL` (for CORS) before deploying.
- The rate limiter, Helmet, mongo-sanitize, and xss-clean middleware are enabled by default; review the limits in `server/app.js` for your expected traffic.
- Swap Razorpay's test keys for live keys only once you've completed Razorpay's KYC/activation — test and live keys are not interchangeable.
