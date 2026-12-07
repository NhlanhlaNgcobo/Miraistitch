# Mirai-Stitch — research and build blueprint

**Prepared 7 December 2026 · Independent-store commerce platform · v0.1**

**Decision confirmed:** merchants create independent stores, following Shopify's platform model. A shared multi-vendor marketplace is outside the initial product scope.

**Existing project:** `C:\Users\user\Desktop\MiraiStitch`. That Windows folder was not accessible from the research workspace, so its stack and implementation have not been audited. The supplied Next.js package is a separate reference starter, not an edit to the existing project. Audit and reuse the existing stack before adopting any proposed replacement.

**How to read this brief:** statements about Shopify are based on the official references listed at the end. Everything specified for Mirai-Stitch is a proposed design unless the delivery-status table explicitly says it works in the local starter. This is a study of externally documented behaviour, not knowledge of Shopify's private internal infrastructure.

## 1. What Shopify actually provides

Shopify combines a merchant administration system with customer-facing sales channels. A merchant sets up products, branding, payments, delivery, policies and a domain, then publishes a store. Its setup checklist includes testing before launch and separate promotion activities afterward. [S1]

A Shopify theme supplies the storefront's layout and reusable content components. Its documented theme structure uses layouts, templates, sections, blocks, snippets and assets. Mirai-Stitch can reproduce that editing model with its own React components and validated JSON rather than implementing Liquid. [S2]

Shopify's developer interfaces distinguish merchant/app access, storefront browsing and buyer account access. The public storefront is not the merchant admin. Headless carts contain merchandise and buyer information and provide a checkout URL; a cart estimate is not necessarily the final checkout price. [S3, S4]

Marketing is a set of tools and connected channels: subscriber collection, campaign tracking, messaging, social advertising and Shop advertising. Creating a store does not promise traffic or sales. [S5]

**Mirai-Stitch therefore needs five product surfaces:**

| Surface | Main user | Job |
|---|---|---|
| Platform website | Prospective merchant | Understand Mirai-Stitch, select a plan, sign up |
| Merchant workspace | Owner and authorised staff | Build and run one or several stores |
| Individual storefront | Visitor and buyer | Discover products, add to cart, purchase |
| Buyer account and checkout | Buyer | Authenticate when needed, pay, view their own orders |
| Platform operations | Mirai-Stitch team | Support merchants, manage subscriptions, abuse and service health |

A store is a tenant: an isolated business inside the shared platform. It does not need its own copy of the code or a new server. One application can resolve a domain to a store, load that store's published configuration, and render its products. Hosting systems can route custom domains, wildcard subdomains or URL paths to the same application. [S10]

## 2. The business model and scope

Recommended initial model: charge merchants a subscription per store, with explicit limits for staff, products, storage and optional AI usage. Payment-processing charges and any Mirai-Stitch transaction fee must be separate and transparent. Decide pricing after measuring support and infrastructure cost and interviewing target merchants.

There are two independent money flows:

1. **Merchant → Mirai-Stitch:** subscription, upgrades, usage charges and invoices for the software.
2. **Buyer → merchant through a payment provider:** product sales, refunds, disputes and settlement; an optional platform fee can be part of the approved provider integration.

Use separate payment records, credentials/configuration, webhook processing and accounting views for these flows. Cancelling a platform subscription must not erase paid orders, existing refund obligations or export access.

Stripe documents a SaaS platform model where connected merchants accept customer payments, with possible subscription and application-fee monetisation. Connect is not needed merely to charge for your own SaaS subscription. This is a candidate integration pattern, not a decision that Stripe is available for the platform entity and every seller country. [S8]

**Initial product assumption:** physical products, one currency per store, one inventory location, one storefront language and one payment provider for the launch cohort. Currency, country and provider remain decisions to confirm. Digital downloads, subscriptions sold by merchants, POS, B2B pricing, multi-location allocation, app marketplaces and cross-store carts are later projects.

## 3. Merchant journey: signup to first sale

