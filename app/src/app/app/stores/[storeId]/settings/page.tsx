"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/demo/Icon";
import { Dialog, Gate, useCurrentStore } from "@/components/demo/Shell";
import { can, ROLE_LABEL, ROLE_PERMISSIONS } from "@/lib/demo/format";
import { useActions, useDemo } from "@/lib/demo/store";
import type { Role, ShippingRate } from "@/lib/demo/types";

export default function SettingsPage() {
  return <Gate perm="settings"><Settings /></Gate>;
}

const TABS = [
  { id: "general", label: "General" },
  { id: "payments", label: "Payments" },
  { id: "delivery", label: "Delivery" },
  { id: "domains", label: "Domains" },
  { id: "team", label: "Team" },
  { id: "billing", label: "Plan and billing" },
] as const;
type Tab = (typeof TABS)[number]["id"];

function Settings() {
  const store = useCurrentStore()!;
  const [tab, setTab] = useState<Tab>("general");
  useEffect(() => {
    const h = window.location.hash.slice(1) as Tab;
    if (TABS.some((t) => t.id === h)) setTab(h);
  }, []);
  const go = (t: Tab) => { setTab(t); history.replaceState(null, "", `#${t}`); };

  return (
    <div className="page">
      <div className="ph"><div><h1>Settings</h1><p className="lede">For {store.name}. Each store has its own settings, payments and team.</p></div></div>
      <div className="settings">
        <nav className="set-nav" aria-label="Settings sections">
          {TABS.filter((t) => t.id !== "team" || can(store.role, "team")).map((t) => (
            <button key={t.id} aria-current={tab === t.id ? "page" : undefined} onClick={() => go(t.id)}>{t.label}</button>
          ))}
        </nav>
        <div>
          {tab === "general" && <General />}
          {tab === "payments" && <Payments />}
          {tab === "delivery" && <Delivery />}
          {tab === "domains" && <Domains />}
          {tab === "team" && <Team />}
          {tab === "billing" && <Billing />}
        </div>
      </div>
    </div>
  );
}

function General() {
  const store = useCurrentStore()!;
  const { updateStore } = useActions();
  const { notify } = useDemo();
  const [f, setF] = useState({ name: store.name, tagline: store.tagline, email: store.email, city: store.city });
  const changed = f.name !== store.name || f.tagline !== store.tagline || f.email !== store.email || f.city !== store.city;
  const nameErr = f.name.trim().length < 2 ? "Enter a store name." : "";
  const emailErr = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email) ? "" : "Enter an email address buyers can reply to.";

  return (
    <section className="panel">
      <div className="panel-h"><h2>Store details</h2></div>
      <div className="panel-b">
        <div className="field"><label htmlFor="sn">Store name</label><input id="sn" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} aria-invalid={!!nameErr} maxLength={60} />{nameErr && <p className="err">{nameErr}</p>}</div>
        <div className="field"><label htmlFor="tl">Tagline</label><input id="tl" value={f.tagline} onChange={(e) => setF({ ...f, tagline: e.target.value })} maxLength={90} /><p className="hint">Shown in your storefront footer and search results.</p></div>
        <div className="split">
          <div className="field"><label htmlFor="em">Customer email</label><input id="em" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} aria-invalid={!!emailErr} />{emailErr ? <p className="err">{emailErr}</p> : <p className="hint">Receipts are sent from Mirai-Stitch with replies going here.</p>}</div>
          <div className="field"><label htmlFor="ct">City</label><input id="ct" value={f.city} onChange={(e) => setF({ ...f, city: e.target.value })} placeholder="Durban" /><p className="hint">Used to work out delivery and shown to buyers.</p></div>
        </div>
        <div className="field"><label>Currency and tax</label><p className="stone" style={{ margin: 0 }}>South African rand. Prices include {store.vatRate}% VAT.</p></div>
        <button className="b" disabled={!changed || !!nameErr || !!emailErr} onClick={() => { updateStore(store.id, { name: f.name.trim(), tagline: f.tagline.trim(), email: f.email.trim(), city: f.city.trim() }); notify("Store details saved"); }}>Save</button>
      </div>
    </section>
  );
}

