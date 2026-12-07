"use client";

import { useEffect } from "react";

/**
 * Scroll and pointer motion for the landing page. Renders nothing; it only sets
 * classes and CSS variables, so the page is complete and readable without it.
 *  - [data-reveal] elements rise in once, as they enter the viewport
 *  - .lp-steps gets --p (0..1) so the stitch draws itself as you scroll
 *  - .lp-hero gets --hs (0..1) for a gentle exit parallax
 *  - .lp-own gets --mx/--my for a soft spotlight that follows the pointer
 * With reduced motion everything is shown at once and nothing moves.
 */
export function LandingMotion() {
  useEffect(() => {
    const doc = document.documentElement;
    const reveals = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      reveals.forEach((el) => el.classList.add("is-in"));
      document.querySelectorAll(".lp-steps li").forEach((el) => el.classList.add("is-hit"));
      return;
    }
    doc.classList.add("lp-motion");

    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      }
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));

    const steps = document.querySelector<HTMLElement>(".lp-steps");
    const knots = steps ? Array.from(steps.querySelectorAll<HTMLElement>("li")) : [];
    const hero = document.querySelector<HTMLElement>(".lp-hero");
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const vh = window.innerHeight;
        if (hero) hero.style.setProperty("--hs", Math.min(1, Math.max(0, window.scrollY / vh)).toFixed(3));
        if (steps) {
          const r = steps.getBoundingClientRect();
          const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.55)));
          steps.style.setProperty("--p", p.toFixed(3));
          knots.forEach((k, i) => k.classList.toggle("is-hit", p >= (i / Math.max(1, knots.length - 1)) * 0.98));
        }
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    const own = document.querySelector<HTMLElement>(".lp-own");
    const onMove = (e: PointerEvent) => {
      if (!own) return;
      const r = own.getBoundingClientRect();
      own.style.setProperty("--mx", `${e.clientX - r.left}px`);
      own.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    own?.addEventListener("pointermove", onMove);

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      own?.removeEventListener("pointermove", onMove);
      doc.classList.remove("lp-motion");
    };
  }, []);
  return null;
}
