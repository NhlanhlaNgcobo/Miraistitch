# Mirai-Stitch — repository audit

**Date:** 7 December 2026 · **Commit audited:** `9527adb` (branch `main`, clean apart from the untracked `Miraistitchv1/`)
**Compared against:** `Miraistitchv1/Mirai-Stitch_Research_and_Build_Blueprint.md` and `Miraistitchv1/Claude_Code_Build_Prompt.md`

This audit reads the code. It does not test a live database, because none is configured on this machine (see section 3). Findings that depend on database behaviour are marked **(DB-verify)**: they follow from standard Postgres/Supabase defaults and still need confirming against a real project.

---

## 1. What is in the repository

The repo holds three unrelated things:

| Path | What it is | Status |
|---|---|---|
| `app/` | **The real platform.** Next.js 14.2 App Router + TypeScript, Supabase (Postgres, Auth, RLS) and PayFast | Active; builds |
| `index.html`, `app.html`, `builder.html`, `store.html`, `styles.css`, `app.js`, `vendor/`, `images/` | Static marketing site and a click-through prototype that keeps its state in `localStorage` (`miraistitch_v1`, `miraistitch_layout`, `miraistitch_cart`) | Prototype; no backend |
| `dstt-revamp/`, `audit-dstt/` (~41 MB) | Work for a different client (DSTT) | Unrelated to Mirai-Stitch |
| `research/`, `skills/` | Earlier research notes and Claude skill packs | Reference |
| `Miraistitchv1/` | The new blueprint and build prompt | Untracked |

**The blueprint's recommended stack already exists in `app/`:** Next.js, Postgres with RLS, managed auth, and server-side price checks. No stack migration is needed. The work is to harden and extend `app/`, not to replace it.

## 2. Current stack (`app/`)

| Layer | Present | Notes |
|---|---|---|
| Framework | Next.js `^14.2.35`, React 18.3.1, TypeScript 5 | App Router, server actions, route handlers |
| Database | Supabase Postgres, 3 migrations (`0001_init`, `0002_ai_credits`, `0003_marketing`) | RLS enabled on every table |
| Auth | Supabase magic link (`/login`, `/auth/callback`) | Merchants only; no buyer accounts |
| Payments | PayFast redirect + ITN webhook | **One platform-wide merchant account** (see A3) |
| AI | Anthropic text (describe, SEO, layout), Replicate background removal | Behind an auth/ownership/rate-limit guard; credits ledger |
| Email | Resend receipt, sent inline from the webhook | Optional; no retry |
| Marketing | Meta CAPI server events, product feeds (XML/CSV), pixel settings | Browser pixels never rendered (see C4) |
| Validation | Hand-written per route | No Zod or shared schemas |
| Tests | `scripts/rls-isolation.test.mjs` (needs a live Supabase) | No unit, integration or browser tests |
| Lockfile | **None** | `node_modules` installed with no `package-lock.json` committed |
| Lint | `next lint` script, no ESLint config | Running it starts an interactive setup |

## 3. Baseline results

| Check | Result |
|---|---|
| `npx tsc --noEmit` | **Pass**, 0 errors |
| `npx next build` | **Pass**: 23 routes, 1 middleware, no warnings except webpack cache notices |
| `npm run lint` | Not run: no ESLint config; the command would prompt interactively |
| `node scripts/rls-isolation.test.mjs` | **Cannot run.** No `app/.env.local`, no Supabase CLI, Docker or psql on this machine |
| Unit tests | None exist |

## 4. Journeys that work today (code-level)

1. **Merchant sign-in:** magic link → `/auth/callback` → `/admin`.
2. **Create a store** (single store, via server action), then **products**: create/edit/delete, active toggle, slug, SKU, SEO fields, compare-at price, tags.
3. **Storefront** `/s/[slug]`: renders the published layout blocks and active products; product detail pages with metadata, canonical URL and JSON-LD.
4. **Builder** `/admin/design`: block list (8 fixed types), AI layout generation, publish. No drafts, versions or rollback.
5. **Checkout:** cart (localStorage) → `POST /api/checkout` recomputes prices from the database, checks stock, creates a pending order → PayFast redirect → ITN marks it paid and decrements stock → Resend receipt → Meta CAPI purchase event.
6. **Orders admin:** list, filter, detail, mark fulfilled or unfulfilled.
7. **Settings:** name, tagline, slug, VAT rate, shipping rates.
8. **Credits:** buy packs through PayFast; spend on image enhancement (row-locked, refunded on failure).
9. **Feeds:** `/s/[slug]/feed.xml` and `feed.csv` for Google/Meta catalogues.
10. **Subdomain routing:** `<slug>.miraistitch.co.za` and `<slug>.localhost` are rewritten to `/s/<slug>` in middleware.

## 5. Findings

Ordered by severity. **A = fix before any real merchant or real money. B = fix before a pilot. C = gaps.**

### A — critical