function Payments() {
  const store = useCurrentStore()!;
  const { updateStore } = useActions();
  const { notify } = useDemo();
  const owner = store.role === "owner";
  return (
    <section className="panel" id="payments">
      <div className="panel-h"><h2>PayFast</h2><span className="side">{store.payments.status === "sandbox" ? <span className="pill info">Sandbox (test payments)</span> : <span className="pill warn">Not connected</span>}</span></div>
      <div className="panel-b">
        <p className="stone" style={{ marginTop: 0 }}>Buyers pay by card, Instant EFT or SnapScan on PayFast&apos;s own secure page. Mirai-Stitch never sees card numbers.</p>
        <div className="banner warn"><Icon name="warn" /><div className="grow"><strong>Live payments aren&apos;t available yet.</strong> How money moves from buyers to merchants is still being decided, so only the PayFast sandbox can be connected. No real money moves.</div></div>
        {store.payments.status === "not_connected" ? (
          <button className="b gold" disabled={!owner} onClick={() => { updateStore(store.id, { payments: { provider: "payfast", status: "sandbox" } }); notify("PayFast sandbox connected"); }}>Connect PayFast sandbox</button>
        ) : (
          <button className="b ghost" disabled={!owner} onClick={() => { updateStore(store.id, { payments: { provider: "payfast", status: "not_connected" } }); notify("PayFast disconnected"); }}>Disconnect</button>
        )}
        {!owner && <p className="hint small muted" style={{ marginTop: 8 }}>Only the store owner can connect or change payments.</p>}
      </div>
    </section>
  );
}

