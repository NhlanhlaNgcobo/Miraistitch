import type { ThemeTokens } from "./types";

/**
 * Storefront themes.
 *
 * A theme is data, not code: colours, a font pairing, corner radii and two
 * layout switches (centred header, small capitals). Merchants pick one, then
 * adjust accent, heading style and corners on top. Nothing here can inject
 * markup or script; it all becomes CSS custom properties on the store root.
 *
 * Sources (all MIT, adapted; notices in docs/THEME_CREDITS.md):
 *  - daisyUI theme palettes, github.com/saadeghi/daisyui
 *  - Vercel Commerce, github.com/vercel/commerce
 *  - Medusa Next.js starter, github.com/medusajs/nextjs-starter-medusa
 * Fonts are SIL OFL, self-hosted from github.com/fontsource/font-files.
 * Derived colours (secondary text, borders, tints) are mixed from each theme's
 * base pair and checked for at least 4.5:1 contrast when generated.
 */

export type FontId = "cormorant" | "hanken" | "geist" | "inter" | "dmsans" | "nunito" | "fraunces" | "playfair" | "dmserif" | "grotesk" | "plexmono";

export const FONTS: Record<FontId, { label: string; stack: string }> = {
  cormorant: { label: "Cormorant", stack: "var(--f-serif)" },
  hanken: { label: "Hanken Grotesk", stack: "var(--f-sans)" },
  geist: { label: "Geist", stack: '"MS Geist", var(--f-sans)' },
  inter: { label: "Inter", stack: '"MS Inter", var(--f-sans)' },
  dmsans: { label: "DM Sans", stack: '"MS DM Sans", var(--f-sans)' },
  nunito: { label: "Nunito", stack: '"MS Nunito", var(--f-sans)' },
  fraunces: { label: "Fraunces", stack: '"MS Fraunces", var(--f-serif)' },
  playfair: { label: "Playfair Display", stack: '"MS Playfair", var(--f-serif)' },
  dmserif: { label: "DM Serif Display", stack: '"MS DM Serif", var(--f-serif)' },
  grotesk: { label: "Space Grotesk", stack: '"MS Space Grotesk", var(--f-sans)' },
  plexmono: { label: "IBM Plex Mono", stack: '"MS Plex Mono", ui-monospace, monospace' },
};

export type ThemeLayout = {
  header: "classic" | "center" | "stacked" | "minimal" | "floating";
  announce: "bar" | "ticker";
  hero: "split" | "full" | "editorial" | "card" | "type" | "collage";
  grid: "grid" | "carousel" | "bento";
  card: "classic" | "overlay" | "boxed" | "minimal" | "polaroid";
  tiles: "tiles" | "circles" | "banners";
  story: "side" | "overlap" | "bleed" | "centered";
  quotes: "large" | "cards" | "marquee";
  news: "inline" | "panel" | "split";
  footer: "dark" | "columns" | "wordmark";
  cta: "pill" | "square" | "outline" | "arrow" | "brutal" | "glow";
  motion: "calm" | "rise" | "zoom" | "slide" | "bounce";
  /** A sticky "shop" bar at the bottom of phone screens. */
  mobileBar: boolean;
};

/** Plain-language names for the gallery. */
export const LAYOUT_LABELS = {
  header: { classic: "Classic header", center: "Centred header", stacked: "Masthead", minimal: "Minimal menu", floating: "Floating bar" },
  hero: { split: "Side-by-side hero", full: "Full-photo hero", editorial: "Editorial hero", card: "Card hero", type: "Big-type hero", collage: "Collage hero" },
  grid: { grid: "Product grid", carousel: "Swipe carousel", bento: "Bento grid" },
  cta: { pill: "Pill buttons", square: "Square buttons", outline: "Outline buttons", arrow: "Arrow links", brutal: "Bold-shadow buttons", glow: "Glowing buttons" },
  motion: { calm: "Calm fades", rise: "Rise on scroll", zoom: "Slow zoom", slide: "Slide in", bounce: "Bouncy" },
} as const;

export function layoutSummary(t: ThemePreset) {
  const l = t.layout;
  return [LAYOUT_LABELS.hero[l.hero], LAYOUT_LABELS.grid[l.grid], LAYOUT_LABELS.cta[l.cta], LAYOUT_LABELS.motion[l.motion]];
}

