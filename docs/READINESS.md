# Commercial readiness assessment

Assessed on 21 December 2026 against the current `main` of both repositories plus the fixes that are open as pull requests. Every finding below was read out of the code or reproduced, not inferred from older notes.

## The two scores

| Question | Score |
| --- | --- |
| Can this storefront take a real customer's order safely? | **80 / 100** |
| Can a pharmacy run its business on this product today? | **62 / 100** |

The gap between them is the point: the customer journey is close to commercial quality, and the staff side does not exist as a product yet.

## Breakdown

| Area | Weight | Score | Why |
| --- | --- | --- | --- |
| Security and access control | 20 | 17 | Argon2, hashed single-use tokens, JWT re-validated per request, permission and role checks on every guarded route, branch scoping from `UserBranch`, checkout idempotency, and (open PR) authentication rate limiting, an explicit CORS allowlist, startup config validation and security headers. Open: account enumeration through register and login messages, no second factor for staff, no resend-verification endpoint. |
| Data integrity and business rules | 20 | 16 | Serializable checkout with bounded retries, atomic conditional reservations, FEFO with a 30-day shelf-life window, an append-only movement log, order events for every transition, cancellation and return paths that restore stock. Open: no reconciliation or stocktake tooling, scheduled delivery not implemented, no prescription workflow. |
| Testing and CI | 20 | 15 | Five required checks on `main` (build, lint, unit, integration, e2e) against throwaway Postgres; roughly 250 backend tests; the frontend now has a harness, 52 tests and its own CI gate (open PR). Open: no browser-level end-to-end tests, no load test of the catalogue at realistic size. |
| Customer experience | 15 | 12 | Complete journey: branch selection, per-branch pricing, cart, address, delivery service, checkout, confirmation, order history, notifications, Arabic RTL, responsive, error and empty states. Open: no guest cart, no live order tracking, no product photography. |
| Staff and operations capability | 15 | 5 | The backend covers catalogue, stock, purchases, sales, orders, delivery, staff and permissions. There is no management UI at all, so day-to-day pharmacy work cannot be done from the product. The specification is in `docs/ADMIN-DASHBOARD.md`. |
| Operations and observability | 10 | 8 | Deterministic build, migrations in the repository, isolated test databases, a deployment checklist with rollback, and configuration validated at startup (open PR). Open: no monitoring or alerting, no documented backup schedule, no error reporting service. |
| Documentation | 10 | 7 | Backend README documents the API surface, access model, delivery rules and deployment; the storefront documents its gaps and assets. Open: no runbook for incidents, no onboarding for a second developer. |

## Verified defects found and fixed

| Severity | Defect | Where |
| --- | --- | --- |
| Critical | Any `/users/me` failure logged the customer out, including timeouts and server errors | pharmacy-store PR #9 |
| Critical | No rate limiting on any authentication endpoint | pharmacy-backend PR #17 |
| High | Checkout generated a new idempotency key per attempt, so a retry could create a second order | pharmacy-store PR #10 |
| High | The pending cart item was deleted before the add succeeded and dropped when no branch was selected | pharmacy-store PR #11 |
| High | Local archived orders were rendered as if they were the server's order history | pharmacy-store PR #12 |
| High | CORS allowed every origin when `FRONTEND_URL` was missing, with no startup validation, no proxy handling and no security headers | pharmacy-backend PR #18 |
| Medium | Prescription-only products entered the cart and failed at checkout with a misleading message | pharmacy-backend PR #19 |
| Medium | Unsupported delivery services were refused with one generic message instead of naming the reason | pharmacy-backend PR #20, pharmacy-store PR #13 |
| Medium | Cart totals were presented as a number when the catalogue could not supply prices | pharmacy-store PR #14 |
| Medium | Documentation and CI described Resend while the code sends through Brevo, and `DELIVERY_OTP_SECRET` was undocumented | pharmacy-backend PR #18 and #22 |
| Low | Category and manufacturer filters were applied in Node over the whole catalogue | pharmacy-backend PR #21 |

## Decisions only the owner can make

1. **Scheduled delivery**: build it (window selection, capacity per window, lead time) or keep it off. Today it is off, with an explicit message.
2. **Prescription workflow**: upload, private storage, pharmacist review, approval linked to the customer and products, audit trail. Without it, prescription-only products cannot be sold online at all.
3. **Account enumeration**: registration currently confirms whether an email or phone already exists, and login distinguishes "not verified". Closing that costs some UX clarity.
4. **Resend verification**: an unverified customer whose 30-minute link expired must register again. A dedicated endpoint is small but changes the sign-up flow.
5. **Admin dashboard**: the largest gap. `docs/ADMIN-DASHBOARD.md` prioritises it and lists the endpoints that must exist first (reports, summary, low-stock, duty toggle, staff activation).
6. **Monitoring and backups**: the deployment checklist covers migrations and rollback, but nothing alerts on failures and nothing schedules backups.
7. **Catalogue scale**: price sorting and pagination still run in Node. Finishing that needs a raw query or a denormalised price column, which is a schema decision.

## What the scores mean

- **80 / 100 for the customer storefront** means a customer can order safely today: prices and totals come from the server, stock cannot oversell, a retry cannot duplicate an order, and a session ends only when the token is genuinely rejected. The remaining 20 is mostly operational (monitoring, backups) and product polish (images, tracking).
- **62 / 100 for running the business** reflects that the staff half of the product is a specification, not software. The backend is ready for it; the screens are not built.
