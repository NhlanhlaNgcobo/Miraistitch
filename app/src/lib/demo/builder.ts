import { cleanSettings, newSection } from "./sections";
import { THEMES, tokensFor } from "./themes";
import type { Section, ShippingRate, ThemeTokens } from "./types";

/**
 * The store builder.
 *
 * A merchant answers four questions and gets a complete first storefront:
 * sections, headlines, colours and delivery rates. It is template-driven, not
 * AI: every word comes from the copy below with the store's own name, town and
 * delivery choice filled in, and every setting still passes `cleanSettings`.
 * The result is a starting point the merchant edits before launch.
 */

const img = (name: string) => `/images/products/w/${name}-1200.webp`;

export type KindId = "fashion" | "beauty" | "home" | "food" | "tech" | "tools" | "outdoor" | "other";
export type LookId = string;
export type DeliveryId = "nationwide" | "local" | "both";

export type BuildAnswers = { name: string; kind: KindId; look: LookId; city: string; delivery: DeliveryId };

type Copy = {
  label: string;
  hint: string;
  hero: string;
  story: string;
  heading: string;
  sub: string;
  button: string;
  grid: string;
  storyHeading: (where: string) => string;
  storyBody: string;
  news: string;
  tagline: string;
};

export const KINDS: Record<KindId, Copy> = {
  fashion: {
    label: "Clothing & shoes", hint: "Apparel, sneakers, accessories",
    hero: img("apparel-look"), story: img("running-shoes"),
    heading: "Clothes you'll reach for every day", sub: "Considered basics and pieces that last, with sizes that are easy to swap.",
    button: "Shop the range", grid: "New in",
    storyHeading: (w) => `Picked and packed in ${w}`,
    storyBody: "Every order is checked before it leaves us. If the size isn't right, reply to your receipt and we'll help you swap it.",
    news: "First look at new drops", tagline: "Everyday clothing, made to last",
  },
  beauty: {
    label: "Beauty & self-care", hint: "Skincare, haircare, wellness",
    hero: img("skincare-set"), story: img("cotton-towel-set"),
    heading: "Simple care for skin that's had a long day", sub: "Gentle, well-made products with clear ingredient lists.",
    button: "Shop skincare", grid: "Customer favourites",
    storyHeading: (w) => `Small batches from ${w}`,
    storyBody: "We keep our range small so we can stand behind every product. Questions about what suits your skin? Send us a message.",
    news: "Restocks and new launches", tagline: "Skincare and self-care, kept simple",
  },
  home: {
    label: "Home & furniture", hint: "Furniture, décor, linen",
    hero: img("modular-sofa"), story: img("oak-desk-chair"),
    heading: "Pieces that make a house feel like home", sub: "Furniture and finishing touches, delivered and ready to use.",
    button: "Shop the home", grid: "Popular right now",
    storyHeading: (w) => `From our floor in ${w} to yours`,
    storyBody: "Large items are wrapped properly and booked with a courier who handles furniture. We'll message you before anything arrives.",
    news: "New pieces, first", tagline: "Furniture and homeware",
  },
  food: {
    label: "Food & pantry", hint: "Groceries, baking, specialty food",
    hero: img("grocery-essentials"), story: img("grocery-essentials"),
    heading: "Pantry staples, without the queue", sub: "Everyday essentials and a few good things you won't find at the till.",
    button: "Fill your basket", grid: "This week's picks",
    storyHeading: (w) => `Packed fresh in ${w}`,
    storyBody: "We pack to order and send the same day where we can. Tell us at checkout if you'd like to collect instead.",
    news: "What's new on the shelf", tagline: "Pantry staples and good food",
  },
  tech: {
    label: "Tech & gadgets", hint: "Audio, screens, accessories",
    hero: img("monitor-4k"), story: img("wireless-earbuds"),
    heading: "Tech that just works", sub: "Screens, audio and the accessories that tie a setup together, with real local support.",
    button: "Shop tech", grid: "Bestsellers",
    storyHeading: (w) => `Tested in ${w} before it ships`,
    storyBody: "We check every unit before it goes out, and we're a message away if something doesn't work the way it should.",
    news: "Deals and new arrivals", tagline: "Tech and accessories",
  },
  tools: {
    label: "Tools & hardware", hint: "Power tools, DIY, building",
    hero: img("cordless-drill-18v"), story: img("cordless-drill-18v"),
    heading: "Tools for the job, at your door", sub: "Power tools, hand tools and site essentials for trade and weekend projects.",
    button: "Shop tools", grid: "Most ordered",
    storyHeading: (w) => `A hardware counter in ${w}, online`,
    storyBody: "Not sure which tool you need? Send us a message with the job and we'll point you to the right one.",
    news: "Stock alerts and specials", tagline: "Tools and hardware",
  },
  outdoor: {
    label: "Outdoor & sport", hint: "Hiking, camping, running",
    hero: img("outdoor-pack"), story: img("running-shoes"),
    heading: "Kit for the trail and the long road", sub: "Gear that's been carried, worn and tested where you'll use it.",
    button: "Shop gear", grid: "Trail favourites",
    storyHeading: (w) => `Tested on the trails around ${w}`,
    storyBody: "Everything we stock has been used by our team first. Ask us anything about fit, weight or weather before you buy.",
    news: "New gear and trip ideas", tagline: "Outdoor and sports gear",
  },
  other: {
    label: "Something else", hint: "Gifts, crafts, anything",
    hero: img("cotton-towel-set"), story: img("outdoor-pack"),
    heading: "Made with care, sent with care", sub: "A small range we're proud of, delivered across South Africa.",
    button: "Shop now", grid: "Popular right now",
    storyHeading: (w) => `Who we are in ${w}`,
    storyBody: "We're a small team who packs every order ourselves. If anything isn't right, reply to your receipt and a person will help.",
    news: "Hear about new things first", tagline: "A small shop with a big heart",
  },
};

