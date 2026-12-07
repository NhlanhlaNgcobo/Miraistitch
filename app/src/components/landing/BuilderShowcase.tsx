"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Sections, StoreFooter, StoreFrame, StoreHeader } from "@/components/storefront/Sections";
import { buildStorefront, KINDS, LOOKS, type KindId, type LookId } from "@/lib/demo/builder";
import { buildSeed } from "@/lib/demo/seed";
import type { Product, Store } from "@/lib/demo/types";

/**
 * The homepage's builder demo: a phone that lays out a store from four answers,
 * over and over with different shops. It uses the real storefront renderer and
 * the real builder, so what it shows is what a merchant gets.
 * Pauses off screen, has a pause button, and holds still for reduced motion.
 */

type Run = { name: string; kind: KindId; look: LookId; city: string; imgs: string[]; others: KindId[] };

const RUNS: Run[] = [
  { name: "Thorn Street Home", kind: "home", look: "thread", city: "Durban", imgs: ["modular-sofa", "cotton-towel-set", "oak-desk-chair", "monitor-4k"], others: ["fashion", "food", "tools"] },
  { name: "Kloof Outdoor Co.", kind: "outdoor", look: "emerald", city: "Kloof", imgs: ["outdoor-pack", "running-shoes", "apparel-look", "wireless-earbuds"], others: ["home", "beauty", "tech"] },
  { name: "Lowveld Audio", kind: "tech", look: "commerce", city: "Mbombela", imgs: ["wireless-earbuds", "monitor-4k", "oak-desk-chair", "cordless-drill-18v"], others: ["fashion", "outdoor", "food"] },
  { name: "Ilanga Market", kind: "food", look: "retro", city: "Pietermaritzburg", imgs: ["grocery-essentials", "skincare-set", "cotton-towel-set", "apparel-look"], others: ["beauty", "home", "tools"] },
];

const LOOK_CHOICES: LookId[] = ["thread", "commerce", "emerald", "retro"];

// timeline of one run, in ms
const T = { kindTap: 1100, look: 2000, lookTap: 2900, build: 3800, step: 520, done: 6600, end: 10000 };
const STAGES = ["What do you sell?", "Pick a theme", "Building your page", "Draft ready"];