function Delivery() {
  const store = useCurrentStore()!;
  const { updateStore } = useActions();
  const { notify } = useDemo();
  const [rates, setRates] = useState<(ShippingRate & { price: string })[]>(store.shipping.map((r) => ({ ...r, price: (r.cents / 100).toFixed(2) })));
  const invalid = rates.some((r) => !r.name.trim() || !(parseFloat(r.price) >= 0));
  return (
    <section className="panel">
      <div className="panel-h"><h2>Delivery rates</h2></div>
      <p className="panel-sub">Buyers choose one at checkout. Orders over R1,000 get free door-to-door delivery.</p>
      <div className="panel-b">
        <div className="tbl-wrap" style={{ border: "1px solid var(--line)", borderRadius: 10 }}>
          <table className="tbl">
            <thead><tr><th>Name</th><th className="hide-sm">Shown to buyers</th><th>Price</th><th /></tr></thead>
            <tbody>
              {rates.map((r, i) => (
                <tr key={r.id}>
                  <td><input value={r.name} aria-label="Rate name" onChange={(e) => setRates(rates.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} /></td>
                  <td className="hide-sm"><input value={r.detail} aria-label="Description" onChange={(e) => setRates(rates.map((x, j) => (j === i ? { ...x, detail: e.target.value } : x)))} /></td>
                  <td style={{ width: 140 }}><div className="prefix"><span>R</span><input inputMode="decimal" value={r.price} aria-label="Price" onChange={(e) => setRates(rates.map((x, j) => (j === i ? { ...x, price: e.target.value } : x)))} /></div></td>
                  <td className="r"><button className="iconbtn" aria-label={`Remove ${r.name}`} disabled={rates.length === 1} onClick={() => setRates(rates.filter((_, j) => j !== i))}><Icon name="trash" size={15} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <button className="b ghost sm" onClick={() => setRates([...rates, { id: `r_${Date.now()}`, name: "", detail: "", cents: 0, price: "" }])}><Icon name="plus" size={15} /> Add rate</button>
          <button className="b sm" style={{ marginLeft: "auto" }} disabled={invalid} onClick={() => { updateStore(store.id, { shipping: rates.map(({ price, ...r }) => ({ ...r, name: r.name.trim(), cents: Math.round(parseFloat(price) * 100) })) }); notify("Delivery rates saved"); }}>Save rates</button>
        </div>
        {invalid && <p className="err small" style={{ marginTop: 8 }}>Every rate needs a name and a price (R0 for free).</p>}
        <p className="small muted" style={{ marginTop: 12 }}>Live courier quotes and waybills are planned. For now rates are flat.</p>
      </div>
    </section>
  );
}

function Domains() {
  const store = useCurrentStore()!;
  const [show, setShow] = useState(false);
  return (
    <section className="panel">
      <div className="panel-h"><h2>Domains</h2></div>
      <ul className="rows" style={{ marginTop: 8 }}>
        <li><Icon name="globe" /><span style={{ flex: 1 }}><span className="strong">{store.domain.subdomain}.miraistitch.co.za</span><span className="small stone" style={{ display: "block" }}>Free address, always works</span></span><span className="pill ok">Connected</span></li>
        {store.domain.custom && (
          <li><Icon name="globe" /><span style={{ flex: 1 }}><span className="strong">{store.domain.custom}</span><span className="small stone" style={{ display: "block" }}>Waiting for the DNS record. This can take up to 24 hours.</span></span>
            <span className="pill warn">Checking</span><button className="b quiet sm" onClick={() => setShow(true)}>DNS record</button></li>
        )}
      </ul>
      <div className="panel-b">
        <button className="b ghost sm" disabled title="Not available in the demo"><Icon name="plus" size={15} /> Connect a domain you own</button>
        <p className="small muted" style={{ marginTop: 8 }}>Connecting new domains isn&apos;t available in the demo. Mirai-Stitch only serves a domain after proving you control it.</p>
      </div>
      {show && (
        <Dialog title="Add this DNS record" onClose={() => setShow(false)}>
          <p className="stone" style={{ marginTop: 0 }}>At the company you bought {store.domain.custom} from, add:</p>
          <dl className="kv" style={{ background: "var(--bg)", padding: 14, borderRadius: 10 }}>
            <dt>Type</dt><dd style={{ textAlign: "left" }}>CNAME</dd>
            <dt>Name</dt><dd style={{ textAlign: "left" }}>{store.domain.custom?.split(".")[0]}</dd>
            <dt>Value</dt><dd style={{ textAlign: "left" }}>stores.miraistitch.co.za</dd>
          </dl>
          <p className="small muted">We check automatically and switch your store over once the record is found. Example values only in the demo.</p>
        </Dialog>
      )}
    </section>
  );
}

function Team() {
  const store = useCurrentStore()!;
  const { state } = useDemo();
  const { invite, setRole, removeMember } = useActions();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setR] = useState<Role>("fulfilment");
  const team = state.team.filter((m) => m.storeId === store.id);
  const emailErr = !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? "Enter their email address." : team.some((m) => m.email === email) ? "That person is already on the team." : "";
  const describe = (r: Role) => ROLE_PERMISSIONS[r].filter((p) => p !== "refunds" && p !== "team").join(", ");

  return (
    <section className="panel">
      <div className="panel-h"><h2>Team</h2><span className="side"><button className="b ghost sm" onClick={() => setOpen(true)}><Icon name="plus" size={15} /> Invite</button></span></div>
      <div className="tbl-wrap" style={{ marginTop: 12 }}>
        <table className="tbl">
          <thead><tr><th>Person</th><th>Role</th><th className="hide-sm">Can use</th><th /></tr></thead>
          <tbody>
            {team.map((m) => (
              <tr key={m.id}>
                <td><span className="strong">{m.name || m.email}</span>{m.name && <span className="small muted" style={{ display: "block" }}>{m.email}</span>}{m.status === "invited" && <span className="pill warn" style={{ marginTop: 4 }}>Invitation sent</span>}</td>
                <td>
                  {m.role === "owner" ? <span className="strong">Owner</span> : (
                    <select value={m.role} aria-label={`Role for ${m.name || m.email}`} onChange={(e) => setRole(m.id, e.target.value as Role)} style={{ width: "auto" }}>
                      {(["manager", "catalogue", "fulfilment", "support"] as Role[]).map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
                    </select>
                  )}
                </td>
                <td className="hide-sm small stone">{m.role === "owner" ? "Everything, including payments and the team" : describe(m.role)}</td>
                <td className="r">{m.role !== "owner" && <button className="b quiet sm" onClick={() => removeMember(m.id)}>Remove</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="panel-b small muted">Roles apply to this store only. Refunds are limited to the owner.</p>
      {open && (
        <Dialog title="Invite someone" onClose={() => setOpen(false)}
          footer={<><button className="b ghost" onClick={() => setOpen(false)}>Cancel</button><button className="b gold" disabled={!!emailErr} onClick={() => { invite(store.id, email.trim().toLowerCase(), role); setOpen(false); setEmail(""); }}>Send invitation</button></>}>
          <div className="field"><label htmlFor="ie">Email</label><input id="ie" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" />{email && emailErr && <p className="err">{emailErr}</p>}</div>
          <div className="field"><label htmlFor="ir">Role</label>
            <select id="ir" value={role} onChange={(e) => setR(e.target.value as Role)}>{(["manager", "catalogue", "fulfilment", "support"] as Role[]).map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}</select>
            <p className="hint">Can use: {describe(role)}.</p></div>
          <p className="small muted">The invitation expires after 7 days and only works for the email address it was sent to.</p>
        </Dialog>
      )}
    </section>
  );
}

function Billing() {
  return (
    <section className="panel">
      <div className="panel-h"><h2>Plan and billing</h2><span className="side"><span className="pill plain">Planned</span></span></div>
      <div className="panel-b stone">
        <p style={{ marginTop: 0 }}>Plans and pricing haven&apos;t been set. Your Mirai-Stitch subscription will be billed separately from your store&apos;s sales: cancelling it never touches orders you&apos;ve been paid for.</p>
      </div>
    </section>
  );
}
