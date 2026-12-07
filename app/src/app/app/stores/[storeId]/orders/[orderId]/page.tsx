"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/demo/Icon";
import { Dialog, Gate, StatusPill, useCurrentStore } from "@/components/demo/Shell";
import { can, money, shortDate, time } from "@/lib/demo/format";
import { CHANNEL_LABEL } from "@/lib/demo/metrics";
import { useActions, useDemo } from "@/lib/demo/store";
import type { Order } from "@/lib/demo/types";

export default function OrderPage() {
  return <Gate perm="orders"><OrderDetail /></Gate>;
}

function OrderDetail() {
  const store = useCurrentStore()!;
  const { orderId } = useParams<{ orderId: string }>();
  const { state, ready } = useDemo();
  const [ship, setShip] = useState(false);
  const [refund, setRefund] = useState(false);
  const base = `/app/stores/${store.id}`;
  const o = state.orders.find((x) => x.id === orderId && x.storeId === store.id);

  if (!o) {
    if (!ready) return null;
    return <div className="page narrow"><div className="panel empty"><h3>Order not found</h3><p>It may belong to a different store.</p><Link className="b ghost" href={`${base}/orders`}>Back to orders</Link></div></div>;
  }

  const customer = state.customers.find((c) => c.id === o.customerId);
  const history = state.orders.filter((x) => x.customerId === o.customerId).length;
  const paid = o.payment !== "pending";
  const unshipped = o.lines.reduce((n, l) => n + (l.qty - l.fulfilledQty), 0);
  const refundable = o.totalCents - o.refundedCents;
  const mayRefund = can(store.role, "refunds");

  return (
    <div className="page">
      <Link href={`${base}/orders`} className="crumb"><Icon name="arrowLeft" size={16} /> Orders</Link>
      <div className="ph">
        <div>
          <h1 style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            Order #{o.number}
            <span style={{ display: "inline-flex", gap: 6, fontFamily: "var(--f-sans)" }}><StatusPill kind="payment" value={o.payment} /><StatusPill kind="fulfilment" value={o.fulfilment} /></span>
          </h1>
          <p className="lede">{shortDate(o.createdAt)} at {time(o.createdAt)}, from {CHANNEL_LABEL[o.source]}{o.placedInDemo ? ". Test order placed from the demo storefront." : ""}</p>
        </div>
        <div className="actions">
          {mayRefund && paid && refundable > 0 && <button className="b ghost" onClick={() => setRefund(true)}>Refund</button>}
          {paid && unshipped > 0 && <button className="b gold" onClick={() => setShip(true)}><Icon name="truck" size={16} /> Mark as shipped</button>}
        </div>
      </div>

      {o.payment === "pending" && (
        <div className="banner warn"><Icon name="warn" /><div className="grow"><strong>Waiting for PayFast to confirm payment.</strong> Don&apos;t ship until it shows as paid.</div></div>
      )}

      <div className="grid-2">
        <div className="stack">
          <section className="panel">
            <div className="panel-h"><h2>Items</h2><span className="side small stone">{unshipped === 0 ? "All shipped" : `${unshipped} to ship`}</span></div>
            <ul className="rows" style={{ marginTop: 8 }}>
              {o.lines.map((l) => (
                <li key={l.variantId}>
                  <img className="thumb" src={l.image} alt="" />
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span className="strong">{l.title}</span>
                    <span className="small muted" style={{ display: "block" }}>{[l.variantTitle, l.sku].filter(Boolean).join(", ")}</span>
                    {l.fulfilledQty > 0 && l.fulfilledQty < l.qty && <span className="small" style={{ color: "var(--info)" }}>{l.fulfilledQty} of {l.qty} shipped</span>}
                  </span>
                  <span className="tnum stone">{money(l.priceCents)} × {l.qty}</span>
                  <span className="tnum" style={{ width: 96, textAlign: "right" }}>{money(l.priceCents * l.qty)}</span>
                </li>
              ))}
            </ul>
            {o.tracking && (
              <p className="panel-b small stone" style={{ borderTop: "1px solid #efe8dc" }}><Icon name="truck" size={15} /> {o.tracking.carrier}, tracking <span className="tnum" style={{ color: "var(--ink)" }}>{o.tracking.number}</span></p>
            )}
          </section>

          <section className="panel">
            <div className="panel-h"><h2>Payment</h2><span className="side"><StatusPill kind="payment" value={o.payment} /></span></div>
            <div className="panel-b">
              <dl className="kv">
                <dt>Subtotal</dt><dd>{money(o.subtotalCents)}</dd>
                {o.discountCents > 0 && <><dt>Discount {o.discountCode && <span className="pill plain" style={{ marginLeft: 4 }}>{o.discountCode}</span>}</dt><dd>−{money(o.discountCents)}</dd></>}
                <dt>Delivery, {o.shipMethod}</dt><dd>{o.shippingCents ? money(o.shippingCents) : "Free"}</dd>
                <dt className="total">Total</dt><dd className="total">{money(o.totalCents)}</dd>
                <dt className="small">Includes VAT</dt><dd className="small stone">{money(o.vatCents)}</dd>
                {o.refundedCents > 0 && <><dt style={{ color: "var(--bad)" }}>Refunded</dt><dd style={{ color: "var(--bad)" }}>−{money(o.refundedCents)}</dd><dt className="strong">Net</dt><dd className="strong">{money(o.totalCents - o.refundedCents)}</dd></>}
              </dl>
            </div>
          </section>

          <section className="panel">
            <div className="panel-h"><h2>History</h2></div>
            <ol className="timeline" style={{ marginTop: 10 }}>
              {[...o.timeline].reverse().map((t, i) => (
                <li key={i}><div>{t.text}</div><div className="at">{shortDate(t.at)}, {time(t.at)}</div></li>
              ))}
            </ol>
          </section>
        </div>

        <div className="stack">
          <section className="panel">
            <div className="panel-h"><h2>Customer</h2></div>
            <div className="panel-b">
              <div className="strong">{o.name}</div>
              <div className="small stone">{history === 1 ? "First order" : `${history} orders`}</div>
              <hr className="rule" />
              <div className="small"><a href={`mailto:${o.email}`} style={{ textDecoration: "underline", textUnderlineOffset: 2 }}>{o.email}</a></div>
              {customer?.phone && <div className="small stone">{customer.phone}</div>}
              <hr className="rule" />
              <div className="small stone" style={{ fontWeight: 600, color: "var(--ink-2)", marginBottom: 4 }}>Delivery address</div>
              <address className="small" style={{ fontStyle: "normal", lineHeight: 1.6 }}>
                {o.address.line1}<br />{o.address.suburb}, {o.address.city}<br />{o.address.province}, {o.address.postcode}
              </address>
            </div>
          </section>
          <section className="panel">
            <div className="panel-h"><h2>Order status page</h2></div>
            <div className="panel-b small stone">
              The buyer&apos;s receipt links to a private status page. The link works without an account and only shows this order.
              <div style={{ marginTop: 10 }}><a className="b ghost sm" href={`/shop/${store.slug}/orders/${o.token}`} target="_blank" rel="noreferrer">Open status page <Icon name="ext" size={14} /></a></div>
            </div>
          </section>
        </div>
      </div>

      {ship && <ShipDialog order={o} onClose={() => setShip(false)} />}
      {refund && <RefundDialog order={o} onClose={() => setRefund(false)} />}
    </div>
  );
}