export type ThemePreset = {
  id: string;
  name: string;
  blurb: string;
  source: { name: string; url: string; license: "MIT" } | null;
  tone: "light" | "dark";
  palette: {
    bg: string; surface: string; ink: string; soft: string; hair: string; hair2: string; tint: string;
    accent: string; onAccent: string; foot: string; footInk: string; footSoft: string;
  };
  fonts: { display: FontId; body: FontId; weight: number; tracking: string };
  radius: { box: number; field: number; button: number };
  caps: boolean;
  /** How the page is put together: each part of the store has its own variant. */
  layout: ThemeLayout;
  /** Extra accent colours that belong to the theme. */
  alts: string[];
};

export const THEMES: ThemePreset[] = [
  {"id": "thread", "name": "Thread", "blurb": "Porcelain, gold and a classic serif. Mirai-Stitch's own.", "source": null, "tone": "light", "palette": {"bg": "#fbfaf7", "surface": "#ffffff", "ink": "#161412", "soft": "#5d564e", "hair": "#e8e2d8", "hair2": "#d9d1c5", "tint": "#f3efe8", "accent": "#a16207", "onAccent": "#ffffff", "foot": "#161412", "footInk": "#e9e4dc", "footSoft": "#a9a196"}, "fonts": {"display": "cormorant", "body": "hanken", "weight": 600, "tracking": "-.02em"}, "radius": {"box": 14, "field": 10, "button": 999}, "caps": false, "alts": ["#2f6b4f", "#1f4e79", "#9f3a2a"], "layout": {"header": "classic", "announce": "bar", "hero": "split", "grid": "grid", "card": "classic", "tiles": "tiles", "story": "side", "quotes": "large", "news": "inline", "footer": "dark", "cta": "pill", "motion": "rise", "mobileBar": false}},
  {"id": "commerce", "name": "Commerce", "blurb": "Clean white, Geist type and a confident blue button.", "source": {"name": "Vercel Commerce", "url": "https://github.com/vercel/commerce", "license": "MIT"}, "tone": "light", "palette": {"bg": "#fafafa", "surface": "#ffffff", "ink": "#0a0a0a", "soft": "#525252", "hair": "#dbdbdb", "hair2": "#c5c5c5", "tint": "#eeeeee", "accent": "#2563eb", "onAccent": "#ffffff", "foot": "#f5f5f5", "footInk": "#0a0a0a", "footSoft": "#505050"}, "fonts": {"display": "geist", "body": "geist", "weight": 600, "tracking": "-.035em"}, "radius": {"box": 8, "field": 8, "button": 999}, "caps": false, "alts": ["#0a0a0a", "#0d9488"], "layout": {"header": "minimal", "announce": "bar", "hero": "card", "grid": "bento", "card": "overlay", "tiles": "circles", "story": "centered", "quotes": "cards", "news": "split", "footer": "columns", "cta": "pill", "motion": "zoom", "mobileBar": true}},
  {"id": "studio", "name": "Studio", "blurb": "Centred name, small capitals, lots of white space.", "source": {"name": "Medusa Next.js starter", "url": "https://github.com/medusajs/nextjs-starter-medusa", "license": "MIT"}, "tone": "light", "palette": {"bg": "#ffffff", "surface": "#ffffff", "ink": "#18181b", "soft": "#5d5d5f", "hair": "#e1e1e1", "hair2": "#cccccd", "tint": "#f4f4f5", "accent": "#18181b", "onAccent": "#ffffff", "foot": "#fafafa", "footInk": "#18181b", "footSoft": "#5c5c5e"}, "fonts": {"display": "inter", "body": "inter", "weight": 400, "tracking": "-.025em"}, "radius": {"box": 0, "field": 6, "button": 6}, "caps": true, "alts": ["#3f3f46", "#a16207"], "layout": {"header": "center", "announce": "bar", "hero": "type", "grid": "grid", "card": "minimal", "tiles": "banners", "story": "centered", "quotes": "large", "news": "split", "footer": "columns", "cta": "square", "motion": "calm", "mobileBar": false}},
  {"id": "retro", "name": "Retro", "blurb": "Sun-faded cream, brown ink and a soft coral.", "source": {"name": "daisyUI Retro", "url": "https://github.com/saadeghi/daisyui", "license": "MIT"}, "tone": "light", "palette": {"bg": "#ece3ca", "surface": "#f6f1e4", "ink": "#793205", "soft": "#8c5026", "hair": "#ddccb0", "hair2": "#d3bc9f", "tint": "#e6dac0", "accent": "#ff9fa0", "onAccent": "#801518", "foot": "#56524c", "footInk": "#d4d0ce", "footSoft": "#aeaaa7"}, "fonts": {"display": "dmserif", "body": "dmsans", "weight": 400, "tracking": "-.01em"}, "radius": {"box": 8, "field": 4, "button": 4}, "caps": false, "alts": ["#d08700", "#2f6b4f"], "layout": {"header": "stacked", "announce": "ticker", "hero": "card", "grid": "grid", "card": "polaroid", "tiles": "circles", "story": "overlap", "quotes": "marquee", "news": "panel", "footer": "wordmark", "cta": "brutal", "motion": "bounce", "mobileBar": false}},
  {"id": "mono", "name": "Monochrome", "blurb": "Black on white with typewriter headings.", "source": {"name": "daisyUI Lofi", "url": "https://github.com/saadeghi/daisyui", "license": "MIT"}, "tone": "light", "palette": {"bg": "#ffffff", "surface": "#ffffff", "ink": "#000000", "soft": "#4c4c4c", "hair": "#dedede", "hair2": "#c7c7c7", "tint": "#f2f2f2", "accent": "#0d0d0d", "onAccent": "#ffffff", "foot": "#000000", "footInk": "#ffffff", "footSoft": "#b2b2b2"}, "fonts": {"display": "plexmono", "body": "inter", "weight": 600, "tracking": "-.02em"}, "radius": {"box": 8, "field": 4, "button": 999}, "caps": true, "alts": [], "layout": {"header": "minimal", "announce": "ticker", "hero": "editorial", "grid": "grid", "card": "minimal", "tiles": "banners", "story": "bleed", "quotes": "large", "news": "inline", "footer": "wordmark", "cta": "outline", "motion": "slide", "mobileBar": false}},
  {"id": "cupcake", "name": "Cupcake", "blurb": "Pastel mint, rounded everything, friendly type.", "source": {"name": "daisyUI Cupcake", "url": "https://github.com/saadeghi/daisyui", "license": "MIT"}, "tone": "light", "palette": {"bg": "#faf7f5", "surface": "#ffffff", "ink": "#291334", "soft": "#68576e", "hair": "#dfd9dc", "hair2": "#ccc5cb", "tint": "#f0eceb", "accent": "#44ebd3", "onAccent": "#005d58", "foot": "#262629", "footInk": "#e4e4e7", "footSoft": "#ababae"}, "fonts": {"display": "nunito", "body": "nunito", "weight": 700, "tracking": "-.015em"}, "radius": {"box": 16, "field": 16, "button": 999}, "caps": false, "alts": ["#f9cbe5", "#ffd6a7"], "layout": {"header": "center", "announce": "bar", "hero": "collage", "grid": "carousel", "card": "boxed", "tiles": "circles", "story": "overlap", "quotes": "cards", "news": "panel", "footer": "columns", "cta": "pill", "motion": "bounce", "mobileBar": true}},
  {"id": "emerald", "name": "Emerald", "blurb": "Bright white with fresh green and a soft serif.", "source": {"name": "daisyUI Emerald", "url": "https://github.com/saadeghi/daisyui", "license": "MIT"}, "tone": "light", "palette": {"bg": "#ffffff", "surface": "#ffffff", "ink": "#333c4d", "soft": "#616875", "hair": "#e4e6e8", "hair2": "#d2d4d8", "tint": "#f5f5f6", "accent": "#66cc8a", "onAccent": "#223d30", "foot": "#333c4d", "footInk": "#f9fafb", "footSoft": "#bec1c7"}, "fonts": {"display": "fraunces", "body": "dmsans", "weight": 600, "tracking": "-.02em"}, "radius": {"box": 16, "field": 8, "button": 999}, "caps": false, "alts": ["#377cfb", "#f68067"], "layout": {"header": "classic", "announce": "bar", "hero": "full", "grid": "carousel", "card": "classic", "tiles": "circles", "story": "side", "quotes": "cards", "news": "panel", "footer": "columns", "cta": "glow", "motion": "rise", "mobileBar": true}},
  {"id": "autumn", "name": "Autumn", "blurb": "Grey stone, deep wine red and an editorial serif.", "source": {"name": "daisyUI Autumn", "url": "https://github.com/saadeghi/daisyui", "license": "MIT"}, "tone": "light", "palette": {"bg": "#f1f1f1", "surface": "#fafafa", "ink": "#141414", "soft": "#565656", "hair": "#d4d4d4", "hair2": "#c0c0c0", "tint": "#e6e6e6", "accent": "#8c0327", "onAccent": "#edd0d0", "foot": "#826a5c", "footInk": "#f5f1ee", "footSoft": "#d2c8c2"}, "fonts": {"display": "playfair", "body": "dmsans", "weight": 600, "tracking": "-.015em"}, "radius": {"box": 16, "field": 8, "button": 999}, "caps": false, "alts": ["#d85251", "#d59b6b"], "layout": {"header": "stacked", "announce": "bar", "hero": "editorial", "grid": "grid", "card": "minimal", "tiles": "banners", "story": "centered", "quotes": "large", "news": "split", "footer": "wordmark", "cta": "arrow", "motion": "slide", "mobileBar": false}},
  {"id": "coffee", "name": "Coffee", "blurb": "Dark roast with caramel type. A night-time shop.", "source": {"name": "daisyUI Coffee", "url": "https://github.com/saadeghi/daisyui", "license": "MIT"}, "tone": "dark", "palette": {"bg": "#261b25", "surface": "#302329", "ink": "#c59f61", "soft": "#aa8857", "hair": "#3b2c2d", "hair2": "#493832", "tint": "#2e2228", "accent": "#db924c", "onAccent": "#110802", "foot": "#120c12", "footInk": "#c9c7c9", "footSoft": "#928f92"}, "fonts": {"display": "fraunces", "body": "dmsans", "weight": 600, "tracking": "-.02em"}, "radius": {"box": 16, "field": 8, "button": 999}, "caps": false, "alts": ["#11576d"], "layout": {"header": "center", "announce": "ticker", "hero": "full", "grid": "bento", "card": "overlay", "tiles": "tiles", "story": "bleed", "quotes": "marquee", "news": "inline", "footer": "wordmark", "cta": "glow", "motion": "zoom", "mobileBar": false}},
  {"id": "nord", "name": "Nord", "blurb": "Cool Arctic greys and a calm steel blue.", "source": {"name": "daisyUI Nord", "url": "https://github.com/saadeghi/daisyui", "license": "MIT"}, "tone": "light", "palette": {"bg": "#eceff4", "surface": "#f8f9fb", "ink": "#2e3440", "soft": "#595e68", "hair": "#d3d7dd", "hair2": "#c2c6cc", "tint": "#e2e6eb", "accent": "#5e81ac", "onAccent": "#03060b", "foot": "#4c566a", "footInk": "#eceff4", "footSoft": "#bcc1cb"}, "fonts": {"display": "inter", "body": "inter", "weight": 600, "tracking": "-.03em"}, "radius": {"box": 8, "field": 4, "button": 4}, "caps": false, "alts": ["#81a1c1", "#88c0d0"], "layout": {"header": "classic", "announce": "bar", "hero": "card", "grid": "grid", "card": "boxed", "tiles": "banners", "story": "overlap", "quotes": "cards", "news": "split", "footer": "columns", "cta": "square", "motion": "calm", "mobileBar": true}},
  {"id": "luxury", "name": "Luxury", "blurb": "Black and old gold, set in capitals.", "source": {"name": "daisyUI Luxury", "url": "https://github.com/saadeghi/daisyui", "license": "MIT"}, "tone": "dark", "palette": {"bg": "#09090b", "surface": "#16120f", "ink": "#dca54d", "soft": "#9d7639", "hair": "#241d14", "hair2": "#372b1a", "tint": "#14110e", "accent": "#ffffff", "onAccent": "#161616", "foot": "#171618", "footInk": "#ffe7a4", "footSoft": "#b9a87a"}, "fonts": {"display": "playfair", "body": "dmsans", "weight": 600, "tracking": "-.01em"}, "radius": {"box": 16, "field": 8, "button": 999}, "caps": true, "alts": ["#dca54d"], "layout": {"header": "stacked", "announce": "bar", "hero": "full", "grid": "carousel", "card": "minimal", "tiles": "banners", "story": "bleed", "quotes": "large", "news": "split", "footer": "wordmark", "cta": "outline", "motion": "zoom", "mobileBar": false}},
  {"id": "caramel", "name": "Caramel", "blurb": "Warm cream, toffee ink and black buttons.", "source": {"name": "daisyUI Caramellatte", "url": "https://github.com/saadeghi/daisyui", "license": "MIT"}, "tone": "light", "palette": {"bg": "#fff7ed", "surface": "#fffbf5", "ink": "#7c2808", "soft": "#99563c", "hair": "#eedccf", "hair2": "#e2c9bb", "tint": "#f8ede2", "accent": "#000000", "onAccent": "#ffffff", "foot": "#c93400", "footInk": "#fff7ed", "footSoft": "#efbca6"}, "fonts": {"display": "fraunces", "body": "nunito", "weight": 600, "tracking": "-.02em"}, "radius": {"box": 16, "field": 8, "button": 999}, "caps": false, "alts": ["#8c3f27", "#c93400"], "layout": {"header": "classic", "announce": "ticker", "hero": "collage", "grid": "grid", "card": "polaroid", "tiles": "circles", "story": "overlap", "quotes": "cards", "news": "panel", "footer": "dark", "cta": "pill", "motion": "bounce", "mobileBar": false}},
  {"id": "corporate", "name": "Corporate", "blurb": "Trusted blue, tight corners, plain type.", "source": {"name": "daisyUI Corporate", "url": "https://github.com/saadeghi/daisyui", "license": "MIT"}, "tone": "light", "palette": {"bg": "#ffffff", "surface": "#ffffff", "ink": "#181a2a", "soft": "#5d5f6a", "hair": "#e1e1e3", "hair2": "#cccdd0", "tint": "#f3f4f4", "accent": "#0071b5", "onAccent": "#ffffff", "foot": "#000000", "footInk": "#ffffff", "footSoft": "#b2b2b2"}, "fonts": {"display": "inter", "body": "inter", "weight": 600, "tracking": "-.03em"}, "radius": {"box": 4, "field": 4, "button": 4}, "caps": false, "alts": ["#009689", "#61738d"], "layout": {"header": "classic", "announce": "bar", "hero": "split", "grid": "grid", "card": "boxed", "tiles": "tiles", "story": "side", "quotes": "cards", "news": "split", "footer": "columns", "cta": "square", "motion": "calm", "mobileBar": true}},
  {"id": "silk", "name": "Silk", "blurb": "Soft linen with a jolt of electric lime.", "source": {"name": "daisyUI Silk", "url": "https://github.com/saadeghi/daisyui", "license": "MIT"}, "tone": "light", "palette": {"bg": "#f7f5f3", "surface": "#ffffff", "ink": "#4b4743", "soft": "#726e6b", "hair": "#e1dedc", "hair2": "#d1cfcc", "tint": "#eeecea", "accent": "#1c1c29", "onAccent": "#e1ff00", "foot": "#161616", "footInk": "#c2bdb9", "footSoft": "#8e8b88"}, "fonts": {"display": "grotesk", "body": "dmsans", "weight": 600, "tracking": "-.035em"}, "radius": {"box": 16, "field": 8, "button": 999}, "caps": false, "alts": [], "layout": {"header": "floating", "announce": "ticker", "hero": "type", "grid": "bento", "card": "overlay", "tiles": "circles", "story": "centered", "quotes": "marquee", "news": "panel", "footer": "wordmark", "cta": "arrow", "motion": "rise", "mobileBar": true}},
  {"id": "sunset", "name": "Sunset", "blurb": "Deep night blue with a warm orange glow.", "source": {"name": "daisyUI Sunset", "url": "https://github.com/saadeghi/daisyui", "license": "MIT"}, "tone": "dark", "palette": {"bg": "#121c22", "surface": "#1a252c", "ink": "#9fb9d0", "soft": "#758a9c", "hair": "#243039", "hair2": "#313f48", "tint": "#19242b", "accent": "#ff865b", "onAccent": "#160603", "foot": "#0e171e", "footInk": "#94a0a9", "footSoft": "#6c777f"}, "fonts": {"display": "grotesk", "body": "inter", "weight": 600, "tracking": "-.035em"}, "radius": {"box": 16, "field": 8, "button": 999}, "caps": false, "alts": ["#fd6f9c", "#b387fa"], "layout": {"header": "floating", "announce": "bar", "hero": "full", "grid": "carousel", "card": "overlay", "tiles": "circles", "story": "bleed", "quotes": "marquee", "news": "panel", "footer": "wordmark", "cta": "glow", "motion": "zoom", "mobileBar": true}}
];

