# Mirai-Stitch — build plan

**Date:** 7 December 2026 · Based on [MIRAI_STITCH_AUDIT.md](MIRAI_STITCH_AUDIT.md) and the blueprint in `Miraistitchv1/`.

## Ground rules

- **Build on `app/`.** It already uses the blueprint's stack (Next.js App Router, Supabase Postgres + Auth + RLS, server-side pricing), so there is no rewrite and no monorepo split. Add `lib/` modules along the blueprint's boundaries (`tenancy`, `commerce`, `theme`, `integrations`) inside the existing app.
- **Keep the root static site** as the marketing page and design reference. Port its builder interactions into `app/` in Phase 3 rather than maintaining two builders.
- **Move `dstt-revamp/` and `audit-dstt/`** to their own repository when convenient. They are unrelated client work and inflate this repo by about 41 MB. This is not a blocker.
- **Migrations are additive** (`0004_…` onward), never edits to applied files. Each migration notes how to roll it back.
- Each slice ends with: typecheck + build green, tests listed below passing, and the status matrix at the bottom updated.

## Phase 0 — tooling (½ day, do first)

| Task | Acceptance |
|---|---|
| Commit a `package-lock.json` (`npm install` in `app/`) | `npm ci` reproduces `node_modules` |
| Add ESLint (`next/core-web-vitals`) | `npm run lint` runs non-interactively |
| Add `npm test` using `node:test` + `tsx` (no heavy framework) | Unit tests run with no network or database |
| Local Supabase for isolation tests: Supabase CLI + Docker, **or** a dedicated dev project in `.env.local` | `node scripts/rls-isolation.test.mjs` runs |

**Blocker for DB tests:** this machine has no Supabase CLI, Docker or `.env.local`. Until one exists, migrations and RLS tests are written but not executed.

## Phase 1 — identity and tenancy (audit A1, A2, B1–B4, B7)

**Slice 1a: database lockdown and memberships** (migration `0004_tenancy.sql`)
- Revoke `EXECUTE` on all SECURITY DEFINER functions from `public`, `anon`, `authenticated`; grant to `service_role`. Revoke `credit_drift` from `anon`/`authenticated`.
- `store_members (store_id, user_id, role, created_at)`, PK `(store_id, user_id)`, roles `owner|manager|catalogue|fulfilment|support`. Backfill one `owner` row per existing store.
- `owns_store(sid)` → membership-based; add `has_store_role(sid, roles text[])`. Existing policies keep working unchanged.
- `stores`: public `select` only where `status = 'active'`; members see their own stores in any status. Column grants so `anon` cannot read `owner_id` or `order_seq`.
- `create_store(name, slug)` RPC (security invoker, authenticated): validates the slug format and the reserved list, inserts the store and owner membership in one transaction, and returns the id. A check constraint on `stores.slug` enforces the same format.
- `products_public_read` also requires the store to be active.

**Slice 1b: app tenancy layer**
- `lib/tenancy.ts`: `getSessionUser()`, `listMyStores()`, `requireStore(storeId, permission)` (session → membership → permission → returns store) and a `currentStore()` read from an HTTP-only `ms_store` cookie, validated against membership on every request.
- Replace the seven `stores[0]` lookups. Add `/admin/stores` (list, switch, create) and a switcher in the top bar.
- Every server action and admin API calls `requireStore`; RLS stays as the second layer.
- Auth callback: handle exchange errors and show a sign-in error page.

**Slice 1c: staff** (after 1a/1b are green): invitations (expiring token, accepted by a verified matching email), role change and revocation.

**Acceptance (tests):**
- Anon and tenant B cannot call `grant_credits` / `spend_credits` / `decrement_stock` / `next_order_number` / `create_store` on behalf of A.
- Anon cannot read `credit_drift` or `stores.owner_id`; a suspended store and its products are invisible to anon.
- Merchant with two stores sees both and switches; merchant B never sees A.
- A restricted role (`catalogue`) can edit products but not orders or settings.
- Revoked staff lose access on the next request.
- Reserved and duplicate slugs are rejected with a visible error.

## Phase 2 — reliable payments (audit A4, B5); provider-agnostic part

Do this before any catalogue expansion, because it protects money.
- `payment_events` inbox: `(provider, provider_event_id)` unique, raw body, received time, processing state.
- Webhook: verify → insert into the inbox → acknowledge. On a database error, return **non-200** so PayFast retries.
- `mark_order_paid(order_id, amount_cents, provider_ref)` SQL function: a single `update … where status in ('pending','expired') returning` transition, stock commit and an outbox row, all in one transaction. A `CANCELLED` event never overwrites `paid`.
- `stock_reservations` with expiry, created at checkout. Available stock = stock − active reservations. A late payment after expiry goes to an `exception` state shown in admin, never a silent oversell.
- Checkout: aggregate duplicate lines, reject unknown shipping methods, check store status, roll back if the items insert fails, take an `Idempotency-Key` header plus a request hash.
- Receipts and Meta CAPI move from inline calls to outbox consumers (cron route or Supabase scheduled function to start).

