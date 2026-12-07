"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Build } from "./builder";
import { buildSeed, SCHEMA } from "./seed";
import { cleanSettings, DEFAULT_TOKENS, newSection } from "./sections";
import type { CartLine, DemoState, Discount, Order, Product, Role, Section, Store, ThemeTokens } from "./types";

/**
 * The demo backend: one state object in the browser, persisted to
 * localStorage and synced between tabs, so the workspace and the storefront
 * open side by side stay in step (publish in one, see it in the other).
 *
 * Every mutation goes through `commit`, and the rules a server would enforce
 * (prices from the catalogue, stock checks, permitted roles, validated theme
 * settings) are enforced here, so the UI is designed against the same
 * constraints the real API will have.
 */

const KEY = "miraistitch_demo";

type Toast = { id: number; text: string; tone: "ok" | "warn" };

type Ctx = {
  state: DemoState;
  ready: boolean;
  toasts: Toast[];
  notify: (text: string, tone?: Toast["tone"]) => void;
  reset: () => void;
  commit: (fn: (s: DemoState) => void) => void;
};

const DemoContext = createContext<Ctx | null>(null);

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const seed = useMemo(buildSeed, []);
  const [state, setState] = useState<DemoState>(seed);
  const [ready, setReady] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const skipWrite = useRef(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DemoState;
        if (parsed.schema === SCHEMA) setState(parsed);
      }
    } catch { /* corrupt or blocked storage: keep the seed */ }
    setReady(true);

    const onStorage = (e: StorageEvent) => {
      if (e.key !== KEY) return;
      skipWrite.current = true;
      setState(e.newValue ? (JSON.parse(e.newValue) as DemoState) : buildSeed());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (skipWrite.current) { skipWrite.current = false; return; }
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* quota: demo keeps working in memory */ }
  }, [state, ready]);

  const notify = useCallback((text: string, tone: Toast["tone"] = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t.slice(-2), { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3600);
  }, []);

  // Mutations run synchronously against the latest state (not inside a React
  // updater), so an action can return a result — e.g. the new order's token —
  // and two actions in one handler see each other's changes.
  const latest = useRef(state);
  latest.current = state;

  const commit = useCallback((fn: (s: DemoState) => void) => {
    const next = structuredClone(latest.current);
    fn(next);
    latest.current = next;
    setState(next);
  }, []);

  const reset = useCallback(() => {
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
    skipWrite.current = true;
    const fresh = buildSeed();
    latest.current = fresh;
    setState(fresh);
  }, []);

  const value = useMemo(() => ({ state, ready, toasts, notify, reset, commit }), [state, ready, toasts, notify, reset, commit]);
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo must be used inside <DemoProvider>");
  return ctx;
}

export function Toasts() {
  const { toasts } = useDemo();
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={"toast" + (t.tone === "warn" ? " warn" : "")}>{t.text}</div>
      ))}
    </div>
  );
}

/* ── selectors ─────────────────────────────────────────────────────────── */

export const productStock = (p: Product) => p.variants.reduce((s, v) => s + v.stock, 0);
export const productPrice = (p: Product) => Math.min(...p.variants.map((v) => v.priceCents));

export function storeBySlug(s: DemoState, slug: string) {
  return s.stores.find((x) => x.slug === slug) ?? null;
}

export function cartView(s: DemoState, storeId: string) {
  const lines = (s.carts[storeId] ?? [])
    .map((l) => {
      const p = s.products.find((x) => x.id === l.productId && x.storeId === storeId && x.status === "active");
      const v = p?.variants.find((x) => x.id === l.variantId);
      return p && v ? { ...l, product: p, variant: v, lineCents: v.priceCents * l.qty } : null;
    })
    .filter(Boolean) as (CartLine & { product: Product; variant: Product["variants"][number]; lineCents: number })[];
  return { lines, count: lines.reduce((n, l) => n + l.qty, 0), subtotalCents: lines.reduce((n, l) => n + l.lineCents, 0) };
}

