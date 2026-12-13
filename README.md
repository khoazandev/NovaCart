# NovaCart

NovaCart is a React + Vite e-commerce frontend project built for portfolio,
CV, and Frontend Intern/Fresher interview practice.

## Overview

NovaCart demonstrates a practical shopping flow without backend complexity. It
uses mock data and localStorage so the frontend architecture, routing, state
management, forms, and UI states are easy to explain in interviews.

## Tech Stack

- React.js
- Vite
- JavaScript
- React Router
- Context API + useReducer
- Plain CSS
- Mock data + localStorage

## Features

- Home page with featured products
- Product listing with search, category filter, sort, loading state, and empty state
- Product detail page with dynamic route params
- Shopping cart synced with the product catalog (price updates, stock clamping, removed items) and localStorage persistence
- Mock checkout with logged-in user pre-fill, customer form validation, stock deduction, per-user last order storage, and order success page
- Mock authentication with roles (`customer` default, `admin` guard), salted SHA-256 password hashing via Web Crypto (`crypto.subtle`), and protected routes
- Role-gated admin dashboard (`/admin`) with product stats, add/edit/delete/reset product management, and localStorage products
- Layout-level React Error Boundary and lazy-loaded routes with `React.lazy` + `Suspense`
- Responsive layout using plain CSS (zero external hero image dependencies)

## Folder Structure

```txt
src/
  components/
    admin/
    cart/
    checkout/
    layout/
    product/
  context/
    AuthContext.jsx
    CartContext.jsx
    ProductContext.jsx
  data/
    products.js
  pages/
  routes/
  styles/
  utils/
```

## Run Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

Preview production build:

```bash
npm run preview
```

Lint and test:

```bash
npm run lint
npm test
```

## Demo Admin Account & Mock Auth

New accounts registered via `/register` receive the default `customer` role and can access `/checkout` and `/order-success`, but cannot see the **Admin** navigation link or open `/admin`.

A demo admin account is seeded automatically for testing `/admin`:

- **Email:** `admin@novacart.demo`
- **Password:** `admin123`
- **Role:** `admin`

Passwords are **never** stored in plain text in `localStorage`—they are hashed with a per-user random salt using `SHA-256` via the browser Web Crypto API (`crypto.subtle`). This is still **client-side mock authentication** for frontend practice only and must not be treated as production security (production apps require backend authentication, slow password KDFs such as Argon2/bcrypt, and server-side RBAC).

## Demo Flow

1. Browse products at `/products`.
2. Search, filter by category, and sort products.
3. Open a product detail page.
4. Add products to the cart.
5. Register or login with a mock account.
6. Go to checkout and place a mock order.
7. Login with the seeded demo admin account (`admin@novacart.demo` / `admin123`) and open `/admin` to add, edit, delete, or reset products.

## Interview Talking Points

- `ProductContext` keeps catalog data in one shared source of truth.
- `CartContext` uses `useReducer` because cart has multiple clear actions.
- `AuthContext` demonstrates mock auth and protected routes without backend setup.
- Reusable components keep pages readable and focused on page-level data flow.
- Utility functions like `formatCurrency` and `calculateCartTotals` avoid duplicated logic.
- localStorage is used only for mock persistence, not as a production security solution.

## CV Description

Built NovaCart, a React + Vite e-commerce frontend with product browsing,
search/filter/sort, cart management using Context API and useReducer,
localStorage persistence, mock authentication, checkout flow, and admin product
management.

## Notes

This project intentionally avoids backend and heavy libraries to keep the code
beginner-to-intermediate friendly. Mock authentication stores demo users in
localStorage, so it is for frontend practice only and should not be treated as
production authentication.
