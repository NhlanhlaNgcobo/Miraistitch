"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/demo/Icon";
import { Sections, StoreFooter, StoreFrame, StoreHeader } from "@/components/storefront/Sections";
import "@/components/storefront/storefront.css";
import {
  DELIVERY, DELIVERY_ORDER, KIND_ORDER, KINDS, LOOK_ORDER, LOOKS,
  type Build, type BuildAnswers, type DeliveryId, type KindId, type LookId,
} from "@/lib/demo/builder";
import { FONTS, themeById, layoutSummary } from "@/lib/demo/themes";
import type { Store } from "@/lib/demo/types";

/* Pieces shared by the new-store builder and the editor's "Rebuild" dialog. */

export function KindPicker({ value, onChange }: { value: KindId | null; onChange: (k: KindId) => void }) {
  return (
    <div className="bp-kinds" role="radiogroup" aria-label="What you sell">
      {KIND_ORDER.map((k, i) => (
        <button key={k} type="button" role="radio" aria-checked={value === k} className="bp-kind" style={{ ["--i" as string]: i }}
          onClick={() => onChange(k)}>
          <span className="bp-kind-im"><img src={KINDS[k].hero.replace("-1200", "-640")} alt="" /></span>
          <span className="bp-kind-t">{KINDS[k].label}</span>
          <span className="bp-kind-h">{KINDS[k].hint}</span>
          <span className="bp-tick" aria-hidden><Icon name="check" size={14} /></span>
        </button>
      ))}
    </div>
  );
}

export function LookPicker({ value, onChange }: { value: LookId | null; onChange: (l: LookId) => void }) {
  return (
    <div className="bp-looks" role="radiogroup" aria-label="Theme">
      {LOOK_ORDER.map((l, i) => {
        const t = themeById(l);
        const p = t.palette;
        return (
          <button key={l} type="button" role="radio" aria-checked={value === l} className="bp-look" style={{ ["--i" as string]: i, ["--a" as string]: p.accent }}
            onClick={() => onChange(l)}>
            <ThemeSwatch id={l} />
            <span className="bp-look-t">{t.name}</span>
            <span className="bp-kind-h">{layoutSummary(t)[0]} · {layoutSummary(t)[3]}</span>
            <span className="bp-tick" aria-hidden><Icon name="check" size={14} /></span>
          </button>
        );
      })}
    </div>
  );
}

/** A small specimen of a theme: its page colour, display type, text, accent and button shape. */
export function ThemeSwatch({ id }: { id: string }) {
  const t = themeById(id);
  const p = t.palette;
  return (
    <span className="bp-look-sample" aria-hidden style={{ background: p.bg, color: p.ink, ["--a" as string]: p.accent, ["--on" as string]: p.onAccent, borderColor: p.hair }}>
      <span className="aa" style={{ fontFamily: FONTS[t.fonts.display].stack, fontWeight: t.fonts.weight, letterSpacing: t.fonts.tracking, color: p.ink }}>Aa</span>
      <span className="bar" style={{ background: p.hair2, borderRadius: Math.min(t.radius.box, 4) }} />
      <span className="btn" style={{ borderRadius: Math.min(t.radius.button, 999) }} />
      <span className="dot" style={{ background: p.foot }} />
    </span>
  );
}

export function DeliveryPicker({ value, onChange }: { value: DeliveryId; onChange: (d: DeliveryId) => void }) {
  return (
    <div className="bp-chips" role="radiogroup" aria-label="How you deliver">
      {DELIVERY_ORDER.map((d) => (
        <button key={d} type="button" role="radio" aria-checked={value === d} className="bp-chip" onClick={() => onChange(d)}>
          <strong>{DELIVERY[d].label}</strong>
          <span>{DELIVERY[d].hint}</span>
        </button>
      ))}
    </div>
  );
}

function previewStore(a: BuildAnswers, b: Build): Store {
  return {
    id: "preview", slug: "preview", name: a.name.trim() || "Your store", tagline: b.tagline, currency: "ZAR", status: "draft",
    role: "owner", createdAt: "", email: "", city: b.city, vatRate: 15, shipping: b.shipping,
    payments: { provider: "payfast", status: "not_connected" }, domain: { subdomain: "preview", custom: null, customStatus: "none" },
  };
}

/** A phone showing the storefront the answers produce. `shown` reveals sections one at a time. */
export function PhonePreview({ answers, build, shown, label = "Preview of your storefront" }: {
  answers: BuildAnswers; build: Build; shown?: number; label?: string;
}) {
  const screen = useRef<HTMLDivElement>(null);
  const store = previewStore(answers, build);
  const data = { store, products: [], collections: [] };
  const body = build.sections.filter((s) => s.type !== "announcement");
  const count = shown ?? body.length + 1;
  const announcement = build.sections.find((s) => s.type === "announcement")?.settings.text;

  // the preview is a picture of the store, not something to tab through
  useEffect(() => { screen.current?.setAttribute("inert", ""); }, []);

  useEffect(() => {
    // follow the section that was just added, like watching the page being laid out
    if (shown === undefined || !screen.current) return;
    const el = screen.current;
    const last = el.querySelector(".sf-sec-wrap:last-of-type") as HTMLElement | null;
    if (last) el.scrollTo({ top: Math.max(0, last.offsetTop - 80), behavior: "smooth" });
    if (shown > body.length) el.scrollTo({ top: 0, behavior: "smooth" });
  }, [shown, body.length]);

  return (
    <div className="bp-phone" role="img" aria-label={label}>
      <span className="bp-notch" aria-hidden />
      <div className="bp-screen" ref={screen}>
        <StoreFrame tokens={build.tokens} preview>
          <StoreHeader data={data} cartCount={0} preview announcement={announcement} />
          <Sections sections={body.slice(0, count)} data={data} preview />
          {count > body.length && <StoreFooter store={store} data={data} preview />}
        </StoreFrame>
      </div>
    </div>
  );
}

export function buildSteps(a: BuildAnswers) {
  return [
    `Setting up ${a.name.trim() || "your store"}`,
    `Choosing a layout for ${KINDS[a.kind].label.toLowerCase()}`,
    "Writing your headlines",
    `Applying the ${LOOKS[a.look].label} theme`,
    "Adding your delivery options",
  ];
}

/** Ticks through the build steps, then calls onDone. Instant when reduced motion is on. */
export function useBuildRun(total: number, running: boolean, onDone: () => void) {
  const [done, setDone] = useState(0);
  const cb = useRef(onDone);
  cb.current = onDone;
  useEffect(() => {
    if (!running) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setDone(total); cb.current(); return; }
    setDone(0);
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setDone(i);
      if (i >= total) { window.clearInterval(id); window.setTimeout(() => cb.current(), 450); }
    }, 520);
    return () => window.clearInterval(id);
  }, [running, total]);
  return done;
}

export function BuildChecklist({ steps, done }: { steps: string[]; done: number }) {
  return (
    <ol className="bp-run" aria-live="polite">
      {steps.map((t, i) => (
        <li key={t} className={i < done ? "ok" : i === done ? "now" : ""}>
          <span className="bp-run-i" aria-hidden>{i < done ? <Icon name="check" size={13} /> : null}</span>
          {t}
          {i < done && <span className="sr-only"> done</span>}
        </li>
      ))}
    </ol>
  );
}