**Acceptance:** duplicate ITN → one stock movement and one receipt; out-of-order `CANCELLED` after `COMPLETE` → order stays paid; database failure → non-200; amount mismatch → exception; two buyers racing for the last unit → one succeeds; idempotency key replayed with a different body → 409.

## Phase 3 — payment provider and funds flow (audit A3) **BLOCKED on decision**

Pick one model, then implement it behind a `PaymentProvider` adapter (`createCheckout`, `verifyWebhook`, `lookupPayment`, `refund`):
1. **Each merchant connects their own PayFast account.** Credentials are stored encrypted per store, and the notify URL carries the store. Simplest; Mirai-Stitch never holds buyer funds.
2. **PayFast split payments** (platform receives, splits to the merchant). Needs PayFast approval.
3. **Paystack ZA subaccounts** (blueprint §12). New provider.

Keep platform billing (credits, subscriptions) on Mirai-Stitch's own account with **separate** credentials and webhook path (`/api/billing/payfast/notify`).

## Phase 4 — catalogue and storefront (blueprint B)

Variants and options (`product_variants` with `(store_id, product_id)` composite FK, per-variant price/SKU/stock), media table use, collections, `draft|active|archived` status, inventory movements log. Storefront: collection pages, search, sitemap.xml + robots per store, public DTOs (no `select("*")` to client components), JSON-LD escaping. Custom-domain registry (`store_domains` with verification token) and fail-closed host resolution in middleware.

## Phase 5 — builder and publishing (blueprint C)

`theme_versions` (draft/published, immutable snapshots, `version` column for optimistic concurrency), per-type prop schemas shared by manual and AI publish, desktop/mobile preview, rollback. Port the root `builder.html` interactions. Pixels mounted only with validated IDs (regex per provider) and JSON-encoded values, never string-interpolated.

## Phase 6 — operations and buyer accounts (blueprint E)

Line-level fulfilment and tracking, refunds through the adapter with refundable-balance accounting, a customers table, signed expiring order-status links, then buyer OTP accounts. `/ops` with operator role, audit log and webhook exception queue.

## Phase 7 — platform billing and growth (blueprint F)

Plans, subscriptions and entitlements (separate from sales), discounts, consent and suppression history, email provider with retries, UTM link builder, analytics from verified payments only.

## Decisions needed from you

| # | Decision | Blocks |
|---|---|---|
| D1 | **Funds flow:** merchant's own PayFast vs split payments vs Paystack (see Phase 3) | Phase 3, any real-money launch |
| D2 | Local database: install Supabase CLI + Docker, or use a dedicated Supabase dev project | Running migrations and RLS tests |
| D3 | Launch geography: South Africa only, ZAR only? (assumed yes) | Tax and currency work |
| D4 | Are there real merchants or data in any Supabase project now? | How carefully `0004` must backfill |
| D5 | OK to move DSTT folders out of this repo? | Nothing (housekeeping) |

## Status matrix

| Feature | Status |
|---|---|
| Merchant magic-link auth | Implemented |
| Single store per merchant | Implemented, broken for merchant #2+ (A2) |
| Multi-store, roles, staff | Planned (Phase 1) |
| Tenant RLS on tables | Implemented; RPCs exposed (A1) |
| Products (single variant), SEO, feeds | Implemented |
| Variants, collections, inventory log | Planned |
| Storefront + product pages | Implemented |
| Subdomain routing | Implemented (platform subdomains only) |
| Custom domains | Planned |
| Builder (8 block types, AI layout, publish) | Implemented, no versions |
| Checkout + PayFast | Implemented on sandbox; platform account only (A3); webhook not race-safe (A4) |
| Stock reservations | Planned (Phase 2) |
| Order fulfilment (whole order) | Implemented |
| Refunds, partial fulfilment | Planned |
| Receipts (Resend) | Configured if key set; no retry |
| Meta CAPI purchase events | Implemented if configured |
| Browser pixels | Configured in admin, **not rendered** (demo-level) |
| AI describe / SEO / layout / enhance | Implemented if keys set; 501 otherwise |
| Credits ledger | Implemented; RPC exposure (A1) |
| Platform subscriptions | Planned |
| Buyer accounts | Planned |
| Ops console | Planned |
| Unit / browser tests, CI, lockfile | Missing (Phase 0) |