export type ThemeId = (typeof THEMES)[number]["id"];
export const DEFAULT_THEME = "thread";
export const themeById = (id: string | undefined) => THEMES.find((t) => t.id === id) ?? THEMES[0];

/** Black or white, whichever reads better on a colour the merchant picked. */
export function readableOn(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  const L = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  return (1.05 / (L + 0.05)) >= ((L + 0.05) / 0.05) ? "#ffffff" : "#111111";
}

/** Accent swatches offered for a theme: its own, its alternates, then the house set. */
export function accentChoices(t: ThemePreset, house: { value: string; label: string }[]) {
  const seen = new Set<string>();
  const out: { value: string; label: string }[] = [];
  const add = (value: string, label: string) => { const k = value.toLowerCase(); if (!seen.has(k)) { seen.add(k); out.push({ value, label }); } };
  add(t.palette.accent, `${t.name} accent`);
  t.alts.forEach((a, i) => add(a, `${t.name} alternate ${i + 1}`));
  house.forEach((h) => add(h.value, h.label));
  return out.slice(0, 8);
}

/** Tokens for starting fresh on a theme. */
export function tokensFor(t: ThemePreset): ThemeTokens {
  return { theme: t.id, accent: t.palette.accent, heading: "serif", corners: t.radius.box === 0 && t.radius.button === 0 ? "square" : "soft" };
}