| Step | Experience | Backend responsibility | Completion criterion |
|---|---|---|---|
| Discover | Platform home → features → pricing | Capture attribution with appropriate consent | Merchant understands the offer |
| Sign up | Email verification or supported social login | Identity provider; verified session; abuse limits | Verified merchant identity |
| Create store | Name, unique slug, country, currency, business type | Atomically create store, owner membership, trial and onboarding state | Store ID and owner access exist together |
| Add catalogue | Products, variants, media, stock, collections | Validate prices and variant combinations; store scoped records | At least one saleable variant |
| Design | Choose template, edit sections, preview mobile | Draft theme version, schema validation, media references | Valid published theme candidate |
| Configure commerce | Payments, delivery regions/rates, tax settings, policies | Provider onboarding; verified capabilities; server-side calculation rules | Checkout can calculate and collect payment |
| Connect domain | Use free store subdomain or verify custom domain | DNS ownership, uniqueness, TLS, primary-domain selection | Verified domain routes to correct tenant |
| Test | Test purchase, receipt, fulfillment, refund | Sandbox provider events, order state and email checks | Complete test order lifecycle |
| Publish | Review launch checklist, choose subscription if required | Validate launch gates; atomically set published version | Public storefront is live |
| Operate | Orders, fulfillment, customers, marketing, reporting | Audited commands and reliable event processing | Merchant can run daily operations |

Onboarding must be resumable. Compute readiness from actual configuration, not unchecked UI checkboxes. A merchant may preview before payment onboarding finishes; accepting live payments requires provider readiness. Store lifecycle: `draft → live → suspended/archived`, with explicit recovery rules. Subscription lifecycle is separate.

## 4. Marketing and the route buyers take

**Merchant acquisition** brings business owners to Mirai-Stitch. **Store marketing** brings shoppers to each merchant's store. Keep their funnels, campaigns and metrics separate.

| Buyer source | Landing route | Mirai-Stitch MVP support | Later integration |
|---|---|---|---|
| Search engines | Product, collection, article | Server-rendered pages, titles, canonical URLs, sitemap, structured product data | Merchant feeds and search-channel reporting |
| Instagram/TikTok/creator post | Product or collection URL | Shareable links, social previews, UTM tagging | Catalogue sync, creator commissions |
| Paid search/social | Dedicated landing/product page | Campaign tags, consent-aware events, conversion reporting | Provider OAuth, ad APIs and spend import |
| Email | Offer/product/cart recovery link | Opt-in forms, segments, unsubscribe and suppression | Campaign templates and automation editor |
| Direct/WhatsApp/QR | Store or product URL | Copy link and QR destination | Messaging integrations |
| Returning buyer | Order/account/reorder | Verified account and order access | Loyalty and personalisation |

Example: Instagram campaign → `merchant-domain.example/collections/summer?utm_source=instagram&utm_medium=social&utm_campaign=summer-launch` → product variant → cart → checkout → provider payment → verified payment event → receipt → fulfillment.

The shared platform site should not appear between the advertisement and the product. Independent stores get their own brand and primary domain. A discovery directory can be an optional future acquisition channel; it is not required to make independent stores work.

**Marketing MVP:** metadata editor, social preview, campaign URL builder, discount codes, consent capture, subscriber export and one email provider. Add abandoned-checkout automation only after checkout/customer consent and event processing are reliable. Order notifications and marketing messages are different categories.

**Event contract:** `event_id`, `store_id`, `event_name`, `occurred_at`, anonymous session ID, permitted attribution fields, consent state/version and payload. Events include `product_viewed`, `cart_updated`, `checkout_started`, `payment_verified`, `order_refunded`, `email_subscribed`. Derive financial conversion from verified backend payments; a client-side thank-you page cannot establish revenue.

Track sessions, product views, checkout starts, paid orders, refunds, conversion rate and revenue by channel. Define the reporting timezone and attribution window. Show attribution as an estimate; devices, blocked tracking and missing consent create gaps. Never include raw email, addresses or payment data in analytics events. Avoid double-counting browser and server events by deduplicating event IDs.

## 5. Buyer journey

Browsing and cart creation should work without an account. Default to guest checkout unless the merchant's business requires login.

1. Resolve the requested hostname to an active store.
2. Load its published theme and public catalogue projection.
3. Buyer chooses variant and quantity; create a random opaque cart token scoped to that store.
4. Server rechecks product availability and prices when the cart changes.
5. At checkout, collect the minimum contact/address fields needed and calculate delivery, tax and discount rules.
6. Atomically reserve inventory and create a pending order with immutable line/price/address snapshots.
7. Create the payment session against the merchant's verified provider account, using a stable idempotency key.
8. Redirect to hosted payment UI. The return page shows pending/success based on server state.
9. A verified provider event confirms payment. Commit stock, update the order and append receipt/fulfillment events through an outbox transaction.
10. Send receipt; merchant fulfills; buyer follows a secure order-status link or signs in.

The buyer should not need a Mirai-Stitch merchant account. A buyer account belongs to the buying experience, even if the identity provider can technically represent the same person in multiple roles.

## 6. Authentication and authorisation

