"use client";

import Link from "next/link";
import { money } from "@/lib/demo/format";
import { cartView, useActions, useDemo } from "@/lib/demo/store";
import { useShop } from "../shell";

export default function CartPage() {
  const { data } = useShop();
  const { state } = useDemo();
  const { setQty } = useActions();
  const cart = cartView(state, data.store.id);
  const base = `/shop/${data.store.slug}`;

  return (
    <div className="sf-status" style={{ maxWidth: 820 }}>
      <h1 className="sf-h">Your cart</h1>
      {cart.lines.length === 0 ? (
        <div style={{ marginTop: 24 }}><p style={{ color: "var(--soft)" }}>Your cart is empty.</p><Link className="sf-btn" href={`${base}/collections/all`} style={{ marginTop: 16 }}>Browse products</Link></div>
      ) : (
        <>
          <ul className="sf-lines" style={{ padding: 0, marginTop: 16 }}>
            {cart.lines.map((l) => (
              <li key={l.variantId} className="sf-line">
                <img src={l.product.image.replace("-1200", "-640")} alt="" />
                <div>
                  <Link className="t" href={`${base}/products/${l.product.handle}`}>{l.product.title}</Link>
                  {l.variant.title !== "Default" && <div className="v">{l.variant.title}</div>}
                  <div className="sf-qty" role="group" aria-label={`Quantity of ${l.product.title}`}>
                    <button onClick={() => setQty(data.store.id, l.variantId, l.qty - 1)} aria-label="One fewer">−</button>
                    <span>{l.qty}</span>
                    <button onClick={() => setQty(data.store.id, l.variantId, l.qty + 1)} disabled={l.qty >= l.variant.stock} aria-label="One more">+</button>
                  </div>
                </div>
                <div><div className="p">{money(l.lineCents)}</div><button className="rm" onClick={() => setQty(data.store.id, l.variantId, 0)}>Remove</button></div>
              </li>
            ))}
          </ul>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 20, gap: 16, flexWrap: "wrap" }}>
            <span style={{ fontSize: 18 }}>Subtotal <strong style={{ fontVariantNumeric: "tabular-nums" }}>{money(cart.subtotalCents)}</strong></span>
            <Link className="sf-btn accent" href={`${base}/checkout`}>Check out</Link>
          </div>
        </>
      )}
    </div>
  );
}
