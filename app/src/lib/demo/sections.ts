import type { Section, SectionType, ThemeTokens } from "./types";

/**
 * The fixed section registry.
 *
 * A storefront is an ordered list of these, nothing else: no merchant HTML,
 * no scripts, no AI-written code. Every setting has a declared kind and a
 * length or value limit, and `cleanSettings` is the only way settings enter
 * the theme, from the editor or anywhere else.
 */

export type Field =
  | { key: string; label: string; kind: "text"; max: number; hint?: string }
  | { key: string; label: string; kind: "textarea"; max: number; hint?: string }
  | { key: string; label: string; kind: "select"; options: { value: string; label: string }[] }
  | { key: string; label: string; kind: "collection" }
  | { key: string; label: string; kind: "image" };

export type SectionDef = {
  type: SectionType;
  name: string;
  description: string;
  fields: Field[];
  defaults: Record<string, string>;
  /** Only one per page (e.g. the announcement bar). */
  single?: boolean;
};

const IMAGES = [
  { value: "/images/products/w/modular-sofa-1200.webp", label: "Living room" },
  { value: "/images/products/w/oak-desk-chair-1200.webp", label: "Desk chair" },
  { value: "/images/products/w/outdoor-pack-1200.webp", label: "Outdoor pack" },
  { value: "/images/products/w/apparel-look-1200.webp", label: "Apparel" },
  { value: "/images/products/w/skincare-set-1200.webp", label: "Skincare" },
  { value: "/images/products/w/grocery-essentials-1200.webp", label: "Pantry" },
  { value: "/images/products/w/monitor-4k-1200.webp", label: "Monitor" },
  { value: "/images/products/w/running-shoes-1200.webp", label: "Running shoes" },
  { value: "/images/products/w/cordless-drill-18v-1200.webp", label: "Power tools" },
  { value: "/images/products/w/cotton-towel-set-1200.webp", label: "Linen" },
  { value: "/images/products/w/wireless-earbuds-1200.webp", label: "Audio" },
];
export const IMAGE_CHOICES = IMAGES;

export const SECTIONS: Record<SectionType, SectionDef> = {
  announcement: {
    type: "announcement",
    name: "Announcement bar",
    description: "One line above the header for delivery or promotions.",
    single: true,
    fields: [{ key: "text", label: "Message", kind: "text", max: 90 }],
    defaults: { text: "Free delivery on orders over R1,000" },
  },
  hero: {
    type: "hero",
    name: "Hero",
    description: "Headline, image and one button. Its layout comes from your theme.",
    fields: [
      { key: "heading", label: "Heading", kind: "text", max: 70 },
      { key: "sub", label: "Text", kind: "textarea", max: 180 },
      { key: "button", label: "Button label", kind: "text", max: 24 },
      { key: "image", label: "Image", kind: "image" },
    ],
    defaults: {
      heading: "Made for the way you live",
      sub: "Shop the range, delivered anywhere in South Africa.",
      button: "Shop now",
      image: IMAGES[0].value,
    },
  },
  featured: {
    type: "featured",
    name: "Product grid",
    description: "Products from one collection, or everything.",
    fields: [
      { key: "title", label: "Heading", kind: "text", max: 60 },
      { key: "collection", label: "Collection", kind: "collection" },
      {
        key: "columns", label: "Columns on desktop", kind: "select",
        options: [{ value: "3", label: "3" }, { value: "4", label: "4" }],
      },
    ],
    defaults: { title: "Popular right now", collection: "", columns: "4" },
  },
  collections: {
    type: "collections",
    name: "Collection list",
    description: "Tiles linking to each of your collections.",
    fields: [{ key: "title", label: "Heading", kind: "text", max: 60 }],
    defaults: { title: "Shop by room" },
  },
  image_text: {
    type: "image_text",
    name: "Image with text",
    description: "A story block: who you are, how you work.",
    fields: [
      { key: "heading", label: "Heading", kind: "text", max: 70 },
      { key: "body", label: "Text", kind: "textarea", max: 420 },
      { key: "image", label: "Image", kind: "image" },
      {
        key: "side", label: "Image position", kind: "select",
        options: [{ value: "left", label: "Left" }, { value: "right", label: "Right" }],
      },
    ],
    defaults: {
      heading: "Packed in Durban, delivered in days",
      body: "Every order is checked and packed by our own team, then handed to a courier the same afternoon. If something isn't right, reply to your receipt and a person will sort it out.",
      image: IMAGES[1].value,
      side: "left",
    },
  },
  reviews: {
    type: "reviews",
    name: "Customer quotes",
    description: "Up to three quotes. Use real ones from your customers.",
    fields: [
      { key: "title", label: "Heading", kind: "text", max: 60 },
      { key: "q1", label: "Quote 1", kind: "textarea", max: 200 },
      { key: "a1", label: "Name 1", kind: "text", max: 40 },
      { key: "q2", label: "Quote 2", kind: "textarea", max: 200 },
      { key: "a2", label: "Name 2", kind: "text", max: 40 },
    ],
    defaults: {
      title: "From our customers",
      q1: "Ordered on Monday, it was at my door in Pietermaritzburg on Wednesday.",
      a1: "Example quote",
      q2: "Exactly as described, and the packaging was properly thought through.",
      a2: "Example quote",
    },
  },
  newsletter: {
    type: "newsletter",
    name: "Email sign-up",
    description: "Collects email addresses with consent.",
    fields: [
      { key: "heading", label: "Heading", kind: "text", max: 60 },
      { key: "sub", label: "Text", kind: "text", max: 140 },
    ],
    defaults: { heading: "New stock, first", sub: "One email when something new lands. Unsubscribe whenever you like." },
  },
};

export const SECTION_ORDER: SectionType[] = [
  "announcement", "hero", "featured", "collections", "image_text", "reviews", "newsletter",
];

/** Keep only declared keys, clamp text, and reject values outside a select's options. */
export function cleanSettings(type: SectionType, input: Record<string, unknown>): Record<string, string> {
  const def = SECTIONS[type];
  const out: Record<string, string> = {};
  for (const f of def.fields) {
    const raw = input[f.key];
    const v = typeof raw === "string" ? raw : def.defaults[f.key] ?? "";
    if (f.kind === "text" || f.kind === "textarea") out[f.key] = v.slice(0, f.max);
    else if (f.kind === "select") out[f.key] = f.options.some((o) => o.value === v) ? v : def.defaults[f.key];
    else if (f.kind === "image") out[f.key] = IMAGES.some((o) => o.value === v) ? v : def.defaults[f.key];
    else out[f.key] = v.slice(0, 64);
  }
  return out;
}

let n = 0;
export const sectionId = () => `sec_${Date.now().toString(36)}${(n++).toString(36)}`;

export function newSection(type: SectionType): Section {
  return { id: sectionId(), type, hidden: false, settings: { ...SECTIONS[type].defaults } };
}

export const ACCENTS = [
  { value: "#a16207", label: "Thread gold" },
  { value: "#2f6b4f", label: "Fynbos green" },
  { value: "#1f4e79", label: "Harbour blue" },
  { value: "#9f3a2a", label: "Red clay" },
  { value: "#1a1714", label: "Ink" },
];

export const DEFAULT_TOKENS: ThemeTokens = { theme: "thread", accent: "#a16207", heading: "serif", corners: "soft" };