**A1. Anyone, even signed out, can call the money and stock functions directly. (DB-verify)**
`grant_credits`, `spend_credits`, `decrement_stock` and `next_order_number` are `SECURITY DEFINER` functions in the `public` schema ([0001_init.sql:126-137](../app/supabase/migrations/0001_init.sql), [0002_ai_credits.sql:133-185](../app/supabase/migrations/0002_ai_credits.sql)). No migration revokes `EXECUTE`. Postgres grants `EXECUTE` to `PUBLIC` by default, and Supabase exposes `public` functions at `/rest/v1/rpc/*` with the public anon key. Consequences:
- Anyone can grant any store unlimited paid image credits: `rpc('grant_credits', {sid, n: 1000000, why: 'x'})`.
- Anyone can zero any product's stock: `rpc('decrement_stock', {pid, q: 999999})`.
- Anyone can drain another store's credits or advance its order numbers.

The header of `0002` says credits move "only through security-definer functions called by the server with the service role". Nothing enforces that. `rls-isolation.test.mjs` tests table writes only, not RPCs, so it would still pass.

**A2. The admin only works for the platform's first merchant.**
All seven admin pages load `stores` with no owner filter and take `stores[0]` ([admin/layout.tsx:28](../app/src/app/admin/layout.tsx), [admin/page.tsx:16](../app/src/app/admin/page.tsx), and orders, products, design, marketing, settings, credits). The comment says "RLS limits these to the signed-in owner's rows", but `stores_read` is `using (true)` ([0001_init.sql:93](../app/supabase/migrations/0001_init.sql)), so every merchant gets every store, oldest first. A second merchant sees the first merchant's store name and public products as their own, never sees the "Create your store" form, and RLS then quietly blocks their writes. In practice the platform supports one merchant.

**A3. Every buyer payment goes into one platform-owned PayFast account.**
`buildCheckoutFields` always uses `PAYFAST_MERCHANT_ID` / `PAYFAST_MERCHANT_KEY` from the environment ([payfast.ts:46](../app/src/lib/payfast.ts)). Product sales and the platform's own credit-pack sales land in the same account and go through the same webhook. Mirai-Stitch would be collecting merchants' revenue and owing it to them. The blueprint requires two separate money flows (§2) and a per-merchant provider account (§12). This is a **product, legal and commercial decision** (PayFast per-merchant credentials, PayFast split payments, Paystack subaccounts, …), not something to choose in code.

**A4. The payment webhook can lose a paid order or process it twice.**
[notify/route.ts](../app/src/app/api/payfast/notify/route.ts):
- *Double processing:* `if (status === "COMPLETE" && order.status !== "paid")` (line 79) reads, then writes in a separate step. Two concurrent ITN deliveries can both pass the check, so stock is decremented twice and two receipts go out.
- *Lost payment:* every path returns `200 OK`, including when the database update fails. PayFast then stops retrying and a real payment is never recorded. There is no inbox table to replay from.
- *Out-of-order events:* a `CANCELLED` notification arriving after `COMPLETE` (line 109) overwrites a paid order with `cancelled`.
- *Oversell:* `decrement_stock` clamps at `greatest(0, …)`. If stock ran out while the buyer was paying, the oversell is hidden instead of flagged.
- The receiving `merchant_id` is not compared with the expected account.

### B — high

**B1. Store data is publicly readable, including suspended stores and owner IDs.** `stores_read using (true)` returns every column of every store to anonymous callers: `owner_id` (auth user UUIDs), `order_seq` (order volume) and `status`. Storefront pages pass `select("*")` store rows into client components, so `owner_id` is also serialised into page HTML. `products_public_read` and the storefront ignore `stores.status`, so a suspended store keeps selling.

**B2. `credit_drift` view leaks every store's balance. (DB-verify)** Views default to `security_invoker = off` and Supabase grants `select` on new `public` objects to `anon`, so `/rest/v1/credit_drift` returns every store's balance and ledger total to anyone ([0002_ai_credits.sql:196](../app/supabase/migrations/0002_ai_credits.sql)).

**B3. No membership model.** Ownership is `stores.owner_id`; `owns_store()` is the only permission check. There are no staff, roles, invitations or revocation, and no store switcher (blueprint Phase 1).

**B4. Store creation is not validated.** The `createStore` action ([admin/page.tsx:39](../app/src/app/admin/page.tsx)) does not check reserved slugs (`admin`, `api`, `www` …), does not report unique-slug conflicts (they fail silently), and allows slugs like `-` or `---`. The settings page can rename a slug to the same values. Reserved names are enforced only in middleware, not in the database.

**B5. Checkout neither reserves stock nor validates input.** [checkout/route.ts](../app/src/app/api/checkout/route.ts):
- Stock is checked at line 49 but not held, so concurrent buyers can both pay for the last unit.
- Duplicate `productId` lines are checked separately, never as a combined total.
- An unknown `shipMethod` silently becomes free shipping (line 55).
- `order_items` insert errors are ignored, so an order can exist with no lines.
- There is no idempotency key and no rate limit.
- The store's `status` is not checked.

