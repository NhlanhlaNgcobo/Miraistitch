"use client";

import { useEffect, useRef, useState } from "react";
import { KindPicker, LookPicker, ThemeSwatch } from "@/components/demo/Builder";
import { Icon } from "@/components/demo/Icon";
import { Dialog, Gate, useCurrentStore } from "@/components/demo/Shell";
import { Sections, StoreFooter, StoreFrame, StoreHeader } from "@/components/storefront/Sections";
import "@/components/storefront/storefront.css";
import { shortDate, time, when } from "@/lib/demo/format";
import { buildStorefront, type DeliveryId, type KindId, type LookId } from "@/lib/demo/builder";
import { accentChoices, FONTS, layoutSummary, themeById, THEMES, tokensFor, type ThemePreset } from "@/lib/demo/themes";
import { ACCENTS, IMAGE_CHOICES, newSection, SECTION_ORDER, SECTIONS } from "@/lib/demo/sections";
import { useActions, useDemo } from "@/lib/demo/store";
import type { Section, SectionType, ThemeTokens } from "@/lib/demo/types";

export default function StorefrontPage() {
  return <Gate perm="storefront"><Editor /></Gate>;
}

function Editor() {
  const store = useCurrentStore()!;
  const { state, notify } = useDemo();
  const { updateDraft, publish, discardDraft, rollback } = useActions();
  const theme = state.themes.find((t) => t.storeId === store.id)!;
  // most buyers shop on a phone, so that is the view the editor opens on
  const [device, setDevice] = useState<"desktop" | "mobile">("mobile");
  // on a phone the editor shows one thing at a time: the controls or the page
  const [view, setView] = useState<"edit" | "preview">("edit");
  const [rebuild, setRebuild] = useState(false);
  const [gallery, setGallery] = useState(false);
  const [fresh, setFresh] = useState(0);
  const canvas = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [history, setHistory] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [note, setNote] = useState("");
  const [drag, setDrag] = useState<string | null>(null);

  const sections = theme.draft;
  const tokens = theme.draftTokens;
  const data = {
    store,
    products: state.products.filter((p) => p.storeId === store.id),
    collections: state.collections.filter((c) => c.storeId === store.id),
  };
  const sel = sections.find((s) => s.id === selected) ?? null;
  const current = themeById(tokens.theme);

  const write = (next: Section[], t?: ThemeTokens) => updateDraft(store.id, next, t);
  const patch = (id: string, settings: Record<string, string>) => write(sections.map((s) => (s.id === id ? { ...s, settings: { ...s.settings, ...settings } } : s)));
  const move = (id: string, dir: -1 | 1) => {
    const i = sections.findIndex((s) => s.id === id);
    const j = i + dir;
    if (j < 0 || j >= sections.length) return;
    const next = [...sections];
    [next[i], next[j]] = [next[j], next[i]];
    write(next);
  };
  const dropOn = (targetId: string) => {
    if (!drag || drag === targetId) return;
    const next = sections.filter((s) => s.id !== drag);
    next.splice(next.findIndex((s) => s.id === targetId), 0, sections.find((s) => s.id === drag)!);
    write(next);
    setDrag(null);
  };
  const add = (type: SectionType) => {
    const s = newSection(type);
    write(type === "announcement" ? [s, ...sections] : [...sections, s]);
    setSelected(s.id);
    setAdding(false);
  };

  const announcement = sections.find((s) => s.type === "announcement" && !s.hidden)?.settings.text;

  // bring the section being edited into view in the preview
  useEffect(() => {
    if (!selected || !canvas.current) return;
    const el = canvas.current.querySelector(`[data-sid="${selected}"]`) as HTMLElement | null;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const box = canvas.current.getBoundingClientRect();
    const top = el.getBoundingClientRect().top - box.top + canvas.current.scrollTop - 24;
    canvas.current.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  }, [selected]);

  const pickFromPreview = (id: string) => { setSelected(id); setView("edit"); };

  return (
    <div className="editor" data-view={view}>
      <div className="ed-top">
        <div className="ed-title">
          <h1>Storefront</h1>
          <span className="small stone">
            {theme.dirty ? <><span className="dot warn" /> Unpublished changes, based on version {theme.baseVersion}</> : <><span className="dot ok" /> Version {theme.published.version} is live, published {when(theme.published.at)}</>}
          </span>
        </div>
        <div className="seg ed-device" role="group" aria-label="Preview size">
          <button aria-pressed={device === "mobile"} onClick={() => setDevice("mobile")}><Icon name="mobile" size={16} /> Phone</button>
          <button aria-pressed={device === "desktop"} onClick={() => setDevice("desktop")}><Icon name="desktop" size={16} /> Desktop</button>
        </div>
        <div className="ed-actions">
          <button className="b quiet sm" onClick={() => setHistory(true)} aria-label="Version history"><Icon name="history" size={16} /> <span className="ed-hide-sm">History</span></button>
          {theme.dirty && <button className="b ghost sm" onClick={() => { discardDraft(store.id); setSelected(null); }}>Discard</button>}
          <button className="b gold sm" disabled={!theme.dirty} onClick={() => setConfirm(true)}>Publish</button>
        </div>
      </div>

      <div className="ed-body">
        <aside className="ed-panel" aria-label={sel ? `${SECTIONS[sel.type].name} settings` : "Sections"}>
          {sel ? (
            <SettingsForm section={sel} collections={data.collections} onBack={() => setSelected(null)} onChange={(v) => patch(sel.id, v)}
              onRemove={() => { write(sections.filter((s) => s.id !== sel.id)); setSelected(null); }} />
          ) : (
            <>
              <button className="ed-auto" onClick={() => setRebuild(true)}>
                <span className="ed-auto-i" aria-hidden><Icon name="spark" size={18} /></span>
                <span><strong>Build it for me</strong><span className="small stone">Pick what you sell and a style. We&apos;ll lay out the page.</span></span>
                <Icon name="chevron" size={16} />
              </button>
              <div className="ed-h">Theme</div>
              <button className="ed-theme" onClick={() => setGallery(true)}>
                <ThemeSwatch id={current.id} />
                <span className="ed-theme-t"><strong>{current.name}</strong><span className="small stone">{current.blurb}</span><span className="tg-chips">{layoutSummary(current).map((c) => <span key={c}>{c}</span>)}</span></span>
                <span className="b ghost sm" aria-hidden>Browse</span>
                <span className="sr-only">Browse {THEMES.length} themes</span>
              </button>

              <div className="ed-h">Sections <span className="muted">in page order</span></div>
              <ul className="ed-list">
                <li className="fixed"><Icon name="menu" size={16} /> Header <span className="muted small">always shown</span></li>
                {sections.map((s, i) => (
                  <li key={s.id} draggable onDragStart={() => setDrag(s.id)} onDragOver={(e) => e.preventDefault()} onDrop={() => dropOn(s.id)} onDragEnd={() => setDrag(null)}
                    className={(s.hidden ? "is-hidden " : "") + (drag === s.id ? "is-drag" : "")}>
                    <span className="grip" aria-hidden><Icon name="grip" size={16} /></span>
                    <button className="ed-name" onClick={() => setSelected(s.id)}>
                      {SECTIONS[s.type].name}
                      <span className="small muted">{summary(s)}</span>
                    </button>
                    <span className="ed-tools">
                      <button className="iconbtn" onClick={() => move(s.id, -1)} disabled={i === 0} aria-label={`Move ${SECTIONS[s.type].name} up`}><Icon name="up" size={15} /></button>
                      <button className="iconbtn" onClick={() => move(s.id, 1)} disabled={i === sections.length - 1} aria-label={`Move ${SECTIONS[s.type].name} down`}><Icon name="down" size={15} /></button>
                      <button className="iconbtn" onClick={() => write(sections.map((x) => (x.id === s.id ? { ...x, hidden: !x.hidden } : x)))} aria-label={s.hidden ? "Show section" : "Hide section"} aria-pressed={s.hidden}>
                        <Icon name={s.hidden ? "eyeOff" : "eye"} size={15} />
                      </button>
                    </span>
                  </li>
                ))}
                <li className="fixed"><Icon name="menu" size={16} /> Footer <span className="muted small">always shown</span></li>
              </ul>

              {adding ? (
                <div className="ed-add">
                  <div className="ed-h">Add a section <button className="b quiet sm" onClick={() => setAdding(false)} style={{ marginLeft: "auto" }}>Cancel</button></div>
                  {SECTION_ORDER.filter((t) => !(SECTIONS[t].single && sections.some((s) => s.type === t))).map((t) => (
                    <button key={t} className="ed-add-opt" onClick={() => add(t)}>
                      <strong>{SECTIONS[t].name}</strong><span className="small stone">{SECTIONS[t].description}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <button className="b ghost sm" onClick={() => setAdding(true)} style={{ margin: "10px 0 0" }}><Icon name="plus" size={15} /> Add section</button>
              )}

              <div className="ed-h" style={{ marginTop: 26 }}>Fine-tune {current.name}</div>
              <div className="field">
                <label>Accent colour</label>
                <div className="swatches" role="radiogroup" aria-label="Accent colour">
                  {accentChoices(current, ACCENTS).map((a) => (
                    <button key={a.value} role="radio" aria-checked={tokens.accent === a.value} aria-label={a.label} title={a.label}
                      style={{ background: a.value }} onClick={() => write(sections, { ...tokens, accent: a.value })} />
                  ))}
                </div>
              </div>
              <div className="field">
                <label>Headings</label>
                <div className="seg full" role="radiogroup" aria-label="Heading style">
                  <button role="radio" aria-checked={tokens.heading === "serif"} onClick={() => write(sections, { ...tokens, heading: "serif" })} style={{ fontFamily: FONTS[current.fonts.display].stack, fontSize: 15.5, fontWeight: current.fonts.weight }}>{FONTS[current.fonts.display].label}</button>
                  <button role="radio" aria-checked={tokens.heading === "sans"} onClick={() => write(sections, { ...tokens, heading: "sans" })} style={{ fontFamily: FONTS[current.fonts.body].stack, fontWeight: 600 }}>{FONTS[current.fonts.body].label}</button>
                </div>
              </div>
              <div className="field">
                <label>Corners</label>
                <div className="seg full" role="radiogroup" aria-label="Corner style">
                  <button role="radio" aria-checked={tokens.corners === "soft"} onClick={() => write(sections, { ...tokens, corners: "soft" })}>Soft</button>
                  <button role="radio" aria-checked={tokens.corners === "square"} onClick={() => write(sections, { ...tokens, corners: "square" })}>Square</button>
                </div>
              </div>
              <p className="small muted">Sections are fixed building blocks with checked settings. Custom code isn&apos;t supported, which keeps every store fast and safe for buyers.</p>
            </>
          )}
        </aside>

        <div className="ed-canvas" ref={canvas}>
          <div className={`ed-frame ${device}`} key={fresh} data-fresh={fresh > 0 || undefined}>
            <StoreFrame tokens={tokens} preview>
              <StoreHeader data={data} cartCount={0} preview announcement={announcement} />
              <Sections sections={sections} data={data} preview selected={selected} onSelect={pickFromPreview} />
              <StoreFooter store={store} data={data} preview />
            </StoreFrame>
          </div>
        </div>
      </div>

      <nav className="ed-mtabs" aria-label="Editor view">
        <div className="seg full" role="group">
          <button aria-pressed={view === "edit"} onClick={() => setView("edit")}><Icon name="brush" size={16} /> Edit</button>
          <button aria-pressed={view === "preview"} onClick={() => setView("preview")}><Icon name="eye" size={16} /> Preview</button>
        </div>
      </nav>

      {gallery && (
        <ThemeGallery current={current.id} data={data} sections={sections} onClose={() => setGallery(false)}
          onPick={(t) => {
            write(sections, tokensFor(t));
            setGallery(false);
            setView("preview");
            setFresh((n) => n + 1);
            notify(`${t.name} applied to your draft. Publish when you're happy.`);
          }} />
      )}

      {rebuild && (
        <RebuildDialog storeShipping={store.shipping.map((r) => r.id)} onClose={() => setRebuild(false)}
          onBuild={(kind, look, delivery) => {
            const b = buildStorefront({ name: store.name, kind, look, city: store.city, delivery });
            write(b.sections, b.tokens);
            setSelected(null);
            setRebuild(false);
            setView("preview");
            setFresh((n) => n + 1);
            canvas.current?.scrollTo({ top: 0 });
            notify("New layout drafted. Publish when you're happy, or discard it.");
          }} />
      )}

      {confirm && (
        <Dialog title="Publish storefront" onClose={() => setConfirm(false)}
          footer={<><button className="b ghost" onClick={() => setConfirm(false)}>Cancel</button><button className="b gold" onClick={() => { publish(store.id, note.trim()); setConfirm(false); setNote(""); }}>Publish</button></>}>
          <p className="stone" style={{ marginBottom: 14 }}>
            Buyers see the new version straight away{store.status === "draft" ? " once the store is launched" : ""}. Version {theme.published.version} stays in history so you can restore it.
          </p>
          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor="note">What changed? <span className="muted" style={{ fontWeight: 400 }}>Optional</span></label>
            <input id="note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="New hero for the summer range" maxLength={80} />
          </div>
        </Dialog>
      )}

      {history && (
        <Dialog title="Version history" onClose={() => setHistory(false)}>
          <ul className="rows" style={{ margin: "-8px -18px" }}>
            {theme.history.map((h) => (
              <li key={h.version}>
                <span style={{ flex: 1 }}>
                  <span className="strong">Version {h.version}</span>{h.version === theme.published.version && <span className="pill ok" style={{ marginLeft: 8 }}>Live</span>}
                  <span className="small stone" style={{ display: "block" }}>{h.note}. {shortDate(h.at)}, {time(h.at)}</span>
                </span>
                {h.version !== theme.published.version && (
                  <button className="b ghost sm" onClick={() => { rollback(store.id, h.version); setHistory(false); setSelected(null); }}><Icon name="undo" size={14} /> Restore</button>
                )}
              </li>
            ))}
          </ul>
        </Dialog>
      )}
    </div>
  );
}

function ThemeGallery({ current, data, sections, onClose, onPick }: {
  current: string; data: React.ComponentProps<typeof Sections>["data"]; sections: Section[]; onClose: () => void; onPick: (t: ThemePreset) => void;
}) {
  const [tone, setTone] = useState<"all" | "light" | "dark">("all");
  // the merchant's own page, so each card shows their store, not a stock demo
  const body = sections.filter((s) => !s.hidden && s.type !== "announcement");
  const announcement = sections.find((s) => s.type === "announcement" && !s.hidden)?.settings.text;
  const list = THEMES.filter((t) => tone === "all" || t.tone === tone);
  return (
    <Dialog title="Themes" onClose={onClose} wide
      footer={<p className="small stone" style={{ marginRight: "auto" }}>
        Adapted from MIT-licensed open-source projects: <a className="linkish" href="https://github.com/saadeghi/daisyui" target="_blank" rel="noreferrer">daisyUI</a>, <a className="linkish" href="https://github.com/vercel/commerce" target="_blank" rel="noreferrer">Vercel Commerce</a> and the <a className="linkish" href="https://github.com/medusajs/nextjs-starter-medusa" target="_blank" rel="noreferrer">Medusa starter</a>. Fonts under the SIL Open Font License.
      </p>}>
      <div className="tg-bar">
        <p className="stone">Your own page in each theme, as buyers see it on a phone. Each theme has its own layout, type, buttons and motion. Point at a card to scroll through it. Picking one changes your draft only.</p>
        <div className="seg" role="radiogroup" aria-label="Show themes">
          {(["all", "light", "dark"] as const).map((k) => (
            <button key={k} role="radio" aria-checked={tone === k} onClick={() => setTone(k)}>{k === "all" ? "All" : k === "light" ? "Light" : "Dark"}</button>
          ))}
        </div>
      </div>
      <ul className="tg-grid">
        {list.map((t, i) => (
          <li key={t.id} style={{ ["--i" as string]: i }}>
            <GalleryCard t={t} on={t.id === current} onPick={() => onPick(t)}>
              <StoreFrame tokens={tokensFor(t)} preview>
                <StoreHeader data={data} cartCount={0} preview announcement={announcement} />
                <Sections sections={body} data={data} preview />
                <StoreFooter store={data.store} data={data} preview />
              </StoreFrame>
            </GalleryCard>
          </li>
        ))}
      </ul>
    </Dialog>
  );
}

function RebuildDialog({ storeShipping, onClose, onBuild }: {
  storeShipping: string[]; onClose: () => void; onBuild: (k: KindId, l: LookId, d: DeliveryId) => void;
}) {
  const [kind, setKind] = useState<KindId | null>(null);
  const [look, setLook] = useState<LookId | null>(null);
  const courier = storeShipping.some((id) => id !== "collect");
  const collect = storeShipping.includes("collect");
  const delivery: DeliveryId = courier && collect ? "both" : collect ? "local" : "nationwide";
  return (
    <Dialog title="Build it for me" onClose={onClose}
      footer={<><button className="b ghost" onClick={onClose}>Cancel</button><button className="b gold" disabled={!kind || !look} onClick={() => onBuild(kind!, look!, delivery)}><Icon name="spark" size={15} /> Build layout</button></>}>
      <div className="ed-rebuild">
        <p className="stone" style={{ marginBottom: 14 }}>This replaces the sections in your draft. Your live storefront doesn&apos;t change until you publish, and you can discard the draft.</p>
        <div className="ed-h">What do you sell?</div>
        <KindPicker value={kind} onChange={setKind} />
        <div className="ed-h" style={{ marginTop: 20 }}>Theme</div>
        <LookPicker value={look} onChange={setLook} />
      </div>
    </Dialog>
  );
}

function summary(s: Section) {
  const t = s.settings.heading || s.settings.title || s.settings.text || "";
  return t.length > 34 ? t.slice(0, 33) + "…" : t;
}

function SettingsForm({ section, collections, onBack, onChange, onRemove }: {
  section: Section; collections: { id: string; title: string }[]; onBack: () => void; onChange: (v: Record<string, string>) => void; onRemove: () => void;
}) {
  const def = SECTIONS[section.type];
  return (
    <div>
      <button className="crumb" onClick={onBack} style={{ background: "none", border: 0, padding: 0, cursor: "pointer" }}><Icon name="arrowLeft" size={16} /> All sections</button>
      <div className="ed-h" style={{ marginTop: 4 }}>{def.name}</div>
      <p className="small stone" style={{ marginBottom: 14 }}>{def.description}</p>
      {def.fields.map((f) => {
        const id = `f-${section.id}-${f.key}`;
        const v = section.settings[f.key] ?? "";
        return (
          <div className="field" key={f.key}>
            {f.kind === "text" && (<><label htmlFor={id}>{f.label} <span className="count">{v.length}/{f.max}</span></label><input id={id} value={v} maxLength={f.max} onChange={(e) => onChange({ [f.key]: e.target.value })} /></>)}
            {f.kind === "textarea" && (<><label htmlFor={id}>{f.label} <span className="count">{v.length}/{f.max}</span></label><textarea id={id} rows={4} value={v} maxLength={f.max} onChange={(e) => onChange({ [f.key]: e.target.value })} /></>)}
            {f.kind === "select" && (<><label htmlFor={id}>{f.label}</label><select id={id} value={v} onChange={(e) => onChange({ [f.key]: e.target.value })}>{f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></>)}
            {f.kind === "collection" && (<><label htmlFor={id}>{f.label}</label><select id={id} value={v} onChange={(e) => onChange({ [f.key]: e.target.value })}><option value="">All products</option>{collections.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></>)}
            {f.kind === "image" && (<><label>{f.label}</label>
              <div className="media-pick" role="radiogroup" aria-label={f.label}>
                {IMAGE_CHOICES.map((im) => (
                  <button key={im.value} role="radio" aria-checked={v === im.value} aria-label={im.label} className={v === im.value ? "on" : ""} onClick={() => onChange({ [f.key]: im.value })}>
                    <img src={im.value.replace("-1200", "-640")} alt="" />
                  </button>
                ))}
              </div></>)}
            {section.type === "reviews" && f.key.startsWith("a") && <p className="hint">Use real quotes, with the customer&apos;s permission.</p>}
          </div>
        );
      })}
      <hr className="rule" />
      <button className="b danger sm" onClick={onRemove}><Icon name="trash" size={15} /> Remove section</button>
    </div>
  );
}

/** One theme in the gallery: a phone-sized page that scrolls through itself while pointed at or focused. */
function GalleryCard({ t, on, onPick, children }: { t: ThemePreset; on: boolean; onPick: () => void; children: React.ReactNode }) {
  const shot = useRef<HTMLSpanElement>(null);
  const raf = useRef(0);
  const glide = (down: boolean) => {
    const el = shot.current;
    if (!el) return;
    cancelAnimationFrame(raf.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { el.scrollTop = 0; return; }
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(48, now - last); last = now;
      const max = el.scrollHeight - el.clientHeight;
      const next = down ? Math.min(max, el.scrollTop + dt * 0.16) : Math.max(0, el.scrollTop - dt * 1.4);
      el.scrollTop = next;
      if (down ? next < max : next > 0) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  return (
    <div className={"tg-card" + (on ? " on" : "")} onMouseEnter={() => glide(true)} onMouseLeave={() => glide(false)}
      onFocus={() => glide(true)} onBlur={() => glide(false)}>
      <span className="tg-shot" ref={shot} aria-hidden>
        <span className="tg-scale">{children}</span>
      </span>
      <span className="tg-meta">
        {/* one real control per card; its hit area stretches over the whole card */}
        <button className="tg-pick" onClick={onPick}>
          {t.name}<span className="sr-only">{on ? ", current theme" : ""}. Use this theme</span>
        </button>
        {on && <span className="pill ok tg-cur">Current</span>}
        <span className="small stone">{t.blurb}</span>
        <span className="tg-chips">{layoutSummary(t).map((c) => <span key={c}>{c}</span>)}</span>
        <span className="tg-src">{t.source ? `Based on ${t.source.name}` : "Mirai-Stitch original"} · {FONTS[t.fonts.display].label}</span>
      </span>
    </div>
  );
}