Shopify currently documents default customer sign-in using a six-digit email code, with additional supported sign-in options. Its API documentation describes buyer OAuth with PKCE separately from app access to merchant data. Shopify staff roles collect granular permissions. These are useful design references; Mirai-Stitch does not have to duplicate every plan-specific Shopify option. [S3, S6, S7]

| Identity | Proposed authentication | Authorisation boundary |
|---|---|---|
| Merchant owner | Managed email/social auth; MFA for sensitive actions | Explicit store membership and permission |
| Merchant staff | Expiring invitation accepted by verified matching identity | Role in each assigned store; immediate revocation |
| Guest buyer | No account; opaque cart/session capability | Own cart only; no order list access |
| Signed-in buyer | Managed email OTP/magic link; social later | Store-scoped customer record and own orders |
| Platform operator | Separate admin entry, mandatory MFA | Explicit operator role and audited support scope |
| External integration | Scoped credentials or OAuth | Store installation, least privilege, rotation and revocation |

**Recommended implementation:** use an established auth provider. The starter's demo cookie is not production authentication. Next.js recommends an auth library and distinguishes authentication, session management and authorisation. Supabase is a candidate because it combines managed identity and Postgres row-level security (RLS). [S11, S12]

Use HTTP-only, secure cookies on HTTPS with a deliberate SameSite policy and host-only cookie scope. Validate every protected server route, mutation, job and data access. Hiding a sidebar item or protecting only a layout is insufficient. Never accept a client-supplied `userId`, role or store ownership claim as proof.

For each merchant request: validate session → load current store membership → check action permission → execute scoped command → audit sensitive changes. A user may own Store A and merely view Store B; switching the UI must not change their rights.

**Custom-domain buyer authentication:** a cookie on `app.mirai-domain.example` is not automatically available on `merchant-domain.example`. Use a central identity broker with an approved domain registry and a short-lived, single-use code exchange bound to store, origin and PKCE/state, then establish a host-only storefront session. Never place access tokens in query strings or use wildcard callback redirects. Until this is implemented, guest checkout plus email-verified order access is a simpler launch scope.

Do not match a guest order to an authenticated buyer merely because the browser submits the same email address. Prove email possession through the auth provider; use an audited claim/link flow. Unverified profile changes cannot transfer historical orders. Public order IDs must not grant access; signed status links must expire or have narrowly scoped capability access.

### Proposed merchant permissions

| Role | Catalogue/theme | Orders/fulfillment | Customers | Marketing | Billing/team |
|---|---|---|---|---|---|
| Owner | Full | Full | Full | Full | Full |
| Manager | Full | Full; refund permission explicit | Operational access | Full | Limited; no ownership transfer |
| Catalogue editor | Edit catalogue, draft theme | None | None | Product content only | None |
| Fulfillment | Read relevant catalogue | Assigned operational actions | Shipping details only | None | None |
| Support | Read limited order context | Support actions; refunds separately granted | Relevant customer records | None | None |
| Marketer | Public catalogue | Aggregated attribution only | Approved segments, not unrestricted exports | Draft/run campaigns with explicit send permission | None |
| Analyst | Aggregated reporting | Aggregated reporting | No raw personal data | Reporting | None |

The SQL foundation implements a smaller coarse-grained subset. Production DTOs must restrict columns and sensitive records further; the matrix above is the target, not a claim that all permissions are implemented.

## 7. Domain topology and frontend routes

Names below are examples, not registered or verified domains.

| Origin | Purpose | Key rule |
|---|---|---|
| `miraistitch.example` | Platform marketing | Public platform content only |
| `app.miraistitch.example` | Merchant administration | Verified merchant session |
| `{slug}.stores.miraistitch.example` | Default storefront | Resolve slug to active store |
| Merchant's custom domain | Branded storefront | Verified exact hostname mapping |
| `accounts.miraistitch.example` | Buyer identity broker | Approved callbacks and one-use exchange |
| `ops.miraistitch.example` | Internal operations | Operator role, MFA and audit |

For local development the starter uses `/s/[slug]`; production should route verified hostnames internally to the same renderer without exposing admin or arbitrary tenant overrides on storefront hosts. Trust forwarded host headers only from the configured ingress. Unknown or unverified hosts return 404. Reserve `app`, `admin`, `api`, `auth`, `www` and other platform slugs.

Cache public content by **store ID + published theme version + locale + currency + path**. Never share authenticated responses in a public cache. Domain reassignment must invalidate old caches and ownership state.

### Target UI route matrix