export function quote(s: DemoState, storeId: string, shipId: string, code: string) {
  const store = s.stores.find((x) => x.id === storeId)!;
  const cart = cartView(s, storeId);
  const rate = store.shipping.find((r) => r.id === shipId) ?? store.shipping[0];
  const freeOver = cart.subtotalCents >= 100000 && rate.id !== "collect";
  let shippingCents = freeOver ? 0 : rate.cents;
  let discountCents = 0;
  let discount: Discount | null = null;
  let codeError = "";
  const c = code.trim().toUpperCase();
  if (c) {
    const d = s.discounts.find((x) => x.storeId === storeId && x.code === c);
    if (!d || !d.active) codeError = "That code isn't valid for this store.";
    else if (d.limit !== null && d.used >= d.limit) codeError = "That code has been used up.";
    else if (cart.subtotalCents < d.minSubtotalCents) codeError = `Spend ${(d.minSubtotalCents / 100).toFixed(0)} rand or more to use this code.`;
    else {
      discount = d;
      if (d.kind === "percent") discountCents = Math.round((cart.subtotalCents * d.value) / 100);
      if (d.kind === "fixed") discountCents = Math.min(d.value, cart.subtotalCents);
      if (d.kind === "free_shipping") shippingCents = 0;
    }
  }
  const totalCents = cart.subtotalCents + shippingCents - discountCents;
  return { cart, rate, freeOver, shippingCents, discountCents, discount, codeError, totalCents, vatCents: Math.round(totalCents - totalCents / (1 + store.vatRate / 100)) };
}

/* ── actions ───────────────────────────────────────────────────────────── */

