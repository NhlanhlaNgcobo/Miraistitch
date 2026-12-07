"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Icon } from "@/components/demo/Icon";
import { Gate, useCurrentStore } from "@/components/demo/Shell";
import { money, plural, shortDate } from "@/lib/demo/format";
import { useDemo } from "@/lib/demo/store";

export default function CustomersPage() {
  return <Gate perm="customers"><Customers /></Gate>;
}

function Customers() {
  const store = useCurrentStore()!;
  const { state } = useDemo();
  const [q, setQ] = useState("");
  const [consent, setConsent] = useState(false);
  const base = `/app/stores/${store.id}`;

  const rows = useMemo(() => {
    const orders = state.orders.filter((o) => o.storeId === store.id);
    return state.customers
      .filter((c) => c.storeId === store.id)
      .map((c) => {
        const mine = orders.filter((o) => o.customerId === c.id && o.payment !== "pending");
        const last = mine[0];
        return { ...c, orders: mine.length, spentCents: mine.reduce((n, o) => n + o.totalCents - o.refundedCents, 0), last: last?.createdAt, lastId: last?.id };
      })
      .filter((c) => (!consent || c.marketingConsent) && (!q.trim() || `${c.name} ${c.email} ${c.city}`.toLowerCase().includes(q.trim().toLowerCase())))
      .sort((a, b) => b.spentCents - a.spentCents);
  }, [state, store.id, q, consent]);

  const subscribed = state.customers.filter((c) => c.storeId === store.id && c.marketingConsent).length;

  return (
    <div className="page">
      <div className="ph">
        <div><h1>Customers</h1><p className="lede">{plural(state.customers.filter((c) => c.storeId === store.id).length, "customer")}, {subscribed} agreed to marketing email.</p></div>
      </div>
      <div className="panel">
        <div className="toolbar">
          <label className="check" style={{ margin: 0 }}><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> Only people who agreed to marketing</label>
          <div className="search"><Icon name="search" size={16} /><input type="search" placeholder="Name, email or city" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search customers" /></div>
        </div>
        {rows.length === 0 ? (
          <div className="empty"><h3>{state.customers.some((c) => c.storeId === store.id) ? "No customers match" : "No customers yet"}</h3><p>Everyone who places an order is added here, with their marketing choice recorded at checkout.</p></div>
        ) : (
          <div className="tbl-wrap">
            <table className="tbl">
              <thead><tr><th>Customer</th><th className="hide-sm">Location</th><th>Email marketing</th><th className="r">Orders</th><th className="r">Spent</th><th className="hide-sm">Last order</th></tr></thead>
              <tbody>
                {rows.map((c) => (
                  <tr key={c.id}>
                    <td><span className="strong">{c.name}</span><span className="small muted" style={{ display: "block" }}>{c.email}</span></td>
                    <td className="hide-sm stone">{c.city}, {c.province}</td>
                    <td>{c.marketingConsent ? <span className="pill ok">Subscribed</span> : <span className="pill plain">Not subscribed</span>}</td>
                    <td className="r tnum">{c.orders}</td>
                    <td className="r tnum">{money(c.spentCents)}</td>
                    <td className="hide-sm">{c.lastId ? <Link href={`${base}/orders/${c.lastId}`} style={{ textDecoration: "underline", textUnderlineOffset: 2 }}>{shortDate(c.last!)}</Link> : <span className="muted">None</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <p className="small muted" style={{ marginTop: 12 }}>Customer records belong to this store only. A buyer who shops at two Mirai-Stitch stores is a separate customer in each.</p>
    </div>
  );
}