function ShipDialog({ order, onClose }: { order: Order; onClose: () => void }) {
  const { fulfil } = useActions();
  const open = order.lines.filter((l) => l.qty > l.fulfilledQty);
  const [qty, setQty] = useState<Record<string, number>>(Object.fromEntries(open.map((l) => [l.variantId, l.qty - l.fulfilledQty])));
  const [carrier, setCarrier] = useState(order.shipMethod.includes("Pudo") ? "Pudo" : order.shipMethod.includes("Collect") ? "" : "The Courier Guy");
  const [number, setNumber] = useState("");
  const total = Object.values(qty).reduce((a, b) => a + b, 0);
  const collect = order.shipMethod.includes("Collect");

  return (
    <Dialog title={collect ? "Mark as collected" : "Mark as shipped"} onClose={onClose}
      footer={<><button className="b ghost" onClick={onClose}>Cancel</button><button className="b gold" disabled={total === 0} onClick={() => { fulfil(order.id, qty, !collect && number.trim() ? { carrier: carrier || "Courier", number: number.trim().toUpperCase() } : null); onClose(); }}>Ship {total} {total === 1 ? "item" : "items"}</button></>}>
      <p className="small stone" style={{ marginBottom: 12 }}>Choose how many of each item are in this parcel. Ship the rest later if something is on back-order.</p>
      <ul className="rows" style={{ border: "1px solid var(--line)", borderRadius: 10, marginBottom: 16 }}>
        {open.map((l) => (
          <li key={l.variantId}>
            <img className="thumb" src={l.image} alt="" />
            <span style={{ flex: 1 }}>{l.title}<span className="small muted" style={{ display: "block" }}>{l.variantTitle || l.sku}</span></span>
            <label className="sr-only" htmlFor={`q-${l.variantId}`}>Quantity of {l.title}</label>
            <input id={`q-${l.variantId}`} type="number" min={0} max={l.qty - l.fulfilledQty} value={qty[l.variantId]} style={{ width: 70, textAlign: "right" }}
              onChange={(e) => setQty({ ...qty, [l.variantId]: Math.max(0, Math.min(l.qty - l.fulfilledQty, parseInt(e.target.value || "0", 10))) })} />
            <span className="small muted">of {l.qty - l.fulfilledQty}</span>
          </li>
        ))}
      </ul>
      {!collect && (
        <div className="split">
          <div className="field"><label htmlFor="carrier">Courier</label>
            <select id="carrier" value={carrier} onChange={(e) => setCarrier(e.target.value)}><option>The Courier Guy</option><option>Pudo</option><option>PostNet</option><option>Other</option></select></div>
          <div className="field"><label htmlFor="trk">Tracking number</label><input id="trk" value={number} onChange={(e) => setNumber(e.target.value)} placeholder="Optional" /></div>
        </div>
      )}
      <p className="small muted">In a live store the buyer gets a shipping email with this tracking number. The demo doesn&apos;t send email.</p>
    </Dialog>
  );
}

