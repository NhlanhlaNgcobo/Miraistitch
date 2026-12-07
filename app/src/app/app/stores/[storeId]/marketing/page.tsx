"use client";

import { useState } from "react";
import { Icon } from "@/components/demo/Icon";
import { Dialog, Gate, useCurrentStore } from "@/components/demo/Shell";
import { money } from "@/lib/demo/format";
import { useActions, useDemo } from "@/lib/demo/store";
import type { Discount } from "@/lib/demo/types";

export default function MarketingPage() {
  return <Gate perm="marketing"><Marketing /></Gate>;
}

const SOURCES = [
  { v: "instagram", l: "Instagram", m: "social" },
  { v: "facebook", l: "Facebook", m: "social" },
  { v: "tiktok", l: "TikTok", m: "social" },
  { v: "whatsapp", l: "WhatsApp", m: "messaging" },
  { v: "newsletter", l: "Email newsletter", m: "email" },
  { v: "google", l: "Google Ads", m: "cpc" },
];

function Marketing() {
  const store = useCurrentStore()!;
  const { state, notify } = useDemo();
  const [editing, setEditing] = useState<Discount | null>(null);
  const discounts = state.discounts.filter((d) => d.storeId === store.id);
  const products = state.products.filter((p) => p.storeId === store.id && p.status === "active");
  const collections = state.collections.filter((c) => c.storeId === store.id);

  const [target, setTarget] = useState("");
  const [source, setSource] = useState(SOURCES[0].v);
  const [campaign, setCampaign] = useState("summer-launch");
  const host = `https://${store.domain.custom && store.domain.customStatus === "verified" ? store.domain.custom : `${store.domain.subdomain}.miraistitch.co.za`}`;
  const src = SOURCES.find((s) => s.v === source)!;
  const slug = campaign.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const url = `${host}${target || "/"}?utm_source=${src.v}&utm_medium=${src.m}${slug ? `&utm_campaign=${slug}` : ""}`;

  return (
    <div className="page">
      <div className="ph">
        <div><h1>Marketing</h1><p className="lede">Bring buyers straight to your store. Links go to your own domain, not to a marketplace.</p></div>
      </div>

      <div className="grid-2">
        <div className="stack">
          <section className="panel">
            <div className="panel-h"><h2>Discount codes</h2><span className="side"><button className="b ghost sm" onClick={() => setEditing({ id: `dsc_${Date.now()}`, storeId: store.id, code: "", kind: "percent", value: 10, minSubtotalCents: 0, used: 0, limit: null, active: true })}><Icon name="plus" size={15} /> Create code</button></span></div>
            {discounts.length === 0 ? (
              <p className="panel-b stone">No codes yet. A welcome code for first orders is a good place to start.</p>
            ) : (
              <div className="tbl-wrap" style={{ marginTop: 12 }}>
                <table className="tbl">
                  <thead><tr><th>Code</th><th>Discount</th><th className="hide-sm">Minimum spend</th><th className="r">Used</th><th>Status</th><th /></tr></thead>
                  <tbody>
                    {discounts.map((d) => (
                      <tr key={d.id}>
                        <td><code className="code">{d.code}</code></td>
                        <td>{d.kind === "percent" ? `${d.value}% off` : d.kind === "fixed" ? `${money(d.value)} off` : "Free delivery"}</td>
                        <td className="hide-sm stone">{d.minSubtotalCents ? money(d.minSubtotalCents) : "None"}</td>
                        <td className="r tnum">{d.used}{d.limit !== null ? ` of ${d.limit}` : ""}</td>
                        <td>{d.active ? (d.limit !== null && d.used >= d.limit ? <span className="pill">Used up</span> : <span className="pill ok">Active</span>) : <span className="pill plain">Off</span>}</td>
                        <td className="r"><button className="b quiet sm" onClick={() => setEditing(d)}>Edit</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="panel">
            <div className="panel-h"><h2>Campaign link</h2></div>
            <p className="panel-sub">Tag the links you post so Analytics can show which channel brought each sale.</p>
            <div className="panel-b">
              <div className="split">
                <div className="field">
                  <label htmlFor="tgt">Link to</label>
                  <select id="tgt" value={target} onChange={(e) => setTarget(e.target.value)}>
                    <option value="">Home page</option>
                    {collections.map((c) => <option key={c.id} value={`/collections/${c.handle}`}>Collection: {c.title}</option>)}
                    {products.map((p) => <option key={p.id} value={`/products/${p.handle}`}>Product: {p.title}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="src">Where you&apos;ll post it</label>
                  <select id="src" value={source} onChange={(e) => setSource(e.target.value)}>{SOURCES.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}</select>
                </div>
              </div>
              <div className="field">
                <label htmlFor="cmp">Campaign name</label>
                <input id="cmp" value={campaign} onChange={(e) => setCampaign(e.target.value)} placeholder="black-friday" maxLength={40} />
              </div>
              <div className="linkout">
                <span className="tnum">{url}</span>
                <button className="b sm" onClick={() => { navigator.clipboard?.writeText(url).then(() => notify("Link copied"), () => notify("Couldn't copy. Select the link and copy it.", "warn")); }}><Icon name="copy" size={14} /> Copy</button>
              </div>
            </div>
          </section>
        </div>

        <div className="stack">
          <section className="panel">
            <div className="panel-h"><h2>Email subscribers</h2></div>
            <div className="panel-b">
              <div className="stat" style={{ padding: 0, border: 0 }}>
                <div className="v">{state.customers.filter((c) => c.storeId === store.id && c.marketingConsent).length}</div>
                <div className="d">people agreed to marketing email at checkout or sign-up</div>
              </div>
              <p className="small muted" style={{ marginTop: 12 }}>Sending campaigns is coming later. Consent is recorded at checkout now, so your list is ready when it arrives.</p>
            </div>
          </section>
          <section className="panel">
            <div className="panel-h"><h2>Ad channels</h2></div>
            <ul className="rows" style={{ marginTop: 8 }}>
              {["Meta (Facebook and Instagram)", "Google", "TikTok"].map((c) => (
                <li key={c}><span style={{ flex: 1 }}>{c}</span><span className="pill plain">Planned</span></li>
              ))}
            </ul>
            <p className="panel-b small muted" style={{ paddingTop: 6 }}>Pixel and catalogue connections aren&apos;t available in the demo.</p>
          </section>
        </div>
      </div>

      {editing && <DiscountDialog d={editing} existing={discounts} onClose={() => setEditing(null)} />}
    </div>
  );
}

function DiscountDialog({ d, existing, onClose }: { d: Discount; existing: Discount[]; onClose: () => void }) {
  const { saveDiscount } = useActions();
  const { notify } = useDemo();
  const [x, setX] = useState(d);
  const [val, setVal] = useState(d.kind === "fixed" ? String(d.value / 100) : String(d.value));
  const [min, setMin] = useState(d.minSubtotalCents ? String(d.minSubtotalCents / 100) : "");
  const [limit, setLimit] = useState(d.limit === null ? "" : String(d.limit));
  const isNew = !existing.some((e) => e.id === d.id);
  const codeErr = !x.code ? "Enter a code." : !/^[A-Z0-9-]{3,20}$/.test(x.code) ? "Use 3 to 20 letters, numbers or hyphens." : existing.some((e) => e.id !== x.id && e.code === x.code) ? "This store already has that code." : "";
  const n = parseFloat(val);
  const valErr = x.kind === "free_shipping" ? "" : !(n > 0) ? "Enter an amount above 0." : x.kind === "percent" && n > 90 ? "Keep percentage discounts at 90% or less." : "";

  return (
    <Dialog title={isNew ? "Create discount code" : `Edit ${d.code}`} onClose={onClose}
      footer={<><button className="b ghost" onClick={onClose}>Cancel</button>
        <button className="b gold" disabled={!!codeErr || !!valErr} onClick={() => {
          saveDiscount({ ...x, value: x.kind === "fixed" ? Math.round(n * 100) : x.kind === "percent" ? Math.round(n) : 0, minSubtotalCents: Math.round((parseFloat(min) || 0) * 100), limit: limit ? Math.max(1, parseInt(limit, 10)) : null });
          notify(isNew ? `${x.code} created` : `${x.code} saved`); onClose();
        }}>{isNew ? "Create code" : "Save"}</button></>}>
      <div className="field">
        <label htmlFor="code">Code</label>
        <input id="code" value={x.code} onChange={(e) => setX({ ...x, code: e.target.value.toUpperCase().replace(/\s/g, "") })} aria-invalid={!!codeErr && !!x.code} placeholder="WELCOME10" />
        {codeErr && x.code ? <p className="err">{codeErr}</p> : <p className="hint">Buyers type this at checkout.</p>}
      </div>
      <div className="split">
        <div className="field"><label htmlFor="kind">Type</label>
          <select id="kind" value={x.kind} onChange={(e) => setX({ ...x, kind: e.target.value as Discount["kind"] })}>
            <option value="percent">Percentage off</option><option value="fixed">Fixed amount off</option><option value="free_shipping">Free delivery</option>
          </select></div>
        {x.kind !== "free_shipping" && (
          <div className="field"><label htmlFor="val">{x.kind === "percent" ? "Percent" : "Amount"}</label>
            <div className="prefix"><span>{x.kind === "percent" ? "%" : "R"}</span><input id="val" inputMode="decimal" value={val} onChange={(e) => setVal(e.target.value)} aria-invalid={!!valErr} /></div>
            {valErr && <p className="err">{valErr}</p>}</div>
        )}
      </div>
      <div className="split">
        <div className="field"><label htmlFor="min">Minimum spend</label><div className="prefix"><span>R</span><input id="min" inputMode="decimal" value={min} onChange={(e) => setMin(e.target.value)} placeholder="None" /></div></div>
        <div className="field"><label htmlFor="lim">Total uses</label><input id="lim" type="number" min={1} value={limit} onChange={(e) => setLimit(e.target.value)} placeholder="No limit" /></div>
      </div>
      <label className="check"><input type="checkbox" checked={x.active} onChange={(e) => setX({ ...x, active: e.target.checked })} /> Active, buyers can use it now</label>
    </Dialog>
  );
}