export function useActions() {
  const { commit, notify } = useDemo();

  return useMemo(() => ({
    updateStore(storeId: string, patch: Partial<Store>) {
      commit((s) => { Object.assign(s.stores.find((x) => x.id === storeId)!, patch); });
    },

    createStore(name: string, slug: string, build?: Build): string {
      const id = `st_${slug.replace(/-/g, "_")}_${Date.now().toString(36)}`;
      commit((s) => {
        s.stores.push({
          id, slug, name, tagline: build?.tagline ?? "", currency: "ZAR", status: "draft", role: "owner",
          createdAt: new Date().toISOString(), email: s.user.email, city: build?.city ?? "", vatRate: 15,
          shipping: build?.shipping.length ? build.shipping : [{ id: "tcg", name: "The Courier Guy", detail: "Door to door, 2–4 working days", cents: 9900 }],
          payments: { provider: "payfast", status: "not_connected" },
          domain: { subdomain: slug, custom: null, customStatus: "none" },
        });
        s.team.push({ id: `tm_${Date.now()}`, storeId: id, name: "You", email: s.user.email, role: "owner", status: "active" });
        let sections: Section[];
        let tokens = DEFAULT_TOKENS;
        if (build) {
          sections = build.sections.map((sec) => ({ ...sec, settings: cleanSettings(sec.type, sec.settings) }));
          tokens = build.tokens;
        } else {
          sections = [newSection("hero"), newSection("featured"), newSection("newsletter")];
          sections[0].settings.heading = name;
        }
        const v = { version: 1, at: new Date().toISOString(), sections, tokens, note: build ? "Drafted by the store builder" : "Starting layout" };
        s.themes.push({ storeId: id, draft: structuredClone(sections), draftTokens: { ...tokens }, baseVersion: 1, dirty: false, published: v, history: [v] });
      });
      return id;
    },

    saveProduct(p: Product) {
      commit((s) => {
        const i = s.products.findIndex((x) => x.id === p.id);
        if (i === -1) s.products.unshift(p);
        else s.products[i] = p;
      });
    },

    setProductStatus(ids: string[], status: Product["status"]) {
      commit((s) => { s.products.forEach((p) => { if (ids.includes(p.id)) p.status = status; }); });
      notify(`${ids.length === 1 ? "Product" : `${ids.length} products`} ${status === "active" ? "set to active" : status === "archived" ? "archived" : "moved to draft"}`);
    },

    adjustStock(productId: string, variantId: string, stock: number) {
      commit((s) => {
        const v = s.products.find((p) => p.id === productId)?.variants.find((x) => x.id === variantId);
        if (v) v.stock = Math.max(0, Math.floor(stock));
      });
    },

    fulfil(orderId: string, qty: Record<string, number>, tracking: { carrier: string; number: string } | null) {
      commit((s) => {
        const o = s.orders.find((x) => x.id === orderId)!;
        let shipped = 0;
        for (const l of o.lines) {
          const add = Math.min(qty[l.variantId] ?? 0, l.qty - l.fulfilledQty);
          l.fulfilledQty += add;
          shipped += add;
        }
        o.fulfilment = o.lines.every((l) => l.fulfilledQty === l.qty) ? "fulfilled" : o.lines.some((l) => l.fulfilledQty > 0) ? "partial" : "unfulfilled";
        if (tracking) o.tracking = tracking;
        o.timeline.push({ at: new Date().toISOString(), text: `${shipped} ${shipped === 1 ? "item" : "items"} marked as shipped${tracking ? ` with ${tracking.carrier}, tracking ${tracking.number}` : ""}` });
      });
      notify("Items marked as shipped");
    },

    refund(orderId: string, cents: number, reason: string) {
      commit((s) => {
        const o = s.orders.find((x) => x.id === orderId)!;
        const amount = Math.min(cents, o.totalCents - o.refundedCents);
        o.refundedCents += amount;
        o.payment = o.refundedCents >= o.totalCents ? "refunded" : "partially_refunded";
        o.timeline.push({ at: new Date().toISOString(), text: `Refunded R${(amount / 100).toFixed(2)}${reason ? `: ${reason}` : ""} (demo, no money moved)` });
      });
      notify("Refund recorded");
    },

    updateDraft(storeId: string, sections: Section[], tokens?: ThemeTokens) {
      commit((s) => {
        const t = s.themes.find((x) => x.storeId === storeId)!;
        t.draft = sections.map((sec) => ({ ...sec, settings: cleanSettings(sec.type, sec.settings) }));
        if (tokens) t.draftTokens = tokens;
        t.dirty = true;
      });
    },

    publish(storeId: string, note: string) {
      commit((s) => {
        const t = s.themes.find((x) => x.storeId === storeId)!;
        const version = Math.max(...t.history.map((h) => h.version)) + 1;
        const v = { version, at: new Date().toISOString(), sections: structuredClone(t.draft), tokens: { ...t.draftTokens }, note: note || "Published from the editor" };
        t.published = v;
        t.history.unshift(v);
        t.baseVersion = version;
        t.dirty = false;
      });
      notify("Published. Your storefront is updated.");
    },

    rollback(storeId: string, version: number) {
      commit((s) => {
        const t = s.themes.find((x) => x.storeId === storeId)!;
        const from = t.history.find((h) => h.version === version)!;
        const next = Math.max(...t.history.map((h) => h.version)) + 1;
        const v = { version: next, at: new Date().toISOString(), sections: structuredClone(from.sections), tokens: { ...from.tokens }, note: `Restored version ${version}` };
        t.published = v;
        t.history.unshift(v);
        t.draft = structuredClone(from.sections);
        t.draftTokens = { ...from.tokens };
        t.baseVersion = next;
        t.dirty = false;
      });
      notify(`Version ${version} restored and published`);
    },

    discardDraft(storeId: string) {
      commit((s) => {
        const t = s.themes.find((x) => x.storeId === storeId)!;
        t.draft = structuredClone(t.published.sections);
        t.draftTokens = { ...t.published.tokens };
        t.baseVersion = t.published.version;
        t.dirty = false;
      });
      notify("Changes discarded");
    },

    saveDiscount(d: Discount) {
      commit((s) => {
        const i = s.discounts.findIndex((x) => x.id === d.id);
        if (i === -1) s.discounts.unshift(d); else s.discounts[i] = d;
      });
    },

    invite(storeId: string, email: string, role: Role) {
      commit((s) => { s.team.push({ id: `tm_${Date.now()}`, storeId, name: "", email, role, status: "invited" }); });
      notify(`Invitation sent to ${email} (demo, no email sent)`);
    },

    setRole(memberId: string, role: Role) {
      commit((s) => { s.team.find((m) => m.id === memberId)!.role = role; });
    },

    removeMember(memberId: string) {
      commit((s) => { s.team = s.team.filter((m) => m.id !== memberId); });
      notify("Access removed. It takes effect on their next request.");
    },

    addToCart(storeId: string, productId: string, variantId: string, qty = 1) {
      commit((s) => {
        const cart = (s.carts[storeId] ??= []);
        const v = s.products.find((p) => p.id === productId)?.variants.find((x) => x.id === variantId);
        if (!v) return;
        const line = cart.find((l) => l.variantId === variantId);
        const want = (line?.qty ?? 0) + qty;
        const capped = Math.min(want, v.stock);
        if (line) line.qty = capped; else if (capped > 0) cart.push({ productId, variantId, qty: capped });
      });
    },

    setQty(storeId: string, variantId: string, qty: number) {
      commit((s) => {
        const cart = s.carts[storeId] ?? [];
        const line = cart.find((l) => l.variantId === variantId);
        if (!line) return;
        const v = s.products.find((p) => p.id === line.productId)?.variants.find((x) => x.id === variantId);
        line.qty = Math.max(0, Math.min(qty, v?.stock ?? 0));
        s.carts[storeId] = cart.filter((l) => l.qty > 0);
      });
    },

    placeOrder(
      storeId: string,
      input: { name: string; email: string; phone: string; address: Order["address"]; shipId: string; code: string; consent: boolean },
    ): { ok: true; token: string } | { ok: false; error: string } {
      let result: { ok: true; token: string } | { ok: false; error: string } = { ok: false, error: "Your cart is empty." };
      commit((s) => {
        const q = quote(s, storeId, input.shipId, input.code);
        if (q.cart.lines.length === 0) return;
        const short = q.cart.lines.find((l) => l.variant.stock < l.qty);
        if (short) { result = { ok: false, error: `Only ${short.variant.stock} left of ${short.product.title}. Update your cart to continue.` }; return; }

        let customer = s.customers.find((c) => c.storeId === storeId && c.email.toLowerCase() === input.email.toLowerCase());
        if (!customer) {
          customer = { id: `cus_${Date.now()}`, storeId, name: input.name, email: input.email, phone: input.phone, city: input.address.city, province: input.address.province, marketingConsent: input.consent, createdAt: new Date().toISOString() };
          s.customers.push(customer);
        }
        const number = Math.max(1000, ...s.orders.filter((o) => o.storeId === storeId).map((o) => o.number)) + 1;
        const token = crypto.randomUUID().replace(/-/g, "");
        const now = new Date().toISOString();
        s.orders.unshift({
          id: `ord_${Date.now()}`, storeId, number, token, customerId: customer.id, name: input.name, email: input.email,
          address: input.address,
          lines: q.cart.lines.map((l) => ({ productId: l.productId, variantId: l.variantId, title: l.product.title, variantTitle: l.variant.title === "Default" ? "" : l.variant.title, image: l.product.image, sku: l.variant.sku, qty: l.qty, priceCents: l.variant.priceCents, fulfilledQty: 0 })),
          subtotalCents: q.cart.subtotalCents, shippingCents: q.shippingCents, discountCents: q.discountCents,
          discountCode: q.discount?.code ?? null, totalCents: q.totalCents, vatCents: q.vatCents,
          payment: "paid", refundedCents: 0, fulfilment: "unfulfilled", shipMethod: q.rate.name, tracking: null,
          source: "direct", createdAt: now, placedInDemo: true,
          timeline: [{ at: now, text: "Order placed" }, { at: now, text: "Demo payment approved (no money moved)" }],
        });
        for (const l of q.cart.lines) {
          const v = s.products.find((p) => p.id === l.productId)!.variants.find((x) => x.id === l.variantId)!;
          v.stock -= l.qty;
        }
        if (q.discount) s.discounts.find((d) => d.id === q.discount!.id)!.used += 1;
        s.carts[storeId] = [];
        result = { ok: true, token };
      });
      return result;
    },
  }), [commit, notify]);
}
