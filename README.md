# FreshCart — React E-commerce

A complete e-commerce single-page app built with React, consuming the Route E-commerce API (`https://ecommerce.routemisr.com`).

## Tech stack
Vite · React 18 · React Router v6 (data router, lazy routes) · Tailwind CSS v3 (PostCSS) · Axios · TanStack React Query · Context API · Formik + Yup · react-hot-toast · Swiper · react-icons · react-helmet-async · jwt-decode

## Features
| Area | What's included |
|---|---|
| Auth | Register, Login, Forgot password → Verify 6-digit code → Reset password, Change password, Update profile, token verification on load, protected & guest-only routes |
| Home | Hero slider, features strip, Shop by Category, promo banners, Featured Products, newsletter + app section |
| Catalog | Products (pagination + sort), Search with filters (keyword, categories, brand, price, sort — synced to the URL), Product details (gallery, quantity, buy now, reviews, related products), Categories, Category details (subcategories + products), Brands, Brand details |
| Reviews | List, add, edit and delete your own reviews |
| Cart | Display, add, update quantity, remove item, clear cart, coupon (v2 endpoint), live navbar badge |
| Wishlist | Display, add, remove, move to cart, heart toggles everywhere |
| Checkout | Saved or new address (optionally saved), Cash on delivery or Online payment (Stripe checkout session) |
| Orders | `/allorders` with payment method, paid/delivered status, items and totals |
| Profile | Settings (update info + change password) and Addresses (add / view / delete) |

## Run locally
```bash
npm install
npm run dev
```
Build for production: `npm run build`.

> `package.json` overrides Rollup with `@rollup/wasm-node` and uses Tailwind v3, so the build needs no native binaries. This lets it run on Windows machines where Application Control / Smart App Control blocks native `.node` files.

> Stripe redirects back to `/allorders` after paying. `vercel.json` and `public/_redirects` make that route work on Vercel or Netlify. Test card: `4242 4242 4242 4242`, any future date, any CVC.

## Notes on the API
- Auth header is `token: <JWT>` (not Bearer).
- The products `keyword` filter returns no results, so search matches title / category / brand / description in the browser.
- `/categories/:id/subcategories` can return other categories' items, so results are filtered by `category`.

## Project structure
```
src/
  api/          axios instance + endpoint functions
  context/      AuthContext, CartContext, WishlistContext
  hooks/        React Query hooks
  components/   layout, ui, home, auth, product
  pages/        one file per route
  utils/        helpers + Yup schemas
```
