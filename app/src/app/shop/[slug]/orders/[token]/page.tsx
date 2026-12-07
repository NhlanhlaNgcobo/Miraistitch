"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { money, shortDate } from "@/lib/demo/format";
import { useDemo } from "@/lib/demo/store";
import { useShop } from "../../shell";

export default function OrderStatusPage() {
  return <Suspense><OrderStatus /></Suspense>;
}

/**
 * Reached by an unguessable token from the receipt email. The token is the
 * capability: it shows one order and nothing else, and the page is scoped to
 * the store in the URL, so a token from another store finds nothing.
 */
function OrderStatus() {
  const { token } = useParams<{ token: string }>();
  const fresh = useSearchParams().get("new") === "1";
  const { data } = useShop();
  const { state, ready } = useDemo();
  const base = `/shop/${data.store.slug}`;
  const o = state.orders.find((x) => x.token === token && x.storeId === data.store.id);

  if (!o) {
    if (!ready) return <div className="sf-status" aria-busy="true" />;
    return (
      <div className="sf-404">
        <h1 className="sf-h">We can&apos;t find that order</h1>
        <p>Open the link in your receipt email again. If it still doesn&apos;t work, reply to the receipt and {data.store.name} will help.</p>
      </div>
    );
  }

  // Delivery isn't tracked yet, so progress stops at "Shipped".
  const step = o.payment === "pending" ? -1 : o.fulfilment !== "unfulfilled" ? 1 : 0;
  const first = o.name.split(" ")[0];

  return (
    <div className="sf-status">
      <p style={{ color: "var(--soft)", fontSize: 14 }}>Order #{o.number}, placed {shortDate(o.createdAt)}</p>
      <h1 className="sf-h">{fresh ? `Thank you, ${first}.` : o.fulfilment === "fulfilled" ? "Your order is on its way" : "We've got your order"}</h1>
      <p style={{ color: "var(--soft)", marginTop: 12, maxWidth: "34rem" }}>
        {o.payment === "pending" ? "We're waiting for PayFast to confirm your payment. This page updates once it does."
          : fresh ? `A receipt is on its way to ${o.email}. ${data.store.name} will email you again when it ships.`
          : o.tracking ? `${o.tracking.carrier} has it. Your tracking number is ${o.tracking.number}.` : `${data.store.name} is preparing it.`}
      </p>
      {o.placedInDemo && <div className="sf-demo"><div><strong>Demo order.</strong> No receipt email was sent and no payment was taken.</div></div>}

      <ol className="sf-steps" aria-label="Order progress">
        {["Confirmed", "Shipped", "Delivered"].map((label, i) => (
          <li key={label} className={i <= step ? "on" : ""} aria-current={i === step ? "step" : undefined}>{label === "Shipped" && o.fulfilment === "partial" ? "Partly shipped" : label}</li>
        ))}
      </ol>

      <div className="sf-card-box">
        <ul className="sf-co-lines">
          {o.lines.map((l) => (
            <li key={l.variantId}>
              <span className="im"><img src={l.image.replace("-1200", "-640")} alt="" /><span className="q">{l.qty}</span></span>
              <span><span style={{ fontWeight: 500 }}>{l.title}</span>{l.variantTitle && <span style={{ display: "block", fontSize: 13.5, color: "var(--soft)" }}>{l.variantTitle}</span>}</span>
              <span style={{ fontVariantNumeric: "tabular-nums" }}>{money(l.priceCents * l.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="sf-totals">
          <span>Subtotal</span><span>{money(o.subtotalCents)}</span>
          {o.discountCents > 0 && <><span>Discount ({o.discountCode})</span><span>−{money(o.discountCents)}</span></>}
          <span>Delivery, {o.shipMethod}</span><span>{o.shippingCents ? money(o.shippingCents) : "Free"}</span>
          <span className="grand">Total</span><span className="grand">{money(o.totalCents)}</span>
          {o.refundedCents > 0 && <><span>Refunded</span><span>−{money(o.refundedCents)}</span></>}
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, marginTop: 24, flexWrap: "wrap" }}>
        <Link className="sf-btn" href={base}>Keep shopping</Link>
        {o.placedInDemo && <Link className="sf-btn ghost" href={`/app/stores/${data.store.id}/orders/${o.id}`}>See it in the workspace</Link>}
      </div>
    </div>
  );
}
