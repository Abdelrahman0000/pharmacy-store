# Pharmora — integration notes and gaps

The storefront is built against the real API of the pharmacy backend
(`https://github.com/Abdelrahman0000/pharmacy-backend`, deployed at
`https://pharmacy-backend-lake.vercel.app`). This document records what the API
actually provides, what the storefront does with it, and every place where the
UI is deliberately honest because the backend has no support yet.

## 1. Endpoint audit (as deployed, December 2026)

Base URL has **no global prefix**: routes are `/products`, `/auth/login`, not `/api/products`.

Public (no token):

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/` | welcome text |
| GET | `/products` | active products only, no filters, no pagination, no price |
| GET | `/products/:id` | active product only |
| GET | `/branches` | active branches |
| GET | `/branches/:id` | active branch |
| GET | `/branch-products` | available rows only, includes `branch` and `product`, `sellingPrice` is a Decimal string |
| GET | `/branch-products/:id` | available row only |
| GET | `/delivery/zones` | filter by `governorate`, `city`, `isActive` |
| GET | `/delivery/zones/:id` | |
| GET | `/delivery/branch-zone-rates` | filter by `branchId`, `zoneId`, `service`, `isActive`; includes `branch` and `zone` |
| POST | `/auth/register` | creates a user with the `CUSTOMER` role, sends a verification email |
| POST | `/auth/verify-email` | body `{ token }`, 64 hex chars |
| POST | `/auth/login` | body `{ email, password }` → `{ user, accessToken }`; **fails while the email is unverified** |
| POST | `/auth/forgot-password` | |
| POST | `/auth/reset-password` | body `{ token, password }` |

Authenticated customer (Bearer JWT):

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/users/me` | id, name, email, phone, isActive, isPhoneVerified |
| GET | `/cart` | `Cart` or `null`; items include `product` but **no price** |
| POST | `/cart/items` | `{ branchId, productId, quantity }`; one branch per cart; validates stock |
| PATCH | `/cart/items/:id` | `{ quantity }` |
| DELETE | `/cart/items/:id` | |
| DELETE | `/cart` | clear |
| GET | `/delivery/addresses` | includes `zone` |
| POST | `/delivery/addresses` | needs `zoneId`, `street`, `buildingNumber`, `latitude`, `longitude` |
| PATCH | `/delivery/addresses/:id` | |
| DELETE | `/delivery/addresses/:id` | |
| POST | `/delivery/branches/recommendations` | needs an address and a list of items |
| POST | `/checkout` | `{ addressId, service, recipientName, recipientPhone, customerNotes? }` + `Idempotency-Key` header; returns the created order |
| GET | `/notifications` | paged |
| GET | `/notifications/unread-count` | |
| PATCH | `/notifications/:id/read` | |

Customer order history (used by the storefront): `/orders/mine` (paged),
`/orders/mine/:id`. Both are read-only and scoped to the signed-in user.

Staff only (the storefront does not call these): `/orders`, `/orders/:id`,
`/sales`, `/purchases`, `/inventory/*`, `/suppliers`, `/staff`, `/batches`,
`/products/all`, `/products/manage/:id`, `/branch-products/manage`.

`GET /orders` and `GET /orders/:id` require a staff role
(`EMPLOYEE`, `BRANCH_MANAGER`, `MULTI_BRANCH_MANAGER`, `COMPANY_OWNER`); a
customer receives `403`.

## 2. State of the deployed database

Verified against the deployed API through the storefront's own `/api` rewrite
(December 2026):

| Route | Rows |
| --- | --- |
| `GET /products` | 14 |
| `GET /branches` | 3 |
| `GET /branch-products` | 42 |
| `GET /delivery/zones` | 4 |
| `GET /delivery/branch-zone-rates` | 6 |

So production is populated: real products, three branches, per-branch pricing
and delivery zones with per-branch service rates. The storefront renders live
data on the homepage, catalogue, offers, product pages and checkout. Nothing on
the deployed site reads from the demo preview server.

## 3. CORS — resolved by same-origin routing

The storefront never calls the API host from the browser, so it does not depend
on CORS at all:

- `vercel.json` rewrites `/api/:path*` to the backend host, so every request from
  the deployed site is same-origin and needs no preflight.
- `VITE_API_BASE_URL` is unset in production and `src/lib/http.ts` falls back to
  the relative base `/api`.
- In development, `vite.config.ts` proxies `/api` to `VITE_DEV_API_TARGET` and
  strips the prefix, so the same client code works locally.

Nothing in the client hardcodes the API host. The backend keeps an explicit
allowlist built from `FRONTEND_URL` for anything that does call it cross-origin,
and it refuses to start in production when that value is missing.

## 4. Gaps the UI works around

