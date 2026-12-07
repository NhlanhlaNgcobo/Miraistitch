"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { BuildChecklist, buildSteps, DeliveryPicker, KindPicker, LookPicker, PhonePreview, useBuildRun } from "@/components/demo/Builder";
import { Icon } from "@/components/demo/Icon";
import { Mark } from "@/components/demo/Shell";
import { buildStorefront, KINDS, LOOKS, type BuildAnswers, type DeliveryId, type KindId, type LookId } from "@/lib/demo/builder";
import { useActions, useDemo } from "@/lib/demo/store";

const RESERVED = new Set(["www", "app", "admin", "api", "auth", "login", "dashboard", "shop", "help", "support", "status", "mail", "blog", "docs", "ops"]);

const toSlug = (v: string) => v.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);

const QUESTIONS = 4;

export default function NewStore() {
  const { state } = useDemo();
  const { createStore } = useActions();
  const router = useRouter();

  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [touched, setTouched] = useState(false);
  const [kind, setKind] = useState<KindId | null>(null);
  const [look, setLook] = useState<LookId | null>(null);
  const [delivery, setDelivery] = useState<DeliveryId>("nationwide");
  const [city, setCity] = useState("");
  const [storeId, setStoreId] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const advance = useRef<number>();

  const finalSlug = touched ? slug : toSlug(name);
  const slugError = !finalSlug
    ? ""
    : !/^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/.test(finalSlug)
      ? "Use 3 to 40 lowercase letters, numbers or hyphens, starting and ending with a letter or number."
      : RESERVED.has(finalSlug)
        ? "That address is reserved by Mirai-Stitch. Try another."
        : state.stores.some((s) => s.slug === finalSlug)
          ? "Another store already uses that address."
          : "";
  const nameOk = name.trim().length >= 2 && !!finalSlug && !slugError;

  const answers: BuildAnswers = { name, kind: kind ?? "home", look: look ?? "thread", city, delivery };
  const build = useMemo(() => buildStorefront(answers), [name, kind, look, city, delivery]); // eslint-disable-line react-hooks/exhaustive-deps
  const steps = buildSteps(answers);
  const done = useBuildRun(steps.length, step === 4, () => setStep(5));

  useEffect(() => { if (step > 0) heading.current?.focus(); }, [step]);
  useEffect(() => () => window.clearTimeout(advance.current), []);

  const canNext = step === 0 ? nameOk : step === 1 ? !!kind : step === 2 ? !!look : true;

  function next() {
    if (!canNext) return;
    if (step === 3) {
      const id = createStore(name.trim(), finalSlug, buildStorefront({ ...answers, kind: kind!, look: look! }));
      setStoreId(id);
    }
    setStep((s) => s + 1);
  }
  function pickThenGo(fn: () => void) {
    fn();
    window.clearTimeout(advance.current);
    advance.current = window.setTimeout(() => setStep((s) => s + 1), 380);
  }
  function startBlank() {
    if (!nameOk) return;
    const id = createStore(name.trim(), finalSlug);
    router.push(`/app/stores/${id}`);
  }

  const asking = step < 4;
  const base = storeId ? `/app/stores/${storeId}` : "";

  return (
    <div className="ws bw" style={{ display: "block" }}>
      <header className="bw-top">
        {step === 0 || !asking
          ? <Link href="/app/stores" className="bw-back" aria-label="Back to your stores"><Icon name="arrowLeft" size={18} /></Link>
          : <button type="button" className="bw-back" onClick={() => setStep(step - 1)} aria-label="Previous question"><Icon name="arrowLeft" size={18} /></button>}
        <Mark size={24} />
        {asking ? (
          <div className="bw-progress" role="progressbar" aria-label="Store builder progress" aria-valuemin={1} aria-valuemax={QUESTIONS} aria-valuenow={step + 1}>
            {Array.from({ length: QUESTIONS }, (_, i) => <span key={i} className={i <= step ? "on" : ""} />)}
          </div>
        ) : <div className="bw-progress done" aria-hidden><span className="on" /></div>}
        <span className="bw-count small stone">{asking ? `${step + 1} of ${QUESTIONS}` : step === 4 ? "Building" : "Ready"}</span>
      </header>

      <div className={`bw-body ${step >= 1 ? "with-side" : ""}`}>
        <form className="bw-main" noValidate onSubmit={(e) => { e.preventDefault(); next(); }}>
          <div className="bw-step" key={step}>
            {step === 0 && (
              <>
                <p className="bw-kicker"><Icon name="spark" size={15} /> Store builder</p>
                <h1>What&apos;s your store called?</h1>
                <p className="stone bw-lede">Answer four quick questions and we&apos;ll lay out your whole storefront. You can change everything afterwards.</p>
                <div className="field">
                  <label htmlFor="name">Store name</label>
                  <input id="name" className="bw-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Umlazi Hardware" autoFocus maxLength={60} autoComplete="organization" />
                </div>
                <div className="field">
                  <label htmlFor="slug">Store address</label>
                  <div className="prefix">
                    <input id="slug" value={finalSlug} onChange={(e) => { setTouched(true); setSlug(toSlug(e.target.value)); }}
                      aria-invalid={!!slugError} aria-describedby="slug-help" style={{ borderRadius: "10px 0 0 10px" }} autoCapitalize="none" />
                    <span style={{ borderRadius: "0 10px 10px 0", borderLeft: 0, borderRight: "1px solid var(--line-2)" }}>.miraistitch.co.za</span>
                  </div>
                  {slugError ? <p className="err" id="slug-help">{slugError}</p> : <p className="hint" id="slug-help">Your store starts as a draft only you can see.</p>}
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <h1 ref={heading} tabIndex={-1}>What do you sell?</h1>
                <p className="stone bw-lede">We&apos;ll pick a layout, photos and headlines to match. Pick the closest one.</p>
                <KindPicker value={kind} onChange={(k) => pickThenGo(() => setKind(k))} />
              </>
            )}

            {step === 2 && (
              <>
                <h1 ref={heading} tabIndex={-1}>Pick a theme</h1>
                <p className="stone bw-lede">Fifteen themes. Each one sets the layout, fonts, buttons and motion as well as the colours. Tap one to try it on the preview.</p>
                <LookPicker value={look} onChange={setLook} />
                <div className="bw-inline-phone compact"><PhonePreview answers={answers} build={build} /></div>
              </>
            )}

            {step === 3 && (
              <>
                <h1 ref={heading} tabIndex={-1}>How do buyers get their order?</h1>
                <p className="stone bw-lede">We&apos;ll add delivery rates you can edit later in Settings.</p>
                <DeliveryPicker value={delivery} onChange={setDelivery} />
                <div className="field" style={{ marginTop: 20 }}>
                  <label htmlFor="city">Where are you based? <span className="muted" style={{ fontWeight: 400 }}>Optional</span></label>
                  <input id="city" className="bw-input" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Durban" maxLength={40} autoComplete="address-level2" />
                  <p className="hint">Used in your headlines and for collection.</p>
                </div>
              </>
            )}

            {step === 4 && (
              <>
                <h1 ref={heading} tabIndex={-1}>Building {name.trim()}…</h1>
                <BuildChecklist steps={steps} done={done} />
                <div className="bw-inline-phone"><PhonePreview answers={answers} build={build} shown={done} label={`${name} storefront being built`} /></div>
              </>
            )}

            {step === 5 && storeId && (
              <>
                <p className="bw-kicker ok"><Icon name="check" size={15} /> Draft ready</p>
                <h1 ref={heading} tabIndex={-1}>{name.trim()} has a storefront</h1>
                <p className="stone bw-lede">
                  A {LOOKS[answers.look].label} storefront for {KINDS[answers.kind].label.toLowerCase()}, with {build.sections.length} sections
                  and {build.shipping.length} delivery {build.shipping.length === 1 ? "option" : "options"}. Every word is a starting point: check it before you launch.
                </p>
                <div className="bw-inline-phone"><PhonePreview answers={answers} build={build} label={`${name} storefront`} /></div>
                <div className="bw-next">
                  <Link className="b gold bw-cta" href={`${base}/storefront`}><Icon name="brush" size={17} /> Edit the storefront</Link>
                  <Link className="b ghost bw-cta" href={`${base}/products/new`}><Icon name="plus" size={17} /> Add your first product</Link>
                  <Link className="b quiet" href={base}>Go to store home</Link>
                </div>
              </>
            )}
          </div>

          {asking && (
            <div className="bw-bar">
              {step === 0 ? (
                <button type="button" className="b quiet" onClick={startBlank} disabled={!nameOk}>Start blank</button>
              ) : <span />}
              {(step === 0 || step === 3 || (step === 1 && kind) || (step === 2 && look)) && (
                <button type="submit" className="b gold bw-go" disabled={!canNext}>
                  {step === 3 ? <><Icon name="spark" size={16} /> Build my store</> : "Continue"}
                </button>
              )}
            </div>
          )}
        </form>

        {step >= 1 && (
          <aside className="bw-side" aria-label="Live preview">
            <PhonePreview answers={answers} build={build} shown={step === 4 ? done : undefined} />
            <p className="small stone">{step < 4 ? "Live preview. Updates as you answer." : step === 4 ? "Laying out your page…" : "Drafted. Only you can see it."}</p>
          </aside>
        )}
      </div>
    </div>
  );
}