**B6. Merchant scripts could reach the admin origin.** The storefront is served at `/s/[slug]` on the same origin as `/admin`, and `@supabase/ssr` session cookies are readable by JavaScript. Pixel IDs are saved with only a length limit and interpolated straight into inline `<script>` blocks ([Pixels.tsx:46,58,74](../app/src/components/Pixels.tsx)). The component is **not mounted today**, so this cannot be exploited yet. Wiring it up as written would let a merchant run script in any signed-in merchant's session who visits their store. JSON-LD on product pages also uses raw `JSON.stringify` inside `<script>` without escaping `<`.

**B7. The auth callback ignores errors.** [auth/callback/route.ts:10](../app/src/app/auth/callback/route.ts) discards the `exchangeCodeForSession` result and always redirects to `/admin`. There is no `next` parameter, which is fine, but failures go unreported.

### C — gaps against the blueprint

| # | Gap |
|---|---|
| C1 | No variants, options, collections, media library or inventory movements. One `stock` integer per product. |
| C2 | Builder has no drafts, version history, rollback, optimistic concurrency or mobile preview. Manual publish whitelists block *types* but not *props*. |
| C3 | No buyer accounts or order-status links. The thank-you page is static, which is safe but uninformative. |
| C4 | Browser pixels are configured in admin but never rendered. Admin shows "connected" for an integration that does nothing on the storefront. |
| C5 | No platform subscription billing, plans or entitlements. Credits are the only merchant→platform charge. |
| C6 | No refunds, partial fulfilment, tracking numbers, discounts, tax calculation (VAT stored, never applied), customers table, consent records or email marketing. |
| C7 | No custom-domain registry. Middleware handles `*.miraistitch.co.za` and `*.localhost` only. Unknown hosts fall through to the platform site rather than returning 404. |
| C8 | No operations surface (`/ops`), audit log, outbox or background worker. The receipt and Meta CAPI calls run inline in the webhook. |
| C9 | No sitemap or robots for storefronts. |
| C10 | No lockfile, no CI, no ESLint config, no unit tests. |

## 6. Mocked or prototype-only screens

- **The whole root static site** (`app.html`, `builder.html`, `store.html`): localStorage demo. Its drag-and-drop builder and motion design are richer than `app/`'s builder but have no backend.
- `index.html`: pricing (R0 / R290 / R690) and the testimonial are placeholders (per `SITE.md`).
- `/admin/marketing`: pixel "connected" status (C4).
- `app/supabase/seed.sql`: demo store with emoji images replaced by stock product photos.

## 7. Worth keeping

- **Server-side price recomputation** in checkout; never trusts client totals.
- **Credits ledger design**: append-only ledger, cached balance, row-locked spend, idempotent `(reason, ref)`, drift view. Sound once A1 and B2 are fixed.
- **AI guard** ([lib/ai/guard.ts](../app/src/lib/ai/guard.ts)): session → explicit ownership → per-store rate limit → audited job. The template for every privileged endpoint.
- **AI layout output whitelisting**: per-type prop allowlist with length clamps. Reuse it for manual publish.
- **Middleware tenancy rewrite** with a reserved-subdomain list and a careful cookie/rewrite merge.
- **Product SEO**: per-tenant unique slug index, metadata, canonical, JSON-LD, feeds.
- **`rls-isolation.test.mjs`**: good structure; extend it rather than replace it.
- **`.env.example`**: every variable documented, and features degrade to 501 when keys are missing (honest "not configured" states).
- Design language: porcelain / stone-ink / gold, Cormorant + Hanken Grotesk, the "stitch" seam. Keep it. The blueprint's "forest/sage" palette is a reference, not a requirement.

## 8. Smallest next implementation slice

**Slice A1+A2: lock down the database functions and make tenancy multi-merchant.** It is entirely local, needs no provider decisions, and fixes the two issues that block any second merchant.

1. Migration `0004_tenancy.sql`:
   - `revoke execute … from public, anon, authenticated` on every SECURITY DEFINER function; grant to `service_role` only.
   - Revoke `credit_drift` from `anon`/`authenticated`.
   - `store_members(store_id, user_id, role)` with a backfill of existing owners.
   - `owns_store()` reimplemented on memberships, plus a `has_store_role()` helper.
   - Public store reads restricted to active stores, with column grants that drop `owner_id`/`order_seq` for `anon`.
   - Atomic `create_store()` RPC (store + owner membership + reserved-slug check).
2. `app/src/lib/tenancy.ts`: `requireStore(storeId, permission)` plus a validated "current store" cookie. Replace all seven `stores[0]` lookups. Add `/admin/stores` (list, switch, create).
3. Tests: extend `rls-isolation.test.mjs` with RPC calls by anon and by tenant B, a second store per merchant, and role revocation. Add `node:test` unit tests for slug rules and the permission matrix that run without Supabase.

Then **A4** (atomic `mark_order_paid` function + webhook inbox) as the second slice. It is also local and provider-agnostic. **A3** waits on the payment-provider decision.