/** CSS custom properties and data attributes for the store root. */
export function themeAttrs(tokens: ThemeTokens) {
  const t = themeById(tokens.theme);
  const p = t.palette;
  const own = tokens.accent.toLowerCase() === p.accent.toLowerCase();
  const style: Record<string, string> = {
    "--bg": p.bg, "--surface": p.surface, "--ink": p.ink, "--soft": p.soft, "--hair": p.hair, "--hair-2": p.hair2, "--tint": p.tint,
    "--accent": tokens.accent, "--on-accent": own ? p.onAccent : readableOn(tokens.accent),
    "--foot": p.foot, "--foot-ink": p.footInk, "--foot-soft": p.footSoft,
    "--fh-serif": FONTS[t.fonts.display].stack, "--fh-sans": FONTS[t.fonts.body].stack, "--f-body": FONTS[t.fonts.body].stack,
    "--h-weight": String(t.fonts.weight), "--h-track": t.fonts.tracking,
  };
  if (tokens.corners !== "square") {
    style["--r"] = `${t.radius.box}px`;
    style["--r-sm"] = `${Math.min(t.radius.field, t.radius.box)}px`;
    style["--r-btn"] = `${t.radius.button}px`;
  }
  const l = t.layout;
  return {
    style,
    "data-theme": t.id,
    "data-tone": t.tone,
    "data-header": l.header,
    "data-card": l.card,
    "data-grid": l.grid,
    "data-tiles": l.tiles,
    "data-story": l.story,
    "data-quotes": l.quotes,
    "data-news": l.news,
    "data-footer": l.footer,
    "data-cta": l.cta,
    "data-motion": l.motion,
    "data-caps": t.caps ? "" : undefined,
  };
}
