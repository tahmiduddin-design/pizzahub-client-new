# PizzaHub — Client (Next.js)

The PizzaHub web app: a warm, pizza-themed marketplace UI built with
Next.js (App Router, JavaScript) and Tailwind CSS. It contains **only**
presentation and Better Auth — every marketplace business API lives in
the Express server (`../server`), reached via `NEXT_PUBLIC_API_URL`.

- Live demo: _add your deployed URL here_
- Repository: _add your repository URL here_
- Full stack overview & challenge notes: see `../server/README.md`

## Tech stack

- **Next.js 16** (App Router, JavaScript, React 19)
- **Tailwind CSS v4** + shadcn-style UI primitives (`src/components/ui`)
- **Better Auth** — email/password + Google OAuth, JWT plugin (`jwt()` +
  `jwtClient()`), MongoDB adapter with a singleton `MongoClient`
- **Framer Motion** animations, **next-themes** dark/light mode,
  **Sonner** toasts (no `alert()`), **Lucide** icons
- **Stripe Checkout** redirect flow (session created by Express;
  Premium is activated by the server webhook, never by this app)

## Features

- Warm red/orange/cream theme, responsive Navbar + Footer, custom 404
- Home: hero ("Explore Pizza Menu"), featured items, 6 categories,
  "Why Choose PizzaHub?", "How PizzaHub Works"
- Browse Menu: search by name, category + location filters, price
  sorting (asc/desc), loading skeletons and empty states
- Item details (`/menu/[id]`): private (redirects logged-out users to
  Sign In), vendor info, order form (date/address/instructions);
  self-orders, admin orders and duplicate active orders are rejected
  by the API and surfaced here as toasts
- Role dashboards with sidebar layout:
  - Customer: overview, my orders (cancel pending), profile settings
  - Vendor: overview, menu-item CRUD (ImgBB upload via Express),
    customer orders, Premium subscription, profile settings
  - Admin: overview, manage users (search/filter/block), manage menu
    items (approve/reject/delete), read-only transactions
- Sign-up with full-name, email, validated password (min 6 chars, one
  uppercase, one lowercase), optional ImgBB profile image, and a
  **customer/vendor-only** role select (never `admin`)
- Payment success/cancel pages for the Stripe Premium flow

## Environment variables

Copy `.env.example` to `.env.local` and fill in real values (never
commit secrets). Required variable names:

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string (same DB as the server) |
| `MONGODB_DB_NAME` | Database name (optional; defaults to the URI's DB) |
| `MONGODB_USE_TRANSACTIONS` | `true` only on replica sets/Atlas |
| `BETTER_AUTH_SECRET` | Better Auth secret (≥ 32 chars) |
| `BETTER_AUTH_URL` | Public base URL of this app (JWT issuer/audience) |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | Base URL used by the auth client |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google OAuth credentials |
| `NEXT_PUBLIC_API_URL` | Express API base URL (e.g. `http://localhost:8000`) |

The ImgBB and Stripe keys are **server-only** (in `../server/.env`);
this client never sees them.

## Setup

```bash
npm install
cp .env.example .env.local   # then fill in real values
npm run dev                  # http://localhost:3000
```

Recommended: run the Express server first (`../server`), seed demo
data there (`npm run seed`), then start this client.

## Scripts

```bash
npm run dev     # development server
npm run build   # production build
npm run start   # serve the production build
npm run lint    # ESLint
```

## Challenge notes

- **Advanced search/sort**: Browse Menu combines name search with
  category and location filters and price asc/desc sorting, executed
  server-side in Express (`GET /api/menu?...`) with debounced input,
  skeleton loading and an explicit empty state.
- **JWT middleware**: authenticated calls mint a short-lived JWT via
  `authClient.token()` (Better Auth JWT plugin) and send it as a
  Bearer token to Express, which verifies it with `jose` against the
  `/api/auth/jwks` endpoint and re-reads the user from MongoDB on
  every request. See `../server/README.md` for details.
- **No business routes here**: the only API route in this app is
  `/api/auth/[...all]` (Better Auth). Menu, orders, users, uploads,
  Stripe and webhooks are all Express endpoints.
