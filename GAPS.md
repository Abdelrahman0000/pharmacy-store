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

The deployed API answers `200` for every public catalogue route but returns
empty arrays: `GET /products`, `GET /branches`, `GET /delivery/zones` and
`GET /branch-products` all return `[]`. The storefront therefore renders its
empty states against production until products, branches and delivery zones are
created from the pharmacy dashboard.

## 3. CORS

The API does not enable CORS: `OPTIONS /products` returns `404` and no
`Access-Control-Allow-Origin` header is sent. A browser on any other origin
cannot call it directly.

Mitigations already in the project:

- `vite.config.ts` proxies `/api` to a target during development.
- The client reads `VITE_API_BASE_URL`; when unset it uses `/api`.

For a deployed storefront, one of these is required:

1. Add CORS on the backend (`app.enableCors({ origin: FRONTEND_URL })`), or
2. Serve the storefront behind a same-origin rewrite (for example a Vercel
   `rewrites` rule from `/api/*` to the API host).

## 4. Gaps the UI works around

| Gap | What the storefront does |
| --- | --- |
| No category model and no category endpoint | Categories are derived from `Product.dosageForm` (tablet, capsule, syrup, cream, drops, spray, …), labelled in Arabic in `src/lib/dosage.ts`. The section exists only for forms present in the catalogue. |
| No discount field on products or branch prices | The offers page shows no invented discounts. It lists products whose price genuinely differs between branches, with the difference and the cheapest branch, and says so. |
| No product images in the data | One fixed product placeholder (`src/components/ProductMedia.tsx` → `src/lib/dosage.ts`), used for every product without `imageUrl`. Swapping it is a one-line change. |
| Order history is read-only and has no live tracking | `/orders` and `/orders/:id` read from `GET /orders/mine` and `GET /orders/mine/:id`, so history follows the account across devices. There is no push or polling endpoint for live status, so the page shows the last state the server returned. Orders are also archived locally as a fallback when the request fails. |
| No search, filter, sort or pagination on `/products` | The client loads the catalogue once and filters/sorts/paginates locally. This is stated on the search page. |
| Cart requires authentication | There is no guest cart. Adding an item while signed out sends the user to `/login?redirect=<current page>`, and the pending item is added to the server cart after sign-in (`src/features/cart/useAddToCart.ts`). |
| Cart is bound to one branch | Adding an item from another branch returns `409`; the UI surfaces the message and asks the user to clear the cart. |
| Prices only exist per branch (`BranchProduct`) | Until a branch is chosen, cards show the lowest price across branches with «من». Choosing a branch switches every price to that branch. |
| No branch phone, opening hours or public schedule endpoint | The footer lists only real branch names and addresses; nothing about hours or contact is invented. |
| Addresses require latitude/longitude and a delivery zone | The address form asks for a zone and captures coordinates from the device location (`navigator.geolocation`), with manual entry as fallback. There is no geocoding service to turn an address into coordinates. |
| Login is blocked until the email is verified, and there is no resend-verification endpoint | Registration ends on a "check your email" screen; the verify screen consumes `?token=` from the link. |
| Only `CASH_ON_DELIVERY` exists | Checkout states cash on delivery and does not offer cards. |
| Checkout preselects an address and a service | The address marked `isPrimary` (or the first saved address) and the cheapest available service for that zone are selected on load, and the selected cards are highlighted with `aria-pressed`. The user can change either; nothing is submitted without an explicit «تأكيد الطلب». |
| Hero visual has no dedicated photograph | The API ships no imagery and the repo holds no pharmacy photograph that is not a skincare still life, so the hero composes three existing catalogue illustrations. Replacing it needs a real image asset, not a code change. |
| Delivery estimates exist only per branch/zone/service rate | The delivery section shows real fees and windows from `branch-zone-rates`, and never shows an estimate for an address the user has not chosen. |

## 5. Local preview server

`preview/api.mjs` is a small Node server that mirrors the shapes above with
demo data, so the interface can be reviewed while the deployed database is
empty. It is development tooling only:

- It is not imported by the app and is not part of the production bundle.
- Its data (products, prices, branches, zones, the demo account) is fictional.
- It answers `/orders` with `403`, exactly like the real API does for a
  customer, so the storefront never depends on data the real API would refuse.

Run it with `npm run api` (port 4000) and the app with `npm run dev`.

## 6. Verification performed

- `tsc --noEmit` clean, production build clean.
- Storefront flows exercised against the preview server: catalogue, product,
  add to cart (with branch selection), guest cart → sign-in sync, cart,
  checkout with address and delivery service, order creation, confirmation.
- No horizontal overflow at 360, 390 and 1440 on `/`, `/products`,
  `/product/:id`, `/cart`, `/checkout`, `/login`, `/categories`.
- Design v2 pass: every home section, the catalogue sidebar and drawer, product
  detail, cart, checkout, account and the footer were rendered at 1440, 390 and
  360 and inspected as screenshots; no missing images and no horizontal
  overflow.
- No console errors on the pages above.
