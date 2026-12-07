import { DEMO_NOW } from "./format";
import type { Channel, DemoState } from "./types";

/**
 * Reporting from demo orders. Revenue counts only paid orders, net of
 * refunds; that's the rule the real analytics must follow (revenue from
 * verified payments, never from a thank-you page). Sessions are synthetic
 * and labelled as such wherever they appear.
 */

const DAY = 86_400_000;

export type DayPoint = { date: string; label: string; salesCents: number; orders: number; sessions: number };

function dayKey(t: number) {
  return new Date(t + 2 * 3_600_000).toISOString().slice(0, 10); // SAST date
}

export function series(s: DemoState, storeId: string, days: number, offset = 0): DayPoint[] {
  const end = DEMO_NOW - offset * DAY;
  const buckets = new Map<string, DayPoint>();
  const fmt = new Intl.DateTimeFormat("en-ZA", { day: "numeric", month: "short", timeZone: "Africa/Johannesburg" });
  for (let i = days - 1; i >= 0; i--) {
    const t = end - i * DAY;
    const k = dayKey(t);
    // deterministic synthetic sessions with a weekend dip
    const dow = new Date(t).getUTCDay();
    const base = storeId === "st_northgate" ? 140 : 60;
    const wobble = ((Math.sin(t / DAY) + 1) * 0.5) * 40;
    buckets.set(k, { date: k, label: fmt.format(new Date(t)), salesCents: 0, orders: 0, sessions: Math.round(base + wobble - (dow === 0 || dow === 6 ? 30 : 0)) });
  }
  for (const o of s.orders) {
    if (o.storeId !== storeId || o.payment === "pending") continue;
    const b = buckets.get(dayKey(new Date(o.createdAt).getTime()));
    if (!b) continue;
    b.orders += 1;
    b.salesCents += o.totalCents - o.refundedCents;
  }
  return [...buckets.values()];
}

export function totals(points: DayPoint[]) {
  const sales = points.reduce((n, p) => n + p.salesCents, 0);
  const orders = points.reduce((n, p) => n + p.orders, 0);
  const sessions = points.reduce((n, p) => n + p.sessions, 0);
  return { sales, orders, sessions, aov: orders ? Math.round(sales / orders) : 0, conversion: sessions ? orders / sessions : 0 };
}

export const CHANNEL_LABEL: Record<Channel, string> = {
  instagram: "Instagram", google: "Google search", direct: "Direct", email: "Email", whatsapp: "WhatsApp", tiktok: "TikTok",
};

export function byChannel(s: DemoState, storeId: string, days: number) {
  const since = DEMO_NOW - days * DAY;
  const m = new Map<Channel, { orders: number; salesCents: number }>();
  for (const o of s.orders) {
    if (o.storeId !== storeId || o.payment === "pending" || new Date(o.createdAt).getTime() < since) continue;
    const c = m.get(o.source) ?? { orders: 0, salesCents: 0 };
    c.orders += 1;
    c.salesCents += o.totalCents - o.refundedCents;
    m.set(o.source, c);
  }
  return [...m.entries()].map(([channel, v]) => ({ channel, label: CHANNEL_LABEL[channel], ...v })).sort((a, b) => b.salesCents - a.salesCents);
}

export function topProducts(s: DemoState, storeId: string, days: number) {
  const since = DEMO_NOW - days * DAY;
  const m = new Map<string, { title: string; image: string; units: number; salesCents: number }>();
  for (const o of s.orders) {
    if (o.storeId !== storeId || o.payment === "pending" || new Date(o.createdAt).getTime() < since) continue;
    for (const l of o.lines) {
      const r = m.get(l.productId) ?? { title: l.title, image: l.image, units: 0, salesCents: 0 };
      r.units += l.qty;
      r.salesCents += l.qty * l.priceCents;
      m.set(l.productId, r);
    }
  }
  return [...m.values()].sort((a, b) => b.salesCents - a.salesCents);
}

export const pctChange = (now: number, before: number) => (before === 0 ? null : (now - before) / before);
