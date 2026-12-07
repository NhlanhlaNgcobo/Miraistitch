"use client";

import { useState } from "react";
import { BarChart, RankBars, randAxis } from "@/components/demo/BarChart";
import { Gate, useCurrentStore } from "@/components/demo/Shell";
import { money, moneyShort, plural } from "@/lib/demo/format";
import { byChannel, pctChange, series, topProducts, totals } from "@/lib/demo/metrics";
import { useDemo } from "@/lib/demo/store";

export default function AnalyticsPage() {
  return <Gate perm="analytics"><Analytics /></Gate>;
}

const RANGES = [7, 30] as const;

function Analytics() {
  const store = useCurrentStore()!;
  const { state } = useDemo();
  const [days, setDays] = useState<number>(30);
  const pts = series(state, store.id, days);
  const cur = totals(pts);
  const prev = totals(series(state, store.id, days, days));
  const channels = byChannel(state, store.id, days);
  const top = topProducts(state, store.id, days).slice(0, 5);
  const ch = (n: number, b: number) => { const c = pctChange(n, b); return c === null ? "No earlier data" : `${c >= 0 ? "Up" : "Down"} ${Math.abs(c * 100).toFixed(0)}% on the previous ${days} days`; };

  return (
    <div className="page">
      <div className="ph">
        <div><h1>Analytics</h1><p className="lede">Sales come from payments confirmed by the provider, less refunds. Sessions are simulated in the demo.</p></div>
        <div className="actions">
          <div className="seg" role="group" aria-label="Date range">
            {RANGES.map((r) => <button key={r} aria-pressed={days === r} onClick={() => setDays(r)}>Last {r} days</button>)}
          </div>
        </div>
      </div>

      {cur.orders === 0 ? (
        <div className="panel empty"><h3>No sales in this period</h3><p>Once paid orders come in, you&apos;ll see sales by day, by channel and by product here.</p></div>
      ) : (
        <>
          <div className="stats" role="group" aria-label={`Last ${days} days`}>
            <div className="stat"><div className="k">Sales</div><div className="v">{moneyShort(cur.sales)}</div><div className="d">{ch(cur.sales, prev.sales)}</div></div>
            <div className="stat"><div className="k">Orders</div><div className="v">{cur.orders}</div><div className="d">{ch(cur.orders, prev.orders)}</div></div>
            <div className="stat"><div className="k">Average order</div><div className="v">{moneyShort(cur.aov)}</div><div className="d">{ch(cur.aov, prev.aov)}</div></div>
            <div className="stat"><div className="k">Sessions</div><div className="v">{cur.sessions.toLocaleString("en-ZA")}</div><div className="d">Simulated. Conversion {(cur.conversion * 100).toFixed(1)}%</div></div>
          </div>

          <section className="panel" style={{ marginTop: 16 }}>
            <div className="panel-h"><h2>Sales per day</h2></div>
            <div className="panel-b">
              <BarChart title="Sales per day" data={pts.map((p) => ({ key: p.date, label: p.label, value: p.salesCents, detail: plural(p.orders, "order") }))} format={money} axis={randAxis} height={240} tickEvery={days > 7 ? 7 : 1} />
            </div>
          </section>

          <div className="split" style={{ marginTop: 16, gap: 16 }}>
            <section className="panel">
              <div className="panel-h"><h2>Sales by channel</h2></div>
              <p className="panel-sub">From the campaign tag or referrer on the visit that led to the order. An estimate: some visits can&apos;t be attributed.</p>
              <div className="panel-b"><RankBars rows={channels.map((c) => ({ label: c.label, value: c.salesCents, sub: plural(c.orders, "order") }))} format={money} /></div>
            </section>
            <section className="panel">
              <div className="panel-h"><h2>Top products</h2></div>
              <div className="tbl-wrap" style={{ marginTop: 12 }}>
                <table className="tbl">
                  <thead><tr><th>Product</th><th className="r">Units</th><th className="r">Sales</th></tr></thead>
                  <tbody>
                    {top.map((t) => (
                      <tr key={t.title}><td><div className="cell-prod"><img className="thumb" src={t.image} alt="" />{t.title}</div></td><td className="r tnum">{t.units}</td><td className="r tnum">{money(t.salesCents)}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
