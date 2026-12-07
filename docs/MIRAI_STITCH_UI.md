# Mirai-Stitch UI demo (mock data)

A working, clickable version of the merchant product, built on mock data so the UI and UX can be judged before the backend exists. Nothing here touches Supabase, PayFast or email.

## Run it

```bash
cd app
npm run dev
```

| URL | What it is |
|---|---|
| `/` | Landing page |
| `/app/stores/new` | The store builder: four questions, then a drafted storefront |
| `/app/stores` | Merchant workspace: pick a store |
| `/app/stores/st_northgate` | A live store with about 100 orders |
| `/app/stores/st_kloof` | A new draft store with its launch checklist |
| `/app/stores/st_ilanga` | A store where you have the Catalogue role (shows locked areas) |
| `/shop/northgate` | The buyer-facing storefront, cart, checkout and order status |

Demo data lives in the browser (localStorage key `miraistitch_demo`). Use **Reset** at the bottom of the workspace sidebar to go back to the seed.

## What is real and what is mocked

| Area | In this demo | Still to build |
|---|---|---|
| Stores, roles, permissions | Three stores; five roles; locked states driven by `ROLE_PERMISSIONS` | Supabase tables, RLS, invitations by email |
| Products and stock | Full editor, variants, stock, SEO preview, status | Image upload (demo picks from sample photos), persistence |
| Orders | Ship (per line, with tracking), refund (capped), timeline | Courier APIs, emails to buyers |
| Store builder | Four questions (name, what you sell, style, delivery) draft the sections, headlines, colours and delivery rates. Template-driven, not AI; every setting still goes through `cleanSettings` | Saving to Supabase |
| Storefront editor | Opens on the phone preview. On small screens it shows Edit or Preview from a bottom bar; tapping a section in the preview opens its settings. "Build it for me" re-drafts the layout without touching the live version. Fixed section registry, theme tokens, draft, publish, version history, rollback | Server-side publish, caching |
| Themes | 15 themes (12 daisyUI palettes, plus ones based on Vercel Commerce and Medusa, plus Mirai-Stitch's own). Each theme sets the layout as well as colours and fonts: header, hero, product cards and grid, collection tiles, reviews, sign-up, footer, button style, motion and an optional phone shop bar (table in `docs/THEME_CREDITS.md`). A gallery shows the merchant's whole page in each theme, scrolling through it on hover, with chips naming the layout; accent, heading font and corners can be adjusted on top. Sources and licences in `docs/THEME_CREDITS.md` | Saving to Supabase |
| Checkout | Validation, delivery rates, discount codes, VAT-inclusive totals, order status by private link | PayFast payment: **no money moves** |
| Analytics | Sales per day, channels, top products | Sessions are **simulated**; labelled as such on screen |
| Marketing | Discount codes, campaign link builder (UTM) | Ad channels and email campaigns are marked **Planned** |
| Settings | PayFast sandbox toggle, delivery rates, DNS instructions, team | Live payments, domain verification, billing (**Planned**) |

The existing `/admin` and `/s/[slug]` routes are unchanged and still need Supabase environment variables.

## Where things are

- `app/src/lib/demo/`: types, seed data, the client store and actions, metrics, formatting
- `app/src/components/demo/`: workspace shell, icons, bar chart
- `app/src/components/storefront/`: storefront sections (shared by the editor preview and the live shop)
- `app/src/app/app/`: workspace routes and `workspace.css`
- `app/src/app/shop/`: storefront routes
- `app/src/lib/demo/builder.ts` and `app/src/components/demo/Builder.tsx`: the store builder (copy templates, styles, pickers, phone preview)
- `app/src/components/landing/`: landing carousel, builder showcase, scroll motion; styles in `app/src/app/landing.css`

## Design credit

The landing hero is adapted from the free [Reelmark](https://motionsites.ai/?prompt=reelmark-v2) design on MotionSites, using the vendored skill in `skills/motionsites-web-builder/`.
