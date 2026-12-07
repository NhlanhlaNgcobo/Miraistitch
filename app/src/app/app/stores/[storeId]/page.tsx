"use client";

import Link from "next/link";
import { BarChart, randAxis } from "@/components/demo/BarChart";
import { Icon } from "@/components/demo/Icon";
import { StatusPill, useCurrentStore } from "@/components/demo/Shell";
import { can, money, moneyShort, plural, when } from "@/lib/demo/format";
import { pctChange, series, totals } from "@/lib/demo/metrics";
import { productStock, useActions, useDemo } from "@/lib/demo/store";

export default function Overview() {
  const store = useCurrentStore()!;
  const { state } = useDemo();
  const { updateStore } = useActions();
  if (!store) return null;

  const base = `/app/stores/${store.id}`;
  const products = state.products.filter((p) => p.storeId === store.id);
  const active = products.filter((p) => p.status === "active");
  const theme = state.themes.find((t) => t.storeId === store.id)!;
  const orders = state.orders.filter((o) => o.storeId === store.id);
  const lowStock = active.flatMap((p) => p.variants.filter((v) => v.stock <= 3).map((v) => ({ p, v })));

  const steps = [
    { t: "Add a product", s: "At least one active product with a price and stock.", done: active.length > 0, href: `${base}/products/new`, cta: "Add product" },
    { t: "Check your storefront", s: "Read the drafted words on a phone, change what you like, then publish.", done: theme.published.version > 1, href: `${base}/storefront`, cta: "Open editor" },
    { t: "Set up delivery", s: "Your business address and at least one delivery rate.", done: !!store.city && store.shipping.length > 0, href: `${base}/settings`, cta: "Go to settings" },
    { t: "Connect payments", s: "Link a PayFast account so buyers can pay by card or EFT.", done: store.payments.status !== "not_connected", href: `${base}/settings#payments`, cta: "Connect" },
    { t: "Place a test order", s: "Buy something from your own store to check the whole journey.", done: orders.some((o) => o.placedInDemo), href: `/shop/${store.slug}`, cta: "Open storefront", ext: true },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  const canLaunch = steps.every((s) => s.done);

  const showMetrics = can(store.role, "analytics");
  const pts = series(state, store.id, 30);
  const prev = totals(series(state, store.id, 30, 30));
  const cur = totals(pts);
  const toShip = orders.filter((o) => (o.payment === "paid" || o.payment === "partially_refunded") && o.fulfilment !== "fulfilled");
  const pending = orders.filter((o) => o.payment === "pending");

  return (
    <div className="page">
      <div className="ph">
        <div>
          <h1>{store.name}</h1>
          <p className="lede">
            {store.status === "live"
              ? <>Live at <a href={`/shop/${store.slug}`} target="_blank" rel="noreferrer" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>{store.domain.subdomain}.miraistitch.co.za</a></>
              : "Not launched yet. Only you and your team can see the storefront."}
          </p>
        </div>
      </div>

      {store.status === "draft" && (
        <section className="panel" style={{ marginBottom: 16 }} aria-labelledby="launch-h">
          <div className="panel-h">
            <h2 id="launch-h">Get ready to launch</h2>
            <span className="side small stone">{doneCount} of {steps.length} done</span>
          </div>
          <ol className="seam-list">
            {steps.map((s, i) => (
              <li key={s.t} className={s.done ? "done" : ""}>
                <span className="knot" aria-hidden>{s.done ? <Icon name="check" size={15} /> : i + 1}</span>
                <div>
                  <div className="t">{s.t}<span className="sr-only">{s.done ? " (done)" : " (to do)"}</span></div>
                  <div className="s">{s.s}</div>
                </div>
                {!s.done && (s.ext
                  ? <a className="b ghost sm" href={s.href} target="_blank" rel="noreferrer">{s.cta}</a>
                  : <Link className="b ghost sm" href={s.href}>{s.cta}</Link>)}
              </li>
            ))}
          </ol>
          <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "0 18px 18px", flexWrap: "wrap" }}>
            <button className="b gold" disabled={!canLaunch} onClick={() => updateStore(store.id, { status: "live" })}>Launch store</button>
            <span className="small stone">{canLaunch ? "Your storefront will be public as soon as you launch." : "Finish the steps above to launch."}</span>
          </div>
        </section>
      )}

      {showMetrics ? (
        <>
          <div className="stats" role="group" aria-label="Last 30 days">
            <Stat k="Sales" v={moneyShort(cur.sales)} change={pctChange(cur.sales, prev.sales)} />
            <Stat k="Orders" v={String(cur.orders)} change={pctChange(cur.orders, prev.orders)} />
            <Stat k="Average order" v={moneyShort(cur.aov)} change={pctChange(cur.aov, prev.aov)} />
            <Stat k="Conversion rate" v={`${(cur.conversion * 100).toFixed(1)}%`} change={pctChange(cur.conversion, prev.conversion)} note="Sessions are simulated" />
          </div>
          <p className="small muted" style={{ margin: "8px 2px 18px" }}>Last 30 days compared with the 30 before. Sales count paid orders, less refunds. Demo data.</p>

          <div className="grid-2">
            <div className="stack">
              <section className="panel">
                <div className="panel-h"><h2>Sales per day</h2><Link className="side b quiet sm" href={`${base}/analytics`}>Analytics</Link></div>
                <div className="panel-b">
                  {cur.orders === 0
                    ? <p className="stone small">No paid orders in the last 30 days. Sales will show here once buyers check out.</p>
                    : <BarChart title="Sales per day" data={pts.map((p) => ({ key: p.date, label: p.label, value: p.salesCents, detail: plural(p.orders, "order") }))} format={money} axis={randAxis} />}
                </div>
              </section>

              <section className="panel">
                <div className="panel-h"><h2>Recent orders</h2><Link className="side b quiet sm" href={`${base}/orders`}>All orders</Link></div>
                {orders.length === 0 ? (
                  <p className="panel-b stone">No orders yet. When someone buys from your store, the order appears here and in Orders.</p>
                ) : (
                  <ul className="rows" style={{ marginTop: 8 }}>
                    {orders.slice(0, 6).map((o) => (
                      <li key={o.id}>
                        <Link className="row" href={`${base}/orders/${o.id}`}>
                          <span className="strong" style={{ width: 54 }}>#{o.number}</span>
                          <span style={{ flex: 1, minWidth: 0 }}>{o.name}<span className="small muted" style={{ display: "block" }}>{when(o.createdAt)}</span></span>
                          <span className="hide-sm"><StatusPill kind="fulfilment" value={o.fulfilment} /></span>
                          <span className="tnum" style={{ width: 96, textAlign: "right" }}>{money(o.totalCents)}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            <section className="panel" aria-labelledby="todo-h">
              <div className="panel-h"><h2 id="todo-h">Needs you</h2></div>
              <ul className="rows" style={{ marginTop: 8 }}>
                <Todo n={toShip.length} href={`${base}/orders?view=to_ship`} text={(n) => `${plural(n, "order")} to ship`} />
                <Todo n={pending.length} href={`${base}/orders?view=pending`} text={(n) => `${plural(n, "order")} waiting for payment`} />
                <Todo n={lowStock.length} href={`${base}/products?view=low`} text={(n) => `${plural(n, "variant")} with 3 or fewer left`} />
                <Todo n={products.filter((p) => p.status === "draft").length} href={`${base}/products?view=draft`} text={(n) => `${plural(n, "draft product")} not on sale`} />
                {theme.dirty && <Todo n={1} href={`${base}/storefront`} text={() => "Unpublished storefront changes"} />}
              </ul>
              {toShip.length + pending.length + lowStock.length === 0 && !theme.dirty && (
                <p className="panel-b stone small">Nothing waiting. New orders and low stock will show up here.</p>
              )}
            </section>
          </div>
        </>
      ) : (
        <div className="grid-2">
          <section className="panel">
            <div className="panel-h"><h2>Catalogue</h2><Link className="side b quiet sm" href={`${base}/products`}>Products</Link></div>
            <div className="panel-b">
              <dl className="kv" style={{ maxWidth: 360 }}>
                <dt>Active products</dt><dd>{active.length}</dd>
                <dt>Drafts</dt><dd>{products.filter((p) => p.status === "draft").length}</dd>
                <dt>Units in stock</dt><dd>{active.reduce((n, p) => n + productStock(p), 0)}</dd>
              </dl>
            </div>
            {lowStock.length > 0 && (
              <ul className="rows">
                {lowStock.map(({ p, v }) => (
                  <li key={v.id}><img className="thumb" src={p.image} alt="" /><span style={{ flex: 1 }}>{p.title}{v.title !== "Default" && <span className="muted">, {v.title}</span>}</span><span className={v.stock === 0 ? "pill bad" : "pill warn"}>{v.stock === 0 ? "Sold out" : `${v.stock} left`}</span></li>
                ))}
              </ul>
            )}
          </section>
          <section className="panel">
            <div className="panel-h"><h2>Storefront</h2><Link className="side b quiet sm" href={`${base}/storefront`}>Open editor</Link></div>
            <div className="panel-b stone">
              Version {theme.published.version} is live, published {when(theme.published.at)}.
              {theme.dirty ? " You have unpublished changes." : ""}
              <p className="small muted" style={{ marginTop: 10 }}>Your role covers products and the storefront. Sales and orders are visible to the owner and managers.</p>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function Stat({ k, v, change, note }: { k: string; v: string; change: number | null; note?: string }) {
  const dir = change === null ? "" : change >= 0 ? "up" : "down";
  return (
    <div className="stat">
      <div className="k">{k}</div>
      <div className="v">{v}</div>
      <div className={`d ${dir}`}>
        {change === null ? "No earlier data" : `${change >= 0 ? "Up" : "Down"} ${Math.abs(change * 100).toFixed(0)}%`}
        {note && <span className="muted">. {note}</span>}
      </div>
    </div>
  );
}

function Todo({ n, href, text }: { n: number; href: string; text: (n: number) => string }) {
  if (n === 0) return null;
  return (
    <li><Link className="row" href={href}><span className="strong" style={{ flex: 1 }}>{text(n)}</span><Icon name="chevron" size={16} className="muted" /></Link></li>
  );
}
