# Pharmora

Arabic-first storefront for a pharmacy chain. React + TypeScript + Vite, with
React Router, TanStack Query, Axios, React Hook Form, Zod and Lucide.

The interface is built on the pharmacy backend API: a shared catalogue where
every branch sets its own price and availability, delivery zones with per-branch
service rates, and cash-on-delivery orders.

## Production

| | |
| --- | --- |
| Storefront | https://pharmacy-store-sigma.vercel.app |
| Backend API | https://pharmacy-backend-lake.vercel.app |
| Backend repo | https://github.com/Abdelrahman0000/pharmacy-backend |

The storefront never calls the API host from the browser. It calls the relative
path `/api/*`, and Vercel rewrites that to the backend host:

```
/api/:path*  →  https://pharmacy-backend-lake.vercel.app/:path*
```

`vercel.json` holds that rewrite, so requests are same-origin and no CORS
configuration is needed on the backend. `VITE_API_BASE_URL` stays unset in
production, and `src/lib/http.ts` falls back to `/api`.

## Running it locally

```bash
npm install
npm run dev
```

In development Vite proxies `/api` to `VITE_DEV_API_TARGET` and strips the
`/api` prefix, so the client code is identical in both environments.

The proxy target defaults to the local preview server (`http://127.0.0.1:4000`).
To run the dev server against the real API instead:

```bash
VITE_DEV_API_TARGET=https://pharmacy-backend-lake.vercel.app npm run dev
```

### Local demo preview server

`preview/api.mjs` is a small Node server with fictional demo data. It exists so
the interface can be reviewed without touching the production database, and it
is development tooling only: it is not imported by the app, it is not part of
the production bundle, and nothing it returns reaches the deployed site.

```bash
npm run api   # port 4000
npm run dev   # port 5173
```

Demo account for the preview server: `demo@pharmora.app` / `pharmora123`.

## Product documents

- `GAPS.md` — what the API provides, what the storefront does with it, and every place the UI is deliberately honest about a missing capability.
- `docs/READINESS.md` — the commercial readiness assessment with the score and the decisions that remain open.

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
  App.tsx         route table
  main.tsx        providers and mount
  components/     shared UI: wordmark, price, product card/grid, media, empty state, toaster
  features/
    account/      profile and saved addresses
    auth/         sign-in, registration, verification, password reset, guard
    branch/       selected branch context and branch dialog
    cart/         server cart, add-to-cart intent, drawer
    catalog/      catalogue data and hooks, filters, listing, categories, offers
    checkout/     address form, checkout, confirmation
    home/         homepage sections, about, 404
    notifications/ notification bell, drawer, copy per event type
    orders/       order history from the API, local fallback
    product/      product detail
    search/       search results
    ui/           drawer and dialog orchestration
  layout/         announcement bar, header, footer, scroll reset
  lib/            http client, endpoints, formatting, dosage taxonomy
  styles/         tokens, layout, home, commerce, auth, notifications, design layer
  types/          API types
preview/          local preview API and demo data (development only)
public/           fonts, favicon and media
```

## Design

The design system is two layers:

- `src/styles/base.css` is the only place tokens are defined: a brand ramp
  (`--brand-50` … `--brand-800`), an ink ramp (`--ink-300` … `--ink-900`),
  spacing (`--space-1` … `--space-8`), radii (`--r-xs` … `--r-xl`, `--r-pill`),
  three elevation steps (`--elev-1` … `--elev-3`), motion (`--dur-1` … `--dur-3`,
  `--ease`, `--ease-out`) and a focus ring. The older names (`--navy`, `--green`,
  `--shadow`, `--r`) stay mapped to the new ramp so no component keeps a private
  copy of a value.
- `src/styles/design.css` is the component layer built on those tokens: buttons,
  tags, fields, panels, the home sections, the catalogue with its sticky sidebar
  and mobile filter drawer, product detail, cart, checkout, account, orders and
  the footer. It is imported last, so it wins where the older section
  stylesheets overlap with it.

Brand palette: Deep Navy `#102A56`, Medical Green `#08A878`, Dark Emerald
`#087F68`, Turquoise `#16B8B0`, Soft Mint `#DDF7F1`, Light Blue `#F1F7FF`, white.

Arabic type is Cairo, self-hosted in `public/fonts` as WOFF2 subsets. Layout is
RTL through logical properties, not `text-align`, so the same rules work in both
directions. Every transition and keyframe is disabled under
`prefers-reduced-motion: reduce`.

The hero image and the delivery campaign image are brand renders made for this
project (no people, no lettering, no third-party packaging). Product art stays
the single placeholder in `src/lib/dosage.ts`, and category art is the fixed set
of dosage-form illustrations. See `ASSETS.md`.

## Notes

- Prices are strings (Decimal) from the API and are formatted as EGP.
- Nothing about availability, delivery or discounts is invented; where the API
  has no data the UI says so. See `GAPS.md`.
- Catalogue failures are shown as errors with a retry action, never as an empty
  catalogue.