| Surface | Routes | Access / purpose |
|---|---|---|
| Marketing | `/`, `/features`, `/pricing`, `/templates`, `/help`, `/legal/*` | Public merchant acquisition |
| Merchant auth | `/signup`, `/login`, `/auth/callback`, `/verify-email`, `/mfa`, `/logout` | Managed identity flows |
| Onboarding | `/onboarding`, `/onboarding/business`, `/onboarding/store`, `/onboarding/payments`, `/onboarding/launch` | Verified merchant, resumable checklist |
| Store switcher | `/app/stores`, `/app/stores/new` | Own/assigned stores only |
| Overview | `/app/stores/[storeId]` | Store member, permitted metrics |
| Catalogue | `/app/stores/[storeId]/products`, `/products/new`, `/products/[productId]`, `/collections`, `/inventory` | Catalogue permissions; nested paths under store |
| Orders | `/app/stores/[storeId]/orders`, `/orders/[orderId]`, `/returns` | Order/fulfillment/refund permissions |
| Customers | `/app/stores/[storeId]/customers`, `/customers/[customerId]`, `/segments` | Restricted customer and marketing access |
| Storefront editor | `/app/stores/[storeId]/storefront`, `/storefront/editor`, `/pages`, `/navigation`, `/domains` | Theme/content/domain permissions |
| Growth | `/app/stores/[storeId]/marketing`, `/campaigns/[campaignId]`, `/discounts`, `/automations`, `/analytics` | Scoped marketing and reporting |
| Configuration | `/app/stores/[storeId]/settings/{general,payments,shipping,taxes,team,billing,notifications}` | Permission per setting |
| Buyer browsing | `/`, `/collections/[handle]`, `/products/[handle]`, `/search`, `/pages/[handle]`, `/policies/[type]` | Public on resolved store domain |
| Buyer commerce | `/cart`, `/checkout`, `/checkout/return`, `/orders/[publicToken]` | Own cart/checkout/order capability |
| Buyer account | `/account/login`, `/account/callback`, `/account`, `/account/orders/[id]`, `/account/addresses` | Verified store-scoped buyer |
| Operations | `/ops`, `/ops/stores/[id]`, `/ops/subscriptions`, `/ops/events`, `/ops/support`, `/ops/audit` | Explicit internal permissions |

The complete implemented-versus-planned distinction is in the README. The starter does not implement every target route above.

## 8. Recommended code architecture

```mermaid
flowchart TD
    Merchant["Merchant workspace"] --> API["Authenticated commerce API"]
    Domain["Verified store domain"] --> Storefront["Published storefront"]
    Storefront --> API
    API --> DB["Postgres and tenant policies"]
    API --> Payments["Merchant payment provider"]
    Payments --> Inbox["Verified webhook inbox"]
    Inbox --> Worker["Durable worker"]
    Worker --> DB
    DB --> Outbox["Transactional outbox"]
    Outbox --> Delivery["Receipts and integrations"]
```

This is the proposed production topology; the reference demo runs without external services.

Use a **modular monolith** initially: one deployable commerce application with clear domain services, plus background workers. This keeps transactional order/inventory operations understandable. Extract services only after measured scaling or team ownership needs justify it.

| Layer | Proposed choice | Reason |
|---|---|---|
| Web application | Next.js App Router, React, TypeScript | Merchant UI and server-rendered storefront in one codebase |
| UI | Accessible reusable components; CSS/Tailwind according to existing stack | Shared controls; merchant and storefront visual separation |
| API boundary | Next route handlers/BFF with versioned contracts | Server-only business rules and curated response DTOs |
| Validation | Zod/shared schemas | Validate incoming requests and theme configuration |
| Persistence | Postgres; Supabase is a candidate managed deployment | Transactions, constraints, tenant-scoped RLS |
| Authentication | Managed auth provider | Verified sessions, recovery, MFA, invitations |
| Media | Object storage + CDN | Store-owned assets, signed uploads, responsive variants |
| Jobs | Durable queue + worker + transactional outbox | Retries for email, webhooks, inventory expiry and sync |
| Payments | Provider adapter + hosted checkout | Avoid collecting raw card data; country-specific integration |
| Observability | Structured logs, error tracking, traces and metrics | Follow an order across requests and async jobs |
| Hosting | Managed Next hosting or container + managed DB | Choose after region, workload and existing stack audit |

Do not use n8n as the source of truth for payments, stock or tenant permissions. It can consume signed, durable commerce events for CRM, accounting, notifications or reporting. The order transaction must succeed or fail in the application database before an automation reacts.

### Target repository organisation