/** Styles are the storefront themes; the builder offers every one. */
export const LOOKS: Record<LookId, { label: string; hint: string; tokens: ThemeTokens }> = Object.fromEntries(
  THEMES.map((t) => [t.id, { label: t.name, hint: t.blurb, tokens: tokensFor(t) }]),
);

export const DELIVERY: Record<DeliveryId, { label: string; hint: string }> = {
  nationwide: { label: "Courier, anywhere in SA", hint: "Door to door and Pudo lockers" },
  local: { label: "Local only", hint: "Collection and local drop-offs" },
  both: { label: "Both", hint: "Courier plus collection" },
};

export const KIND_ORDER = Object.keys(KINDS) as KindId[];
export const LOOK_ORDER = THEMES.map((t) => t.id);
export const DELIVERY_ORDER = Object.keys(DELIVERY) as DeliveryId[];

function sec(type: Section["type"], settings: Record<string, string>, id?: string): Section {
  const s = newSection(type);
  if (id) s.id = id;
  s.settings = cleanSettings(type, { ...s.settings, ...settings });
  return s;
}

export type Build = { sections: Section[]; tokens: ThemeTokens; tagline: string; city: string; shipping: ShippingRate[] };

/** `idPrefix` gives stable section ids, for previews rendered on the server too. */
export function buildStorefront(a: BuildAnswers, idPrefix?: string): Build {
  const id = (n: number) => (idPrefix ? `${idPrefix}_${n}` : undefined);
  const k = KINDS[a.kind];
  const look = LOOKS[a.look];
  const city = a.city.trim();
  const where = city || "South Africa";
  const announce = a.delivery === "local"
    ? `Collect or get local delivery${city ? ` in ${city}` : ""}`
    : "Free delivery on orders over R1,000, anywhere in South Africa";

  const shipping: ShippingRate[] = [];
  if (a.delivery !== "local") {
    shipping.push({ id: "tcg", name: "The Courier Guy", detail: "Door to door, 2–4 working days", cents: 9900 });
    shipping.push({ id: "pudo", name: "Pudo locker", detail: "Collect from a locker near you", cents: 6000 });
  }
  if (a.delivery !== "nationwide") {
    shipping.push({ id: "collect", name: city ? `Collect in ${city}` : "Collect from us", detail: "We'll message you when it's ready", cents: 0 });
  }

  return {
    tokens: { ...look.tokens },
    tagline: k.tagline,
    city,
    shipping,
    sections: [
      sec("announcement", { text: announce }, id(0)),
      sec("hero", { heading: k.heading, sub: k.sub, button: k.button, image: k.hero }, id(1)),
      sec("featured", { title: k.grid, collection: "", columns: "4" }, id(2)),
      sec("image_text", { heading: k.storyHeading(where === "South Africa" ? "South Africa" : where), body: k.storyBody, image: k.story, side: "left" }, id(3)),
      sec("newsletter", { heading: k.news, sub: `One email when something new lands at ${a.name || "our shop"}. Unsubscribe whenever you like.` }, id(4)),
    ],
  };
}
