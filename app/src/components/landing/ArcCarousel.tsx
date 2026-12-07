"use client";

import { useEffect, useRef } from "react";

/**
 * The hero's arc of storefronts.
 *
 * Geometry follows the reference (MotionSites "Reelmark"): cards sit on an even
 * pitch, are pushed outward and grow taller towards the edges, like the inside
 * of a cylinder. The row drifts right-to-left, follows a drag 1:1 and coasts
 * with momentum. Our signature: a gold stitched thread runs along the top of
 * the arc and moves with the cards, so the row reads as being sewn past you.
 */

type Card = { img: string; store: string; product: string; price: string };

const CARDS: Card[] = [
  { img: "monitor-4k", store: "Northgate Trading", product: "27\" 4K monitor", price: "R4 299" },
  { img: "running-shoes", store: "Kloof Outdoor Co.", product: "Trail running shoes", price: "R1 599" },
  { img: "skincare-set", store: "Ilanga Market", product: "Rooibos skincare set", price: "R649" },
  { img: "modular-sofa", store: "Thorn Street Home", product: "Modular sofa", price: "R12 999" },
  { img: "outdoor-pack", store: "Kloof Outdoor Co.", product: "Trail pack 35L", price: "R1 299" },
  { img: "grocery-essentials", store: "Ilanga Market", product: "Pantry essentials box", price: "R499" },
  { img: "wireless-earbuds", store: "Lowveld Audio", product: "Wireless earbuds", price: "R899" },
  { img: "apparel-look", store: "Kei Linen Works", product: "Linen work apron", price: "R399" },
  { img: "cordless-drill-18v", store: "Northgate Trading", product: "Cordless drill 18V", price: "R1 899" },
  { img: "cotton-towel-set", store: "Thorn Street Home", product: "Cotton towel set", price: "R549" },
  { img: "oak-desk-chair", store: "Northgate Trading", product: "Oak desk chair", price: "R2 450" },
];