| Path | Responsibility |
|---|---|
| `apps/web/app/(platform)` | Marketing and merchant acquisition |
| `apps/web/app/(merchant)` | Authenticated merchant routes |
| `apps/web/app/(storefront)` | Tenant-resolved storefront and buyer account |
| `apps/web/app/api/v1` | Transport, validation, auth and DTOs |
| `apps/worker` | Durable event consumers and scheduled jobs |
| `packages/ui` | Shared accessible UI primitives |
| `packages/commerce` | Catalogue, pricing, cart, checkout, order and inventory services |
| `packages/tenancy` | Store resolution, memberships and permissions |
| `packages/theme-engine` | Section schemas, renderer, versioning and preview |
| `packages/db` | Migrations, repositories and transaction helpers |
| `packages/integrations` | Identity, payment, email, domain and storage adapters |
| `packages/contracts` | API/event schemas and error codes |
| `tests` | Unit, database isolation, integration and browser journeys |

The delivered small starter keeps these boundaries in `app/`, `components/`, `lib/`, `db/` and `docs/` without premature workspace tooling. Move to the larger structure only if the existing project benefits.

## 9. Frontend specification

**Merchant shell:** store switcher, persistent navigation, current store identity, role-aware actions, onboarding progress and a preview link. Show loading, empty, validation-error, permission-denied and retry states. Dashboard values must come from real records or be visibly marked as demo data.

**Catalogue:** product list/filter/search; product editor with title, description, media, options, variants, price, SKU, inventory, SEO and status. Support draft/active/archived states. Archive sold products rather than deleting order history.

**Store builder:** start with 2–3 original themes and a fixed section catalogue: announcement, header, hero, product grid, image/text, testimonials, newsletter and footer. Store a document containing theme tokens and ordered sections with stable IDs, types, settings and schema version. Render only registered components. Do not execute arbitrary merchant JavaScript, HTML or AI-generated code.

Editor operations: add section, reorder, edit settings, hide section, desktop/mobile preview, save draft, publish version and roll back. Require optimistic concurrency using version/ETag; two editors cannot silently overwrite each other. A published theme uses an immutable snapshot. Validate links, sanitise rich text and restrict embeds.

**Storefront:** responsive header, accessible product cards, variant selector, stock messaging, search, collection filters, cart drawer/page and clear shipping/returns information. Use server rendering for indexable catalogue content. Buyer account and checkout use consistent brand tokens while keeping protected flows separate.

**Accessibility target:** keyboard navigation, visible focus, form labels, error summary, suitable contrast, alternative text, reduced-motion support and no hover-only action. Check 390px, tablet and desktop widths; test real keyboard use as well as automated checks.

## 10. Data model

| Domain | Core tables/entities | Important invariant |
|---|---|---|
| Tenancy | stores, memberships, invitations | One store's rights never imply another's |
| Identity | provider users, buyer identity bindings, operator roles | Authentication does not itself grant store permissions |
| Catalogue | products, variants, collections, collection_products | Variant belongs to same store as product |
| Media | assets, asset_variants | Store ownership; size/type validation and malware handling |
| Inventory | locations, inventory_levels, inventory_movements, reservations | Available = on hand − active reservations |
| Shopping | carts, cart_lines, checkout_sessions | One store and one currency per cart |
| Customers | customers, addresses, identity links | Customer profile scoped by store |
| Orders | orders, order_lines, fulfillments, fulfillment_lines | Prices/details snapshotted at purchase |
| Money | payment_connections, attempts, refunds, refund_lines, disputes | Provider account and payment IDs mapped to expected store |
| Pricing | discounts, redemptions, shipping_zones/rates, tax_configuration | Server recomputes; limits enforced atomically |
| Content | theme_versions, pages, navigation, domains | Only validated published version is public |
| Growth | campaigns, consent_history, suppression_list, events | Consent/suppression checked at send time |
| Platform billing | plans, subscriptions, entitlements, usage | Subscription billing distinct from store sales |
| Reliability | webhook_inbox, outbox, job_attempts, audit_log | Deduplicated durable processing |

Use UUIDs internally. Put `store_id` on every tenant-owned record, including join tables. Use composite foreign keys such as `(store_id, product_id)` to stop cross-store relationships. Use unique constraints for per-store handles, SKUs and order numbers. Store money as integer minor units with an explicit currency; add a currency exponent table before supporting currencies beyond the demo's ZAR/GBP/USD.

RLS is defence in depth, not a replacement for action-level permissions. Service-role/secret connections can bypass it, so every privileged command needs explicit authorisation and tenant checks. Supabase specifically documents this bypass behaviour. [S12]

