/**
 * Demo-mode domain types.
 *
 * These mirror the shapes the real backend is heading towards (see
 * docs/MIRAI_STITCH_BUILD_PLAN.md): stores as tenants, per-store roles,
 * products with variants, integer money in cents, immutable order snapshots,
 * and a theme made of registered sections. Nothing here talks to a database.
 */

export type Role = "owner" | "manager" | "catalogue" | "fulfilment" | "support";

export type Permission =
  | "catalogue"
  | "orders"
  | "refunds"
  | "customers"
  | "storefront"
  | "marketing"
  | "analytics"
  | "settings"
  | "team";

export type ShippingRate = { id: string; name: string; detail: string; cents: number };

export type Store = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  currency: "ZAR";
  status: "draft" | "live";
  /** The signed-in demo merchant's role in this store. */
  role: Role;
  createdAt: string;
  email: string;
  city: string;
  vatRate: number;
  shipping: ShippingRate[];
  payments: { provider: "payfast"; status: "not_connected" | "sandbox" };
  domain: { subdomain: string; custom: string | null; customStatus: "none" | "pending" | "verified" };
};

export type Variant = {
  id: string;
  title: string; // "Black / M" or "Default"
  options: string[]; // values in option order
  sku: string;
  priceCents: number;
  compareAtCents: number | null;
  stock: number;
};

export type Product = {
  id: string;
  storeId: string;
  handle: string;
  title: string;
  description: string;
  status: "draft" | "active" | "archived";
  image: string;
  tags: string[];
  options: { name: string; values: string[] }[];
  variants: Variant[];
  collectionIds: string[];
  seoTitle: string;
  seoDescription: string;
  createdAt: string;
};

export type Collection = {
  id: string;
  storeId: string;
  handle: string;
  title: string;
  description: string;
  image: string;
};

export type Customer = {
  id: string;
  storeId: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  province: string;
  marketingConsent: boolean;
  createdAt: string;
};

export type OrderLine = {
  productId: string;
  variantId: string;
  title: string;
  variantTitle: string;
  image: string;
  sku: string;
  qty: number;
  priceCents: number;
  fulfilledQty: number;
};

export type Channel = "instagram" | "google" | "direct" | "email" | "whatsapp" | "tiktok";

export type Order = {
  id: string;
  storeId: string;
  number: number;
  /** Opaque capability for the buyer's order-status page. */
  token: string;
  customerId: string;
  name: string;
  email: string;
  address: { line1: string; suburb: string; city: string; province: string; postcode: string };
  lines: OrderLine[];
  subtotalCents: number;
  shippingCents: number;
  discountCents: number;
  discountCode: string | null;
  totalCents: number;
  /** VAT included in the total, for display. */
  vatCents: number;
  payment: "paid" | "pending" | "refunded" | "partially_refunded";
  refundedCents: number;
  fulfilment: "unfulfilled" | "partial" | "fulfilled";
  shipMethod: string;
  tracking: { carrier: string; number: string } | null;
  source: Channel;
  createdAt: string;
  timeline: { at: string; text: string }[];
  /** Placed by a visitor in this browser's demo storefront. */
  placedInDemo?: boolean;
};

export type Discount = {
  id: string;
  storeId: string;
  code: string;
  kind: "percent" | "fixed" | "free_shipping";
  value: number; // percent, or cents for fixed
  minSubtotalCents: number;
  used: number;
  limit: number | null;
  active: boolean;
};

export type TeamMember = {
  id: string;
  storeId: string;
  name: string;
  email: string;
  role: Role;
  status: "active" | "invited";
};

export type SectionType =
  | "announcement"
  | "hero"
  | "featured"
  | "collections"
  | "image_text"
  | "reviews"
  | "newsletter";

export type Section = {
  id: string;
  type: SectionType;
  hidden: boolean;
  settings: Record<string, string>;
};

export type ThemeTokens = {
  /** A preset from lib/demo/themes.ts. Missing means the original "thread" theme. */
  theme?: string;
  accent: string;
  heading: "serif" | "sans";
  corners: "soft" | "square";
};

export type ThemeVersion = { version: number; at: string; sections: Section[]; tokens: ThemeTokens; note: string };

export type Theme = {
  storeId: string;
  draft: Section[];
  draftTokens: ThemeTokens;
  /** Version the draft was branched from; drives the "someone else published" check. */
  baseVersion: number;
  dirty: boolean;
  published: ThemeVersion;
  history: ThemeVersion[];
};

export type CartLine = { variantId: string; productId: string; qty: number };

export type DemoState = {
  schema: number;
  user: { name: string; email: string };
  stores: Store[];
  products: Product[];
  collections: Collection[];
  customers: Customer[];
  orders: Order[];
  discounts: Discount[];
  team: TeamMember[];
  themes: Theme[];
  carts: Record<string, CartLine[]>;
};