| Gap | What the storefront does |
| --- | --- |
| The backend now has real categories and a filtered catalogue endpoint, but the storefront still derives its sections from `Product.dosageForm` (tablet, capsule, syrup, cream, drops, spray, …) in `src/lib/dosage.ts` | The storefront's category pages keep working from dosage form until they are switched to `GET /categories` and `GET /products/filter`. That switch is a UI change, not a data change. |
| No discount field on products or branch prices | The offers page shows no invented discounts. It lists products whose price genuinely differs between branches, with the difference and the cheapest branch, and says so. |
| No product images in the data | One fixed product placeholder (`src/components/ProductMedia.tsx` → `src/lib/dosage.ts`), used for every product without `imageUrl`. Swapping it is a one-line change. |
| Order history has no live tracking | `/orders` and `/orders/:id` read from the authenticated customer order endpoints. A customer can cancel a server-backed `PENDING` order through `PATCH /orders/mine/:id/cancel`; other statuses remain non-cancellable from the storefront. There is no push or polling endpoint for live status, so the page shows the last state the server returned. |
| `GET /products/filter` now offers search, category, manufacturer, price, sort and pagination, but the storefront still filters the catalogue it loaded once | The client keeps filtering locally so the page stays responsive without a request per keystroke. Moving to the server-side filter is the next catalogue step and also removes the whole-catalogue load. |
| Cart requires authentication | There is no guest cart. Adding an item while signed out sends the user to `/login?redirect=<current page>`, and the pending item is added to the server cart after sign-in (`src/features/cart/useAddToCart.ts`). |
| Cart is bound to one branch | Adding an item from another branch returns `409`; the UI surfaces the message and asks the user to clear the cart. |
| Prices only exist per branch (`BranchProduct`) | Until a branch is chosen, cards show the lowest price across branches with «من». Choosing a branch switches every price to that branch. |
| No branch phone, opening hours or public schedule endpoint | The footer lists only real branch names and addresses; nothing about hours or contact is invented. |
| Addresses require latitude/longitude and a delivery zone | The address form asks for a zone and captures coordinates from the device location (`navigator.geolocation`), with manual entry as fallback. There is no geocoding service to turn an address into coordinates. |
| Login is blocked until the email is verified, and there is no resend-verification endpoint | Registration ends on a "check your email" screen; the verify screen consumes `?token=` from the link. |
| Only `CASH_ON_DELIVERY` exists | Checkout states cash on delivery and does not offer cards. |
| Checkout preselects an address and a service | The address marked `isPrimary` (or the first saved address) and the cheapest available service for that zone are selected on load, and the selected cards are highlighted with `aria-pressed`. The user can change either; nothing is submitted without an explicit «تأكيد الطلب». |
| The API ships no imagery at all | Product photography does not exist in the data, so products render one placeholder and categories render the fixed dosage-form illustrations. The hero and the delivery campaign use brand renders made for this project. All of it is replaceable by swapping files in `public/media` (see `ASSETS.md`); no image is invented per product and no packaging brand is fabricated. |
| Delivery estimates exist only per branch/zone/service rate | The delivery section shows real fees and windows from `branch-zone-rates`, and never shows an estimate for an address the user has not chosen. |

## 5. Local preview server

`preview/api.mjs` is a small Node server with fictional demo data. It exists for
local development and for exercising the UI in isolation, not as a stand-in for
production:

- Production runs on the real backend and its own database, which is populated
  (section 2). The deployed storefront never calls the preview server, and the
  preview server is not part of the production bundle or the deployment.
- Its data (products, prices, branches, zones, the demo account, orders created
  through its checkout) is fictional and lives in memory only.
- It mirrors the customer-facing shapes: `/orders/mine` returns only the signed-in
  user's orders with `page`/`limit` pagination and `{ data, meta }`, and
  `/orders/mine/:id` returns the full order for its owner and `404` for anyone
  else. Staff routes such as `/orders` answer `403` exactly like the real API
  does for a customer, so the storefront never depends on data the real API
  would refuse.

Run it with `npm run api` (port 4000) and the app with `npm run dev`.

## 6. Verification performed

- `tsc --noEmit` clean, `eslint src` clean, production build clean.
- Production API checked through the storefront's own `/api` rewrite: 14
  products, 3 branches, 42 branch-product rows, 4 delivery zones, 6 branch-zone
  rates.
- Catalogue failure handling verified by forcing the API to fail: the homepage
  category strip, `/categories` and `/categories/:key` each show an error notice
  with «إعادة المحاولة» and never the empty-catalogue copy. An unknown category
  key shows a separate "category does not exist" state with a link back to
  `/categories`.
- Routes exercised: `/`, `/products`, `/product/:id`, `/categories`,
  `/categories/:key`, `/search`, `/offers`, `/cart`, `/checkout`,
  `/order-confirmation`, `/orders`, `/orders/:id`, `/account`,
  `/account/addresses`, `/login`, `/register`, `/verify-email`,
  `/forgot-password`, `/reset-password`, `/about`.
- Responsive check at 1440, 1280, 1024, 768, 390 and 360: no horizontal
  overflow, no broken images, RTL alignment intact, header and mobile drawer
  correct, product grid and filters usable, checkout selection states visible.
- Mobile navigation: the drawer covers the full viewport height at 390, 365 and
  360, body scroll is locked while it is open, and Escape closes it.
- No console errors on the pages above.


## Current repository status — 2027-01-01

This document contains historical deployment observations from December 2026. Do not treat the endpoint counts, live data counts, or deployment SHA above as a current production check.

- Customer cancellation of a `PENDING` order is implemented in storefront main and calls the backend cancellation endpoint. The UI does not offer cancellation after the order leaves `PENDING`.
- Customer chat and its UI dependencies have been removed. Chat is permanently out of scope.
- Prescription-only products remain blocked from online checkout until a complete prescription upload, pharmacist-review, and order-linking workflow is implemented. The block must not be removed as a UI-only change.
- Product unit-of-sale conversion is not yet implemented. Inventory quantities must not be reinterpreted or converted without a migration and a verified conversion rule per product.
- Production readiness requires confirming the deployed commit SHA against the current `main` SHA and completing a test-environment order flow. This document alone is not deployment evidence.
