"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Icon } from "@/components/demo/Icon";
import { money, PROVINCES } from "@/lib/demo/format";
import { quote, useActions, useDemo } from "@/lib/demo/store";
import { useShop } from "../shell";

type Form = { email: string; phone: string; first: string; last: string; line1: string; suburb: string; city: string; province: string; postcode: string };

export default function Checkout() {
  const { data } = useShop();
  const { state } = useDemo();
  const { placeOrder } = useActions();
  const router = useRouter();
  const store = data.store;
  const base = `/shop/${store.slug}`;
  const [f, setF] = useState<Form>({ email: "", phone: "", first: "", last: "", line1: "", suburb: "", city: "", province: "KwaZulu-Natal", postcode: "" });
  const [shipId, setShipId] = useState(store.shipping[0]?.id ?? "");
  const [codeInput, setCodeInput] = useState("");
  const [code, setCode] = useState("");
  const [consent, setConsent] = useState(false);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const summaryRef = useRef<HTMLDivElement>(null);

  const q = quote(state, store.id, shipId, code);
  const collect = q.rate.id === "collect";

  const errors: Partial<Record<keyof Form, string>> = {};
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email)) errors.email = "Enter an email address for your receipt.";
  if (f.phone.replace(/\D/g, "").length < 9) errors.phone = "Enter a phone number the courier can call.";
  if (!f.first.trim()) errors.first = "Enter your first name.";
  if (!f.last.trim()) errors.last = "Enter your last name.";
  if (!collect) {
    if (!f.line1.trim()) errors.line1 = "Enter your street address.";
    if (!f.city.trim()) errors.city = "Enter your town or city.";
    if (!/^\d{4}$/.test(f.postcode)) errors.postcode = "Enter your 4-digit postal code.";
  }
  const errList = Object.entries(errors) as [keyof Form, string][];

  if (q.cart.lines.length === 0 && !busy) {
    return (
      <div className="sf-404">
        <h1 className="sf-h">Your cart is empty</h1>
        <p>Add something to your cart to check out.</p>
        <Link className="sf-btn" href={`${base}/collections/all`}>Browse products</Link>
      </div>
    );
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setTried(true);
    setFailure("");
    if (errList.length) { requestAnimationFrame(() => summaryRef.current?.focus()); return; }
    setBusy(true);
    const res = placeOrder(store.id, {
      name: `${f.first.trim()} ${f.last.trim()}`, email: f.email.trim(), phone: f.phone.trim(), shipId, code, consent,
      address: collect ? { line1: "Collect in store", suburb: "", city: store.city, province: "", postcode: "" } : { line1: f.line1.trim(), suburb: f.suburb.trim(), city: f.city.trim(), province: f.province, postcode: f.postcode },
    });
    if (res.ok) router.push(`${base}/orders/${res.token}?new=1`);
    else { setBusy(false); setFailure(res.error); }
  }

  const field = (k: keyof Form, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className="sf-field">
      <label htmlFor={`co-${k}`}>{label}</label>
      <input id={`co-${k}`} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} aria-invalid={tried && !!errors[k]} aria-describedby={tried && errors[k] ? `co-${k}-e` : undefined} {...props} />
      {tried && errors[k] && <div className="e" id={`co-${k}-e`}>{errors[k]}</div>}
    </div>
  );

  return (
    <div className="sf-checkout">
      <form className="sf-co-main" onSubmit={submit} noValidate>
        <div className="sf-co-inner">
          <Link href={base} className="sf-logo">{store.name}</Link>
          <div className="sf-crumbs" style={{ marginTop: 12 }}><Link href={`${base}/cart`}>Cart</Link> / Details and payment</div>

          {tried && errList.length > 0 && (
            <div ref={summaryRef} tabIndex={-1} role="alert" className="sf-demo" style={{ background: "#fbe7e4", borderColor: "#f0c3bc", color: "#7a1a10" }}>
              <Icon name="warn" />
              <div><strong>Check {errList.length === 1 ? "this field" : `these ${errList.length} fields`}:</strong>
                <ul style={{ margin: "4px 0 0", paddingLeft: 18 }}>{errList.map(([k, m]) => <li key={k}><a href={`#co-${k}`} style={{ textDecoration: "underline" }}>{m}</a></li>)}</ul></div>
            </div>
          )}
          {failure && <div role="alert" className="sf-demo" style={{ background: "#fbe7e4", borderColor: "#f0c3bc", color: "#7a1a10" }}><Icon name="warn" /><div>{failure} <Link href={`${base}/cart`} style={{ textDecoration: "underline" }}>Go to cart</Link></div></div>}

          <h2>Contact</h2>
          {field("email", "Email", { type: "email", autoComplete: "email", inputMode: "email" })}
          {field("phone", "Mobile number", { type: "tel", autoComplete: "tel", placeholder: "082 123 4567" })}
          <label className="sf-consent"><input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /> Email me about new stock and offers from {store.name}. Unsubscribe any time.</label>

          <h2>Delivery</h2>
          <div className="sf-rates" role="radiogroup" aria-label="Delivery method">
            {store.shipping.map((r) => {
              const free = q.cart.subtotalCents >= 100000 && r.id !== "collect";
              return (
                <label key={r.id} className="sf-rate">
                  <input type="radio" name="ship" checked={shipId === r.id} onChange={() => setShipId(r.id)} />
                  <span><span className="n">{r.name}</span><span className="d" style={{ display: "block" }}>{r.detail}</span></span>
                  <span className="c">{r.cents === 0 || free ? "Free" : money(r.cents)}</span>
                </label>
              );
            })}
          </div>

          <div style={{ marginTop: 16 }}>
            <div className="sf-2">{field("first", "First name", { autoComplete: "given-name" })}{field("last", "Last name", { autoComplete: "family-name" })}</div>
            {!collect && (
              <>
                {field("line1", "Street address", { autoComplete: "address-line1" })}
                {field("suburb", "Suburb (optional)", { autoComplete: "address-line2" })}
                <div className="sf-3">
                  {field("city", "City or town", { autoComplete: "address-level2" })}
                  <div className="sf-field"><label htmlFor="co-province">Province</label>
                    <select id="co-province" value={f.province} onChange={(e) => setF({ ...f, province: e.target.value })} autoComplete="address-level1">{PROVINCES.map((p) => <option key={p}>{p}</option>)}</select></div>
                  {field("postcode", "Postal code", { inputMode: "numeric", autoComplete: "postal-code", maxLength: 4 })}
                </div>
              </>
            )}
            {collect && <p style={{ color: "var(--soft)", fontSize: 14.5 }}>Collect from {store.name} in {store.city}. We&apos;ll email you when it&apos;s ready.</p>}
          </div>

          <h2>Payment</h2>
          <div className="sf-pay">
            <strong>PayFast</strong>: card, Instant EFT or SnapScan. After you place the order, PayFast&apos;s secure page takes the payment.
          </div>
          <div className="sf-demo"><Icon name="info" /><div><strong>Demo checkout.</strong> There&apos;s no payment page and no money moves. Placing the order records a test payment so you can follow it in the workspace.</div></div>

          <button className="sf-btn accent" type="submit" disabled={busy} style={{ width: "100%", height: 54, marginTop: 20, fontSize: 16 }}>
            {busy ? "Placing order…" : `Place order, ${money(q.totalCents)}`}
          </button>
          <p style={{ fontSize: 13, color: "var(--soft)", marginTop: 12 }}>By placing your order you agree to {store.name}&apos;s terms. Your details are shared only with {store.name} and its courier.</p>
        </div>
      </form>

      <aside className="sf-co-side" aria-label="Order summary">
        <div className="sf-co-inner">
          <ul className="sf-co-lines">
            {q.cart.lines.map((l) => (
              <li key={l.variantId}>
                <span className="im"><img src={l.product.image.replace("-1200", "-640")} alt="" /><span className="q" aria-label={`Quantity ${l.qty}`}>{l.qty}</span></span>
                <span><span style={{ fontWeight: 500 }}>{l.product.title}</span>{l.variant.title !== "Default" && <span style={{ display: "block", fontSize: 13.5, color: "var(--soft)" }}>{l.variant.title}</span>}</span>
                <span style={{ fontVariantNumeric: "tabular-nums" }}>{money(l.lineCents)}</span>
              </li>
            ))}
          </ul>
          <form className="sf-code" onSubmit={(e) => { e.preventDefault(); setCode(codeInput); }}>
            <label className="sr-only" htmlFor="code">Discount code</label>
            <input id="code" placeholder="Discount code" value={codeInput} onChange={(e) => setCodeInput(e.target.value)} />
            <button className="sf-btn ghost" type="submit" disabled={!codeInput.trim()}>Apply</button>
          </form>
          {code && q.codeError && <p className="e" role="alert" style={{ color: "#b42318", fontSize: 13.5, marginTop: -6, marginBottom: 10 }}>{q.codeError}</p>}
          {q.discount && <p style={{ fontSize: 13.5, marginTop: -6, marginBottom: 10 }}><strong>{q.discount.code}</strong> applied. <button onClick={() => { setCode(""); setCodeInput(""); }} style={{ background: "none", border: 0, padding: 0, textDecoration: "underline", cursor: "pointer", color: "inherit", font: "inherit" }}>Remove</button></p>}
          <div className="sf-totals">
            <span>Subtotal</span><span>{money(q.cart.subtotalCents)}</span>
            {q.discountCents > 0 && <><span>Discount</span><span>−{money(q.discountCents)}</span></>}
            <span>Delivery</span><span>{q.shippingCents === 0 ? "Free" : money(q.shippingCents)}</span>
            <span className="grand">Total</span><span className="grand">{money(q.totalCents)}</span>
            <span style={{ fontSize: 13, color: "var(--soft)" }}>Includes VAT of</span><span style={{ fontSize: 13, color: "var(--soft)" }}>{money(q.vatCents)}</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
