# Pharmora

Arabic-first storefront for a pharmacy chain. React + TypeScript + Vite, with
React Router, TanStack Query, Axios, React Hook Form, Zod and Lucide.

The interface is built on the pharmacy backend API: a shared catalogue where
every branch sets its own price and availability, delivery zones with per-branch
service rates, and cash-on-delivery orders.

## Running it

```bash
npm install
npm run dev
```

Development proxies `/api` to `VITE_DEV_API_TARGET` (default
`http://127.0.0.1:4000`). To call the deployed API directly, set:

```bash
VITE_API_BASE_URL=https://pharmacy-backend-lake.vercel.app
```

The deployed API currently sends no CORS headers, so a browser on another
origin is blocked. Either enable CORS on the API or serve this app behind a
same-origin rewrite (`/api/*` → API host). Details in `GAPS.md`.

A local preview server with demo data ships for design review only:

```bash
npm run api   # port 4000
npm run dev   # port 5173
```

Demo account for the preview server: `demo@pharmora.app` / `pharmora123`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run api` | local preview API with demo data (development only) |
| `npm run build` | type-check and production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint over `src` |
| `npm run preview` | serve the production build |

## Structure

```
src/
  app/            providers and routing entry
  components/     shared UI: wordmark, price, product card/grid, media, toaster
  features/
    auth/         sign-in, registration, verification, password reset, guard
    branch/       selected branch context and branch dialog
    cart/         server cart, add-to-cart intent, drawer
    catalog/      catalogue data, filters, listing, categories, offers
    checkout/     address form, checkout, confirmation
    notifications/ notification bell, drawer, copy per event type
    orders/       order history from the API, local fallback
    home/         homepage sections, about, 404
    product/      product detail
    search/       search results
    ui/           drawer and dialog orchestration
  layout/         announcement bar, header, footer, scroll reset
  lib/            http client, endpoints, formatting, dosage taxonomy
  styles/         tokens, layout, home and commerce styles
  types/          API types
preview/          local preview API and demo data (development only)
```

## Design

The design system is two layers:

- `src/styles/base.css` holds the tokens: a brand ramp (`--brand-50` … `--brand-800`),
  an ink ramp (`--ink-300` … `--ink-900`), spacing (`--space-1` … `--space-8`),
  radii (`--r-xs` … `--r-xl`, `--r-pill`), three elevation steps (`--elev-1` …
  `--elev-3`), motion (`--dur-1` … `--dur-3`, `--ease`, `--ease-out`) and a focus
  ring. Older names (`--navy`, `--green`, `--shadow`, `--r`) stay mapped to the
  new ramp so every component keeps one source of truth.
- `src/styles/design.css` is the component layer built on those tokens: buttons,
  tags, fields, panels, the home sections, the catalogue with its sticky sidebar
  and mobile filter drawer, product detail, cart, checkout, account, orders and
  the footer.

Arabic display type is Cairo, body text is Cairo at a lighter weight. Layout is
RTL through logical properties, not `text-align`, so the same rules work in both
directions. Every transition and keyframe is disabled under
`prefers-reduced-motion: reduce`.

The home hero uses three existing catalogue illustrations (capsule, cream,
tablet) composed into a card stack. No product photograph is generated or
invented; product art stays the single placeholder in `src/lib/dosage.ts`
(`PLACEHOLDER_IMAGE`).

## Notes

- Prices are strings (Decimal) from the API and are formatted as EGP.
- Nothing about availability, delivery or discounts is invented; where the API
  has no data the UI says so. See `GAPS.md`.