export function ArcCarousel() {
  const band = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const thread = useRef<SVGPathElement>(null);
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = band.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let u = 1, W = 0, H = 0, cx = 0, R = 706, mobile = false;
    let offset = 0, vel = 0, last = performance.now(), raf = 0;
    let dragging = false, lastX = 0, lastT = 0;

    const measure = () => {
      W = el.clientWidth;
      H = el.clientHeight;
      mobile = window.innerWidth <= 820;
      u = mobile ? window.innerWidth / 640 : Math.min(window.innerWidth / 1440, window.innerHeight / 1080);
      cx = W / 2;
      R = Math.max(W / 2 - 14 * u, 200 * u);
      // the thread: a curve just above where the card tops would be at every x
      const pts: string[] = [];
      for (let x = -20; x <= W + 20; x += 8) {
        const d = Math.min(Math.abs(x - cx) / R, 1.25);
        const h = (280 + 92 * Math.pow(d, 2.6)) * u * scaleH();
        const cy = H / 2 - 12 * d * d * u;
        pts.push(`${x.toFixed(1)},${(cy - h / 2 - 16 * u).toFixed(1)}`);
      }
      thread.current?.setAttribute("d", `M${pts.join(" L")}`);
      svg.current?.setAttribute("viewBox", `0 0 ${W} ${H}`);
      thread.current?.setAttribute("stroke-dasharray", `${(11 * u).toFixed(1)} ${(8 * u).toFixed(1)}`);
      thread.current?.setAttribute("stroke-width", `${Math.max(1.5, 2.2 * u).toFixed(2)}`);
    };
    // phones use a shorter band: scale card heights to fit it
    const scaleH = () => (mobile ? Math.min(1, H / (380 * u)) : 1);

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!dragging) {
        offset += vel * dt;
        vel *= Math.pow(0.05, dt); // ~95% of momentum gone per second
        if (!reduce) offset += 50 * u * dt;
      }
      const pitch = 196 * u, n = CARDS.length, total = n * pitch, sh = scaleH();
      for (let i = 0; i < n; i++) {
        const c = cards.current[i];
        if (!c) continue;
        let t = (((i * pitch - offset) % total) + total) % total - total / 2;
        const x = cx + t * (1 + 0.083 * Math.pow(t / R, 2));
        const d = Math.abs(x - cx) / R;
        const w = (170 + 48 * d * d) * u;
        const x0 = x - w / 2, x1 = x + w / 2;
        const ql = Math.abs(x0 - cx) / R, qr = Math.abs(x1 - cx) / R;
        const hl = (280 + 92 * Math.pow(ql, 2.6)) * u * sh, hr = (280 + 92 * Math.pow(qr, 2.6)) * u * sh;
        const Hc = Math.max(hl, hr);
        const cy = H / 2 - 12 * d * d * u;
        c.style.transform = `translate3d(${x0.toFixed(2)}px,${(cy - Hc / 2).toFixed(2)}px,0)`;
        c.style.width = `${w.toFixed(2)}px`;
        c.style.height = `${Hc.toFixed(2)}px`;
        const tl = (Hc - hl) / 2, tr = (Hc - hr) / 2, bl = (Hc + hl) / 2, br = (Hc + hr) / 2;
        const r = 15 * u, s = (tr - tl) / w;
        c.style.clipPath = `path("M0,${(tl + r).toFixed(1)} Q0,${tl.toFixed(1)} ${r.toFixed(1)},${(tl + s * r).toFixed(1)} L${(w - r).toFixed(1)},${(tr - s * r).toFixed(1)} Q${w.toFixed(1)},${tr.toFixed(1)} ${w.toFixed(1)},${(tr + r).toFixed(1)} L${w.toFixed(1)},${(br - r).toFixed(1)} Q${w.toFixed(1)},${br.toFixed(1)} ${(w - r).toFixed(1)},${(br + s * r).toFixed(1)} L${r.toFixed(1)},${(bl - s * r).toFixed(1)} Q0,${bl.toFixed(1)} 0,${(bl - r).toFixed(1)} Z")`;
      }
      if (thread.current) thread.current.style.strokeDashoffset = `${offset.toFixed(1)}`;
      raf = requestAnimationFrame(frame);
    };

    const down = (e: PointerEvent) => {
      dragging = true; lastX = e.clientX; lastT = performance.now(); vel = 0;
      el.setPointerCapture(e.pointerId);
      el.classList.add("grabbing");
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const now = performance.now();
      const dx = e.clientX - lastX;
      offset -= dx;
      const dts = Math.max(0.001, (now - lastT) / 1000);
      vel = -dx / dts * 0.6 + vel * 0.4;
      lastX = e.clientX; lastT = now;
    };
    const up = () => { dragging = false; el.classList.remove("grabbing"); if (reduce) vel = 0; };

    measure();
    raf = requestAnimationFrame(frame);
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    const vis = () => { if (document.hidden) cancelAnimationFrame(raf); else { last = performance.now(); raf = requestAnimationFrame(frame); } };
    document.addEventListener("visibilitychange", vis);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up);
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);

  return (
    <div className="arc" ref={band} role="img" aria-label="Sample storefronts drifting past: monitors, trail shoes, skincare, sofas, pantry boxes and more, each from its own shop. Drag to move them.">
      <svg ref={svg} className="arc-thread" aria-hidden preserveAspectRatio="none">
        <path ref={thread} fill="none" stroke="#a16207" strokeLinecap="round" />
      </svg>
      {CARDS.map((c, i) => (
        <div key={c.img} className="arc-card" ref={(n) => { cards.current[i] = n; }} aria-hidden>
          <img src={`/images/products/w/${c.img}-640.webp`} alt="" draggable={false} />
          <div className="arc-chip">
            <span className="s">{c.store}</span>
            <span className="p">{c.product}, {c.price}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
