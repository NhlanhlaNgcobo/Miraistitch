"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/demo/Icon";
import { ProductCard } from "@/components/storefront/Sections";
import { money } from "@/lib/demo/format";
import { cartView, useActions, useDemo } from "@/lib/demo/store";
import { useShop } from "../../shell";

export default function ProductPage() {
  const { handle } = useParams<{ handle: string }>();
  const { data, openCart } = useShop();
  const { state } = useDemo();
  const { addToCart } = useActions();
  const base = `/shop/${data.store.slug}`;
  const p = data.products.find((x) => x.handle === handle && x.status === "active");
  const [variantId, setVariantId] = useState<string | null>(null);
  const [qty, setQty] = useState(1);

  if (!p) {
    return (
      <div className="sf-404">
        <h1 className="sf-h">This product isn&apos;t available</h1>
        <p>It may have sold out for good or been taken down.</p>
        <Link className="sf-btn" href={`${base}/collections/all`}>See what&apos;s in stock</Link>
      </div>
    );
  }

  const v = p.variants.find((x) => x.id === variantId) ?? p.variants.find((x) => x.stock > 0) ?? p.variants[0];
  const inCart = cartView(state, data.store.id).lines.find((l) => l.variantId === v.id)?.qty ?? 0;
  const available = Math.max(0, v.stock - inCart);
  const related = data.products.filter((x) => x.status === "active" && x.id !== p.id && x.collectionIds.some((c) => p.collectionIds.includes(c))).slice(0, 4);
  const col = data.collections.find((c) => p.collectionIds.includes(c.id));

  return (
    <>
      <div className="sf-pdp">
        <div className="sf-pdp-media"><img src={p.image} alt={p.title} /></div>
        <div>
          <div className="sf-crumbs"><Link href={base}>Home</Link> / {col ? <Link href={`${base}/collections/${col.handle}`}>{col.title}</Link> : <Link href={`${base}/collections/all`}>All products</Link>}</div>
          <h1 className="sf-h">{p.title}</h1>
          <div className="sf-price">{money(v.priceCents)}{v.compareAtCents && <s>{money(v.compareAtCents)}</s>}</div>
          <div className="sf-vat">VAT included. Delivery calculated at checkout.</div>

          {p.options.length > 0 && (
            <div className="sf-opt">
              <div className="sf-opt-l" id="opt-l">{p.options[0].name}: <span>{v.title}</span></div>
              <div className="sf-chips" role="radiogroup" aria-labelledby="opt-l">
                {p.variants.map((x) => (
                  <button key={x.id} role="radio" aria-checked={x.id === v.id} className={"sf-chip" + (x.stock === 0 ? " out" : "")}
                    onClick={() => { setVariantId(x.id); setQty(1); }} aria-label={`${x.title}${x.stock === 0 ? ", sold out" : ""}`}>{x.title}</button>
                ))}
              </div>
            </div>
          )}

          <div className={"sf-stock" + (v.stock === 0 ? " out" : v.stock <= 3 ? " low" : "")} aria-live="polite">
            <i aria-hidden />{v.stock === 0 ? "Sold out" : v.stock <= 3 ? `Only ${v.stock} left` : "In stock, ships in 1 to 2 working days"}
          </div>

          <div className="sf-buy">
            <div className="sf-qty" role="group" aria-label="Quantity">
              <button onClick={() => setQty(Math.max(1, qty - 1))} disabled={qty <= 1} aria-label="One fewer">−</button>
              <span aria-live="polite">{qty}</span>
              <button onClick={() => setQty(Math.min(available, qty + 1))} disabled={qty >= available} aria-label="One more">+</button>
            </div>
            <button className="sf-btn accent" disabled={available === 0}
              onClick={() => { addToCart(data.store.id, p.id, v.id, qty); setQty(1); openCart(); }}>
              {v.stock === 0 ? "Sold out" : available === 0 ? "All in your cart" : "Add to cart"}
            </button>
          </div>

          <div className="sf-desc">{p.description}</div>
          <ul className="sf-facts">
            <li><Icon name="truck" size={17} /> Delivered anywhere in South Africa. Free door-to-door over R1,000.</li>
            <li><Icon name="lock" size={17} /> Pay by card, Instant EFT or SnapScan through PayFast.</li>
          </ul>
        </div>
      </div>
      {related.length > 0 && (
        <section className="sf-section" style={{ borderTop: "1px solid var(--hair)" }}>
          <div className="sf-sec-head"><h2 className="sf-h">You might also like</h2></div>
          <div className="sf-grid">{related.map((r) => <ProductCard key={r.id} p={r} base={base} />)}</div>
        </section>
      )}
    </>
  );
}
