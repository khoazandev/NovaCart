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
- Shopping cart with add, remove, increase/decrease quantity, totals, and localStorage persistence
- Mock checkout with customer form validation, order summary, and order success page
- Mock authentication with register, login, logout, and protected routes
- Mock admin dashboard with product stats, add/edit/delete/reset product management, and localStorage products
- Responsive layout using plain CSS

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

## Demo Flow

1. Browse products at `/products`.
2. Search, filter by category, and sort products.
3. Open a product detail page.
4. Add products to the cart.
5. Register or login with a mock account.
6. Go to checkout and place a mock order.
7. Open `/admin` after login to add, edit, delete, or reset products.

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