function RefundDialog({ order, onClose }: { order: Order; onClose: () => void }) {
  const { refund } = useActions();
  const max = order.totalCents - order.refundedCents;
  const [amount, setAmount] = useState((max / 100).toFixed(2));
  const [reason, setReason] = useState("");
  const cents = Math.round(parseFloat(amount || "0") * 100);
  const invalid = !(cents > 0) || cents > max;

  return (
    <Dialog title="Refund" onClose={onClose}
      footer={<><button className="b ghost" onClick={onClose}>Cancel</button><button className="b danger" disabled={invalid} onClick={() => { refund(order.id, cents, reason.trim()); onClose(); }}>Refund {invalid ? "" : money(cents)}</button></>}>
      <div className="field">
        <label htmlFor="amt">Amount</label>
        <div className="prefix"><span>R</span><input id="amt" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} aria-invalid={invalid} /></div>
        <p className={invalid ? "err" : "hint"}>{invalid ? `Enter an amount between R0.01 and ${money(max)}.` : `Up to ${money(max)} can be refunded.`}</p>
      </div>
      <div className="field"><label htmlFor="why">Reason</label><input id="why" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Shown on the order history, not to the buyer" /></div>
      <div className="banner info" style={{ marginBottom: 0 }}><Icon name="info" /><div>Refunds go back to the card or account the buyer paid with, through PayFast. Stock isn&apos;t returned automatically. Adjust it on the product if the item comes back. <strong>Demo: no money moves.</strong></div></div>
    </Dialog>
  );
}
