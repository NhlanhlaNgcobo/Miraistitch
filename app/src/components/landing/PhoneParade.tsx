"use client";

import { useMemo } from "react";
import { Sections, StoreFooter, StoreFrame, StoreHeader } from "@/components/storefront/Sections";
import { buildStorefront, type KindId } from "@/lib/demo/builder";
import { buildSeed } from "@/lib/demo/seed";
import type { Product, Store } from "@/lib/demo/types";

/**
 * Background for the homepage's demo section: a row of phones drifting sideways,
 * each showing a real storefront (same renderer and builder as the product) in
 * a different theme, opened at a different part of the page. Decorative only:
 * hidden from assistive tech, not clickable, and still for reduced motion.
 */

type Screen = "top" | "shop" | "story";
type Phone = { name: string; kind: KindId; look: string; city: string; imgs: string[]; screen: Screen };

const PHONES: Phone[] = [
  { name: "Thorn Street Home", kind: "home", look: "thread", city: "Durban", imgs: ["modular-sofa", "cotton-towel-set", "oak-desk-chair", "monitor-4k"], screen: "top" },
  { name: "Lowveld Audio", kind: "tech", look: "sunset", city: "Mbombela", imgs: ["wireless-earbuds", "monitor-4k", "oak-desk-chair", "cordless-drill-18v"], screen: "shop" },
  { name: "Ilanga Market", kind: "food", look: "retro", city: "Pietermaritzburg", imgs: ["grocery-essentials", "skincare-set", "cotton-towel-set", "apparel-look"], screen: "top" },
  { name: "Kasi Kicks", kind: "fashion", look: "commerce", city: "Soweto", imgs: ["running-shoes", "apparel-look", "outdoor-pack", "wireless-earbuds"], screen: "shop" },
  { name: "Roast & Co.", kind: "food", look: "coffee", city: "Cape Town", imgs: ["grocery-essentials", "cotton-towel-set", "skincare-set", "modular-sofa"], screen: "story" },
  { name: "Glow Lab", kind: "beauty", look: "cupcake", city: "Umhlanga", imgs: ["skincare-set", "cotton-towel-set", "apparel-look", "grocery-essentials"], screen: "top" },
  { name: "Tool Yard", kind: "tools", look: "mono", city: "Germiston", imgs: ["cordless-drill-18v", "outdoor-pack", "monitor-4k", "oak-desk-chair"], screen: "shop" },
  { name: "Kloof Outdoor Co.", kind: "outdoor", look: "emerald", city: "Kloof", imgs: ["outdoor-pack", "running-shoes", "apparel-look", "wireless-earbuds"], screen: "top" },
  { name: "Maison Noir", kind: "fashion", look: "luxury", city: "Sandton", imgs: ["apparel-look", "running-shoes", "skincare-set", "outdoor-pack"], screen: "story" },
  { name: "Desk Lab", kind: "tech", look: "silk", city: "Stellenbosch", imgs: ["monitor-4k", "oak-desk-chair", "wireless-earbuds", "modular-sofa"], screen: "top" },
];

const SHOW: Record<Screen, string[]> = {
  top: ["hero", "featured"],
  shop: ["featured", "image_text"],
  story: ["image_text", "newsletter"],
};

export function PhoneParade() {
  const phones = useMemo(() => {
    const byImage = new Map<string, Product>();
    for (const p of buildSeed().products.filter((x) => x.status === "active")) {
      const key = p.image.split("/").pop()!.replace("-1200.webp", "");
      if (!byImage.has(key)) byImage.set(key, p);
    }
    return PHONES.map((ph, i) => {
      const b = buildStorefront({ name: ph.name, kind: ph.kind, look: ph.look, city: ph.city, delivery: "both" }, `pp${i}`);
      const store: Store = {
        id: `pp${i}`, slug: `pp${i}`, name: ph.name, tagline: b.tagline, currency: "ZAR", status: "live", role: "owner",
        createdAt: "", email: "", city: ph.city, vatRate: 15, shipping: b.shipping,
        payments: { provider: "payfast", status: "sandbox" }, domain: { subdomain: `pp${i}`, custom: null, customStatus: "none" },
      };
      const data = { store, products: ph.imgs.map((k) => byImage.get(k)).filter(Boolean) as Product[], collections: [] };
      const sections = b.sections.filter((s) => SHOW[ph.screen].includes(s.type));
      const announcement = ph.screen === "top" ? b.sections.find((s) => s.type === "announcement")?.settings.text : undefined;
      return { key: ph.name, tokens: b.tokens, data, sections, announcement, footer: ph.screen === "story" };
    });
  }, []);

  return (
    <div className="pp" aria-hidden>
      <div className="pp-track">
        {[0, 1].map((copy) => phones.map((p) => (
          <div className="pp-phone" key={`${copy}-${p.key}`}>
            <span className="pp-notch" />
            <div className="pp-screen">
              <StoreFrame tokens={p.tokens} preview>
                <StoreHeader data={p.data} cartCount={0} preview announcement={p.announcement} />
                <Sections sections={p.sections} data={p.data} preview />
                {p.footer && <StoreFooter store={p.data.store} data={p.data} preview />}
              </StoreFrame>
            </div>
          </div>
        )))}
      </div>
    </div>
  );
}