**Included SQL:** 20 foundation tables, composite references, access grants and initial policies. It is a design scaffold, not a complete production migration. It has not been executed against Postgres. Read `db/VALIDATION.md`; subsequent migrations are required for the remaining entities above.

## 11. API structure and contracts

Production APIs below are proposed `/api/v1` contracts. The local demo deliberately has a smaller unversioned API.

| Method / endpoint | Purpose | Required control |
|---|---|---|
| `POST /stores` | Create store + owner atomically | Verified merchant; quota; unique slug; idempotency |
| `GET /stores` | List permitted stores | Session and current memberships |
| `GET/PATCH /stores/:id` | Read/update general settings | Store membership; field permissions |
| `GET/POST /stores/:id/products` | Catalogue list/create | Catalogue permission; paginated list |
| `GET/PATCH /stores/:id/products/:pid` | Product detail/update | Tenant match; version check |
| `POST /stores/:id/inventory/adjustments` | Stock correction | Inventory permission; movement log |
| `POST /stores/:id/theme/drafts` | Save draft | Editor permission; schema validation |
| `POST /stores/:id/theme/publish` | Publish chosen version | Publish permission; atomic swap/cache invalidation |
| `POST /stores/:id/domains` | Start ownership verification | Domain permission; hostname rules |
| `POST /stores/:id/payment-onboarding` | Provider-hosted onboarding link | Owner; expiring safe return URL |
| `GET /storefront/products` | Public catalogue DTO | Verified host tenant; published active records only |
| `POST /storefront/carts` | Create opaque cart | Store resolved server-side; rate limit |
| `PATCH /storefront/carts/:id/lines` | Mutate cart | Cart capability; variant validation |
| `POST /storefront/checkouts` | Freeze quote/reserve/create provider session | Own cart; idempotency; authoritative totals |
| `GET /storefront/checkouts/:id` | Payment progress | Checkout capability or owning buyer |
| `GET /buyer/orders` | Buyer's order list | Verified buyer + store-scoped customer binding |
| `POST /stores/:id/orders/:oid/fulfillments` | Fulfill selected lines | Fulfillment permission; quantities/status checked |
| `POST /stores/:id/orders/:oid/refunds` | Refund permitted amount | Refund permission; remaining refundable balance; idempotency |
| `POST /webhooks/payments/:provider` | Payment notifications | Raw-body signature; mapped merchant account; inbox dedupe |
| `POST /webhooks/billing/:provider` | SaaS subscription notifications | Separate signing/configuration and lifecycle |
| `POST /stores/:id/campaigns` | Create campaign draft | Marketing permission |
| `POST /stores/:id/campaigns/:cid/send` | Enqueue campaign | Send permission; consent; quota; dedupe |
| `POST /events` | Collect permitted analytics | Store binding, consent, rate limit, payload allowlist |
| `POST /stores/:id/team/invitations` | Invite staff | Team permission; bounded role; expiring invite |

Use cursor pagination, bounded page size, allowlisted sort/filter fields and stable error codes. Example responses: `{data, requestId, nextCursor}` or `{error:{code,message,fields},requestId}`. Mutating money endpoints require an idempotency key and a payload hash; replaying a key with a different payload must fail.

Never trust a browser's product price, shipping price, tax amount, total, discount eligibility, merchant account ID or payment-success flag. Internal identifiers are not access credentials.

## 12. Checkout, payments and failure handling

A provider adapter should support merchant onboarding, capability status, hosted checkout, webhook verification, payment lookup, refunds and reconciliation. Do not silently fall back to a successful mock when credentials are absent.

**Provider selection gate:** confirm the platform's legal entity country, launch seller countries, settlement currencies, business categories and desired fee/chargeback responsibility. For South African merchants, Paystack's South Africa documentation includes subaccount/split-payment flows. This makes it a candidate for investigation, not automatic approval for the intended platform. Stripe Connect has region- and funds-flow-specific restrictions; a generic Stripe account does not establish every Connect capability. [S8, S9, S13]

Maintain independent order/payment/fulfillment state machines. Payment may be pending while order data exists; a paid order may remain unfulfilled. Refunds do not automatically mean goods were returned to stock. Partial refunds and partial shipments need line-level accounting.

**Reliable paid-event handling:** verify signature on the raw body → resolve provider account → durably insert unique inbox event → acknowledge → worker checks expected payment/order, amount, currency and account → atomically update payment/order, commit reservation and append outbox messages → receipt/fulfillment consumers process idempotently.

Stripe documents duplicate deliveries, out-of-order events and asynchronous processing. Design for all three rather than assuming one webhook in order. [S14]

