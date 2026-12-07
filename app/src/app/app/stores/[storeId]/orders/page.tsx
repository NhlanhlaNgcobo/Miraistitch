"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Icon } from "@/components/demo/Icon";
import { Gate, StatusPill, useCurrentStore } from "@/components/demo/Shell";
import { money, when } from "@/lib/demo/format";
import { CHANNEL_LABEL } from "@/lib/demo/metrics";
import { useDemo } from "@/lib/demo/store";

const VIEWS = [
  { id: "all", label: "All" },
  { id: "to_ship", label: "To ship" },
  { id: "pending", label: "Payment pending" },
  { id: "refunds", label: "Refunded" },
] as const;

export default function OrdersPage() {
  return <Gate perm="orders"><Orders /></Gate>;
}

function Orders() {
  const store = useCurrentStore()!;
  const { state } = useDemo();
  const router = useRouter();
  const params = useSearchParams();
  const [view, setView] = useState<string>(params.get("view") ?? "all");
  const [q, setQ] = useState("");
  const base = `/app/stores/${store.id}`;
  const all = state.orders.filter((o) => o.storeId === store.id);

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase().replace(/^#/, "");
    return all.filter((o) => {
      if (view === "to_ship" && !((o.payment === "paid" || o.payment === "partially_refunded") && o.fulfilment !== "fulfilled")) return false;
      if (view === "pending" && o.payment !== "pending") return false;
      if (view === "refunds" && !o.payment.includes("refunded")) return false;
      return !term || String(o.number).includes(term) || o.name.toLowerCase().includes(term) || o.email.toLowerCase().includes(term);
    });
  }, [all, view, q]);

  const count = (id: string) => id === "to_ship" ? all.filter((o) => (o.payment === "paid" || o.payment === "partially_refunded") && o.fulfilment !== "fulfilled").length : null;

  return (
    <div className="page">
      <div className="ph"><div><h1>Orders</h1><p className="lede">Payments are confirmed by the payment provider, never by the buyer&apos;s browser.</p></div></div>

      <div className="panel">
        <div className="toolbar">
          <div className="tabs" role="group" aria-label="Filter orders">
            {VIEWS.map((v) => {
              const n = count(v.id);
              return <button key={v.id} aria-pressed={view === v.id} onClick={() => setView(v.id)}>{v.label}{n ? ` (${n})` : ""}</button>;
            })}
          </div>
          <div className="search">
            <Icon name="search" size={16} />
            <input type="search" placeholder="Order number, name or email" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search orders" />
          </div>
        </div>

        {all.length === 0 ? (
          <div className="empty">
            <h3>No orders yet</h3>
            <p>Once your store is live, orders appear here as soon as the payment clears. Place a test order to see the whole journey.</p>
            <a className="b ghost" href={`/shop/${store.slug}`} target="_blank" rel="noreferrer">Open your storefront</a>
          </div>
        ) : rows.length === 0 ? (
          <div className="empty"><h3>No orders in this view</h3><p>{view === "to_ship" ? "Everything paid has been shipped." : "Try another filter or clear the search."}</p></div>
        ) : (
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Payment</th><th>Shipping</th><th className="hide-sm">Channel</th><th className="r">Total</th></tr></thead>
              <tbody>
                {rows.map((o) => (
                  <tr key={o.id} className="link" onClick={() => router.push(`${base}/orders/${o.id}`)}>
                    <td><Link className="strong" href={`${base}/orders/${o.id}`} onClick={(e) => e.stopPropagation()}>#{o.number}</Link>{o.placedInDemo && <span className="pill info plain" style={{ marginLeft: 8 }}>Test</span>}</td>
                    <td className="stone" style={{ whiteSpace: "nowrap" }}>{when(o.createdAt)}</td>
                    <td>{o.name}</td>
                    <td><StatusPill kind="payment" value={o.payment} /></td>
                    <td><StatusPill kind="fulfilment" value={o.fulfilment} /></td>
                    <td className="hide-sm stone">{CHANNEL_LABEL[o.source]}</td>
                    <td className="r tnum">{money(o.totalCents)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