export function BuilderShowcase() {
  const [run, setRun] = useState(0);
  const [t, setT] = useState(T.end - 1); // first paint: a finished store, never a blank phone
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [still, setStill] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const clock = useRef(T.end - 1);

  const products = useMemo(() => {
    const all = buildSeed().products.filter((p) => p.status === "active");
    const byImage = new Map<string, Product>();
    for (const p of all) {
      const key = p.image.split("/").pop()!.replace("-1200.webp", "");
      if (!byImage.has(key)) byImage.set(key, p);
    }
    return byImage;
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setStill(mq.matches);
    const on = () => setStill(mq.matches);
    mq.addEventListener("change", on);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 });
    if (root.current) io.observe(root.current);
    return () => { mq.removeEventListener("change", on); io.disconnect(); };
  }, []);

  useEffect(() => {
    if (paused || !visible || still) return;
    let last = performance.now();
    const id = window.setInterval(() => {
      const now = performance.now();
      clock.current += Math.min(now - last, 200);
      last = now;
      if (clock.current >= T.end) { clock.current = 0; setRun((r) => (r + 1) % RUNS.length); }
      setT(clock.current);
    }, 80);
    return () => window.clearInterval(id);
  }, [paused, visible, still]);

  const r = RUNS[run];
  const b = useMemo(() => buildStorefront({ name: r.name, kind: r.kind, look: r.look, city: r.city, delivery: "both" }, `show${run}`), [r, run]);
  const time = still ? T.end - 1 : t;
  const stage = time < T.look ? 0 : time < T.build ? 1 : time < T.done ? 2 : 3;
  const body = b.sections.filter((s) => s.type !== "announcement");
  const shown = time < T.build ? 0 : Math.min(body.length + 1, Math.floor((time - T.build) / T.step) + 1);
  const styled = time >= T.lookTap;
  const typed = r.name.slice(0, Math.ceil(Math.min(1, time / 900) * r.name.length));

  const store: Store = {
    id: "showcase", slug: "showcase", name: typed || " ", tagline: b.tagline, currency: "ZAR", status: "live", role: "owner",
    createdAt: "", email: "", city: r.city, vatRate: 15, shipping: b.shipping,
    payments: { provider: "payfast", status: "sandbox" }, domain: { subdomain: "showcase", custom: null, customStatus: "none" },
  };
  const data = { store, products: r.imgs.map((k) => products.get(k)).filter(Boolean) as Product[], collections: [] };
  const announcement = shown > 0 ? b.sections.find((s) => s.type === "announcement")?.settings.text : undefined;

  useEffect(() => {
    const el = screen.current;
    if (!el) return;
    if (stage < 2) { el.scrollTo({ top: 0 }); return; }
    if (stage === 2) {
      const last = el.querySelector(".sf-sec-wrap:last-of-type") as HTMLElement | null;
      if (last) el.scrollTo({ top: Math.max(0, last.offsetTop - 120), behavior: "smooth" });
    }
    if (stage === 3) el.scrollTo({ top: 0, behavior: "smooth" });
  }, [shown, stage]);

  const tokens = styled ? b.tokens : { accent: "#8a7f72", heading: "serif" as const, corners: "soft" as const };

  return (
    <div className="bs" ref={root} data-stage={stage}>
      <ol className="bs-steps" aria-label="The four builder steps">
        {["Name your store", "Say what you sell", "Pick a theme", "Choose delivery"].map((q, i) => (
          <li key={q} className={stage >= 2 || (stage === 0 && i <= 1) || (stage === 1 && i <= 2) ? "on" : ""}>
            <span aria-hidden>{i + 1}</span>{q}
          </li>
        ))}
      </ol>

      <div className="bs-stage" aria-hidden>
        <div className="bs-phone">
          <span className="bs-notch" />
          <div className="bs-screen" ref={screen}>
            <StoreFrame tokens={tokens} preview>
              <StoreHeader data={data} cartCount={0} preview announcement={announcement} />
              <Sections sections={body.slice(0, shown)} data={data} preview />
              {shown > body.length && <StoreFooter store={store} data={data} preview />}
              {shown === 0 && <div className="bs-blank"><span /><span /><span /></div>}
            </StoreFrame>
          </div>
        </div>

        <div className="bs-card" key={`${run}-${stage}`}>
          <div className="bs-card-k">{STAGES[stage]}</div>
          {stage === 0 && (
            <div className="bs-chips">
              {[r.kind, ...r.others].sort().map((k) => (
                <span key={k} className={`bs-chip ${k === r.kind ? "pick" : ""} ${k === r.kind && time >= T.kindTap ? "on" : ""}`}>{KINDS[k].label}</span>
              ))}
            </div>
          )}
          {stage === 1 && (
            <div className="bs-swatches">
              {LOOK_CHOICES.map((l) => (
                <span key={l} className={`bs-sw ${l === r.look && time >= T.lookTap ? "on" : ""}`} style={{ ["--a" as string]: LOOKS[l].tokens.accent }}>
                  <i />{LOOKS[l].label}
                </span>
              ))}
            </div>
          )}
          {stage === 2 && (
            <ul className="bs-ticks">
              {["Layout", "Headlines", "Colours and fonts", "Delivery rates"].map((x, i) => (
                <li key={x} className={shown > i + 1 ? "ok" : ""}><i />{x}</li>
              ))}
            </ul>
          )}
          {stage === 3 && <p className="bs-done"><i />{r.name}: {body.length + 1} sections, ready to edit</p>}
        </div>
      </div>

      {!still && (
        <button type="button" className="bs-pause" onClick={() => setPaused((p) => !p)} aria-pressed={paused}>
          {paused ? "Play animation" : "Pause animation"}
        </button>
      )}
    </div>
  );
}