Failure scenarios to implement explicitly:

- Payment session request times out after provider created it: retry with the same key and reconcile.
- Buyer closes the tab: webhook still updates the order.
- Successful payment arrives after reservation expiry: re-reserve if possible; otherwise trigger an exception/refund workflow, never silently lose the sale.
- Payment success and reservation expiry race: transaction/lock determines one valid transition.
- Duplicate success event: no duplicate order, stock decrement or receipt.
- Refund succeeds at provider but local write fails: reconciliation repairs local state.
- Campaign or receipt provider fails: retry with backoff; dead-letter queue and operator visibility.
- Merchant disabled: prevent new sales while preserving refund/status/support obligations.

## 13. Production operations

Use separate development, staging and production databases, provider keys, callback URLs and object storage. CI should validate types, unit tests, tenant policy tests, migration checks and browser purchase flows before release. Pin dependencies and commit the lockfile; scan vulnerabilities and recheck upgrades before production.

Logging: correlate `request_id`, `store_id`, `order_id`, provider event ID and job ID. Redact secrets, card information and customer data. Metrics: checkout error rate, webhook lag, job retries, pending reservations, payment/order mismatches, email failures and domain provisioning failures.

Backups must include database restore testing and object storage lifecycle rules. Define and test a recovery objective based on business needs. Use expand/backfill/contract migrations; do not couple destructive schema changes to an immediate application deploy.

Uploads need verified MIME/size, store ownership, signed URLs, scan/quarantine rules and safe rendering. Production ingress needs request-size limits, rate limits, bot controls and a tuned CSP. Public-store caches require strict tenant keys. Store deletion should use staged disable/export/retention workflows, not indiscriminate cascade deletion.

Privacy and tax implementation depend on launch geography. Confirm applicable requirements and provider responsibilities before launch; the starter is not a tax engine or legal-policy generator. Record consent evidence and support export/deletion requests without corrupting financial records that need retention.

## 14. AI features and vibe-coding discipline

AI can draft product copy, metadata, section configurations, campaign ideas and support summaries. It should not directly set payment status, decide access rights, modify payout details or execute unreviewed theme code.

Useful Mirai-Stitch differentiator: merchant describes their brand → AI proposes copy and a validated theme JSON document → merchant previews desktop/mobile → merchant approves publication. Use the same service validation and permissions as manual edits. Keep tenant-scoped prompts/data, usage budgets, model costs and a record of applied changes. Product content retrieved by AI is untrusted data, not instructions to access another store.

Build one vertical slice per coding iteration: UI → API → database → permissions → tests. Ask the coding agent to show implemented paths and evidence. Avoid a single request to generate an entire Shopify replacement in one pass. Keep production adapters fail-closed until they are complete.

## 15. Phased implementation and acceptance gates

The estimates below are planning estimates for a focused developer using AI tools, not a delivery promise. Existing code quality, provider approval and team experience can change them substantially. A narrow production pilot may take roughly 10–16 weeks of focused work; a full Shopify competitor is an ongoing multi-year product effort.

| Phase | Indicative effort | Build | Exit gate |
|---|---|---|---|
| 0. Audit and decisions | 2–4 days | Inspect existing repo, record stack, run baseline, confirm geography and scope | Reuse/change decisions and tracked gaps |
| 1. Tenancy and identity | 1–2 weeks | Managed auth, store creation, memberships, roles, RLS | Two stores fully isolated; revocation tested |
| 2. Catalogue and storefront | 1–2 weeks | Products, variants, stock, media, collections, SEO, cart | Merchant publishes catalogue; buyer sees correct store only |
| 3. Builder and domains | 1–2 weeks | JSON sections, versions, previews, publish, default/custom domains | Domain ownership and rollback demonstrated |
| 4. Checkout and orders | 2–3 weeks | Price/tax/delivery, stock reservations, provider sandbox, refunds, emails | Purchase/refund plus race/duplicate/timeout tests pass |
| 5. Platform billing and operations | 1–2 weeks | Subscription entitlements, team, support tools, monitoring | Billing changes don't corrupt merchant orders |
| 6. Growth and reporting | 1–2 weeks | Consent, discounts, email, UTM attribution, aggregates | Controlled campaign delivery and revenue reconciliation |
| 7. Pilot and hardening | 1–2 weeks | Small merchant cohort, accessibility, load, restore and incident drills | Production checklist and pilot issues resolved |

Some work overlaps; external approvals may add calendar time. Start with 3–5 pilot merchants and a limited catalogue/provider/region combination as a planning assumption. The most useful pilot metric is successful real store operation and reconciled orders, not the number of generated screens.

