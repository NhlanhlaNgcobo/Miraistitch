# Mirai-Stitch — prompt for Claude Code in the existing Windows project

Open `C:\Users\user\Desktop\MiraiStitch` in your terminal or editor and launch Claude Code there. Put the blueprint somewhere readable inside the project, preferably `docs/mirai-stitch-reference/`, then paste the prompt below. The separate starter is reference code: do not copy it over your existing files wholesale.

---

You are working on Mirai-Stitch, an independent-store commerce platform inspired by Shopify's capabilities. Work in `C:\Users\user\Desktop\MiraiStitch`. Merchants create and operate their own stores; buyers visit each merchant's own storefront. A shared marketplace and cross-store cart are outside the MVP.

Read all applicable AGENTS.md/CLAUDE.md instructions and `docs/mirai-stitch-reference/Mirai-Stitch_Research_and_Build_Blueprint.md` if present. If that file is elsewhere, locate it in the project. Treat the reference starter as a design example, not a mandate to replace the existing stack.

## First: audit what already exists

1. Confirm working directory and git status. Preserve all existing user changes. Do not reset, delete, overwrite uncommitted work or create a new unrelated project.
2. Inspect package manifests, lockfiles, frontend routes, backend services, database schemas/migrations, auth, payment integrations, environment examples, deployment settings and existing tests. Do not print secrets or customer records.
3. Run the current build/typecheck/test commands when available. Record baseline failures before changing code.
4. Write `docs/MIRAI_STITCH_AUDIT.md`: current stack; implemented journeys; mocked screens; missing backend; tenant/security gaps; useful components to retain; smallest next implementation slice.
5. Write `docs/MIRAI_STITCH_BUILD_PLAN.md`: prioritised phases, dependencies, acceptance criteria and remaining product decisions. Retain compatible existing frameworks, routing and design components. Explain any migration instead of rewriting automatically.

Then implement the earliest incomplete vertical slice below. Continue through authorised, locally testable work. Ask only for a decision or access that truly blocks a dependent step; do not ask me to reconfirm routine implementation. Record provider-dependent features as blocked without fabricating success.

## Product model

- Five surfaces: platform marketing, merchant administration, each store's public storefront, buyer checkout/account, internal operations.
- One merchant identity may access multiple stores through memberships; role is per store.
- Each tenant-owned record, query, mutation, cache entry, job and object-storage reference is scoped to its store.
- Start with one currency and inventory location per store, physical products and one provider for the launch cohort.
- Keep subscription billing from merchant to Mirai-Stitch separate from buyer payments to a merchant.
- Domain names in the reference are placeholders. Use actual configured domains and verify ownership before activating custom domains.

## Implementation order

### A. Identity and tenancy

Use the established auth integration if suitable; otherwise use a managed provider. Implement verified merchant signup/login/logout, safe callbacks, current-session validation, store creation, store switcher and per-store membership authorisation. Atomically create store + owner. Add invitation and role mechanisms only after ownership is safe. Every server action and endpoint enforces authorisation. No demo header or query parameter can grant production identity.

Add database constraints and policies for tenant isolation. Test positive and negative cases using two merchants, two stores and restricted staff. The service/secret key must stay server-side; privileged service calls need explicit store checks. Migrations must be incremental and compatible with existing data.

### B. Catalogue to storefront

Implement product/variant/media/collection models; draft/active/archived states; integer money; SKU and handle constraints; stock records. Build or finish catalogue listing/editor and the store renderer. Return public DTOs rather than raw internal records. Add title/description metadata, sitemap and canonical URLs. Resolve store from a trusted domain registry in production and an explicit dev path locally. Unknown domains fail closed.

### C. Builder and publication

Use a fixed section registry with typed, validated JSON settings. Support draft versions, section reorder, mobile preview, publish and rollback. Do not execute arbitrary generated JavaScript or unsanitised HTML. Add optimistic concurrency to avoid overwriting another editor's work. Published content is an immutable snapshot. Build domain verification and TLS provider integration behind an adapter.

### D. Cart and checkout

Guest cart first. One cart belongs to one store. Use random cart capabilities/session cookies; derive prices, discounts, tax and shipping on the server. Verify variant ownership and stock. Add atomic stock reservations with expiry and immutable order snapshots. Create provider checkout with a stable idempotency key and request hash. Use hosted payment collection. Return an unavailable error if payment integration is missing; never mark an order paid from a browser flag.

Verify raw webhook signatures, persist a deduplicated inbox and process via durable jobs. Map provider account/payment IDs to the expected store/order, amount and currency. Handle out-of-order events, duplicate delivery, provider timeouts and late success after reservation expiry. Atomically update payment/order/inventory/outbox state. Add reconciliation and visible operator exceptions.

### E. Operations and buyer accounts

Implement order detail, fulfillment, line-level partial quantities, tracking, refund permission and partial refund accounting. Buyer access must prove identity and ownership, not merely match a submitted email. For custom-domain login, use an approved callback registry and safe short-lived exchange; don't assume app cookies are shared across unrelated domains. Keep guest checkout if this account flow is not ready.

### F. Platform billing and growth

Implement subscriptions, plan entitlements and billing webhooks separately from merchant sales. Add consent/suppression history, UTM campaign links, discount validation and an email provider with retries. Campaign sends must be authorised, deliberate and consent-aware. Analytics revenue derives from verified backend payments. n8n may consume signed business events but must not own inventory or payment truth.

## Frontend quality

Keep Mirai-Stitch's own identity. Use the current visual language where coherent; the reference uses warm off-white, dark forest, sage accents, restrained typography and simple storefront imagery. Screens must be responsive and accessible. Implement loading/empty/error/forbidden states, form validation, action progress and honest connection status. Never fill production dashboards with unlabelled fabricated revenue or fake successful integrations.

Required main merchant sections: overview, products/collections/inventory, orders, customers, storefront/theme/pages/navigation/domains, marketing/discounts, analytics and settings/team/payments/shipping/taxes/billing. Only expose working actions; label planned screens clearly.

## Required evidence per slice

- Changed files and purpose.
- Applicable typecheck/build/unit/integration results.
- Tenant tests including reads, writes, foreign references and role revocation.
- Browser journey at mobile and desktop widths when frontend changes.
- Payment tests for duplicates, out-of-order events, timeout/idempotency, wrong amount/currency/account and stock race before any real-money rollout.
- Migration notes and rollback/recovery strategy when persistence changes.
- An honest matrix of implemented, demo, configured, blocked and planned features.

Do not deploy or send live campaigns as part of the local implementation. Do not request or print secrets in chat. Use the project's local environment/secrets mechanism and placeholders in examples. Do not change provider choice without confirming platform/seller-country eligibility and the intended funds flow.

Start with the repository audit, then implement the smallest missing end-to-end foundation. Avoid broad rewrites and leave the project runnable after each phase.