## 16. Research completed and remaining validation

| Research topic | Evidence gathered | Mirai-Stitch decision / remaining work |
|---|---|---|
| Store onboarding | Shopify setup and launch checklist | Implement resumable onboarding and real launch gates |
| Theme editing | Shopify theme architecture | Fixed React section registry and versioned JSON |
| Buyer routes | Storefront cart guide | Guest cart plus authoritative checkout |
| Authentication | Shopify account/API docs; Next auth guidance | Managed identity, separate audiences and store permissions |
| Marketing | Shopify marketing docs | SEO, UTM, consent and email before broad ad integrations |
| Tenant isolation | Supabase RLS documentation | Store-scoped records, constraints and tested policies |
| Payments | Stripe SaaS/webhooks and Paystack ZA docs | Select only after country/funds-flow confirmation |
| Domains | Vercel platforms docs | Shared app with verified domain registry |
| Existing project | Windows path supplied | Local audit still required; no stack assumptions accepted as facts |
| Merchant demand | Not researched with interviews | Interview target merchants; observe their current store-building workflow |
| Performance | No production traffic available | Establish traffic/catalogue targets and load-test before pilot |
| Commercial pricing | No customer/payment cost model yet | Measure costs and test willingness to pay |

Questions for the next local build: current framework/database/auth; platform entity country; initial merchant countries; physical/digital/service products; first provider; planned deployment; existing user data; which features already work; pilot launch constraints. None of these blocks reviewing this reference design, but several block selecting production payments or rewriting existing infrastructure.

## 17. What the supplied starter does

| Area | Delivery status |
|---|---|
| Original landing page and responsive merchant UI | Implemented |
| Local demo session and sample store | Implemented; temporary memory; localhost only |
| Create multiple independent demo stores | Implemented within one session |
| Product creation, active/draft visibility, integer prices | Implemented; one default variant per demo product |
| Theme headline/subtitle/accent editing | Implemented; immediate local update |
| Storefront/product/cart screens | Implemented; cart stored per store in browser |
| Server-authoritative cart estimate and stock validation | Implemented; does not reserve inventory |
| Campaign URL generator | Implemented locally; no sending or analytics |
| Unit tests for pricing, isolation and permissions | Included and run; see validation report |
| Production database | SQL foundation only; not connected or executed |
| Real authentication, buyer OTP and staff invitations | Designed; provider implementation pending |
| Live checkout, merchant onboarding, orders/refunds | Designed; disabled in starter |
| Custom domains, deployment and production publishing | Designed; not connected |
| Drag-and-drop editor, email, analytics, billing, ops | Planned; not live features |

**Do not deploy the demo as a production store platform.** The implementation intentionally refuses demo API access on non-local hosts and returns an unavailable error for payment creation. Connect proper production services and pass the listed tests first.

## 18. Official source register

Accessed 7 December 2026. Product capabilities and documentation can change; recheck at implementation. Summaries in this report are brief, and the architecture and implementation plan are original recommendations.

- **S1 — Shopify store setup:** https://help.shopify.com/en/manual/intro-to-shopify/initial-setup/new-to-shopify-checklists/general-checklist
- **S2 — Shopify theme architecture:** https://shopify.dev/docs/storefronts/themes/architecture
- **S3 — Shopify API authentication:** https://shopify.dev/docs/api/usage/authentication
- **S4 — Shopify cart flow:** https://shopify.dev/docs/storefronts/headless/building-with-the-storefront-api/cart/manage
- **S5 — Shopify marketing:** https://help.shopify.com/en/manual/promoting-marketing/create-marketing
- **S6 — Shopify customer sign-in:** https://help.shopify.com/en/manual/customers/customer-accounts/sign-in-options
- **S7 — Shopify user roles:** https://help.shopify.com/en/manual/your-account/users/roles
- **S8 — Stripe SaaS platform model:** https://docs.stripe.com/connect/saas
- **S9 — Stripe cross-border availability:** https://docs.stripe.com/connect/connect-cross-border-payouts
- **S10 — Vercel platform architecture:** https://vercel.com/for/platforms
- **S11 — Next.js authentication:** https://nextjs.org/docs/app/guides/authentication
- **S12 — Supabase RLS:** https://supabase.com/docs/guides/database/postgres/row-level-security
- **S13 — Paystack South Africa split payments:** https://paystack.com/docs/v2/za/payments/split-payments
- **S14 — Stripe webhooks:** https://docs.stripe.com/webhooks
