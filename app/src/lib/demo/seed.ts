import { themeById, tokensFor } from "./themes";
import { DEMO_NOW } from "./format";
import { DEFAULT_TOKENS, SECTIONS } from "./sections";
import type {
  Channel, Collection, Customer, DemoState, Discount, Order, Product, Section, Store, TeamMember, Theme, Variant,
} from "./types";

/**
 * Demo seed. Deterministic (seeded PRNG + fixed DEMO_NOW) so the server render
 * and the browser render agree, and the demo looks the same for everyone.
 *
 * Three stores show three situations: a live store with trade, a store still
 * being set up (empty states), and a store where the demo user is staff with a
 * restricted role (permission states).
 */

export const SCHEMA = 5;

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const img = (name: string) => `/images/products/w/${name}-1200.webp`;
const iso = (msAgo: number) => new Date(DEMO_NOW - msAgo).toISOString();
const DAY = 86_400_000;

const SHIPPING = [
  { id: "tcg", name: "The Courier Guy", detail: "Door to door, 2–4 working days", cents: 9900 },
  { id: "pudo", name: "Pudo locker", detail: "Collect from a locker near you, 3–5 days", cents: 6000 },
  { id: "collect", name: "Collect in store", detail: "Ready the next working day", cents: 0 },
];

const stores: Store[] = [
  {
    id: "st_northgate", slug: "northgate", name: "Northgate Trading", tagline: "Work, home and the tools in between",
    currency: "ZAR", status: "live", role: "owner", createdAt: iso(212 * DAY), email: "orders@northgate.example",
    city: "Durban", vatRate: 15, shipping: SHIPPING, payments: { provider: "payfast", status: "sandbox" },
    domain: { subdomain: "northgate", custom: "shop.northgate.example", customStatus: "pending" },
  },
  {
    id: "st_kloof", slug: "kloof-outdoor", name: "Kloof Outdoor Co.", tagline: "Kit for the Drakensberg and the school run",
    currency: "ZAR", status: "draft", role: "owner", createdAt: iso(3 * DAY), email: "hello@kloof.example",
    city: "Pietermaritzburg", vatRate: 15, shipping: SHIPPING.slice(0, 2), payments: { provider: "payfast", status: "not_connected" },
    domain: { subdomain: "kloof-outdoor", custom: null, customStatus: "none" },
  },
  {
    id: "st_ilanga", slug: "ilanga-market", name: "Ilanga Market", tagline: "Pantry staples and skincare, made locally",
    currency: "ZAR", status: "live", role: "catalogue", createdAt: iso(96 * DAY), email: "team@ilanga.example",
    city: "Johannesburg", vatRate: 15, shipping: SHIPPING, payments: { provider: "payfast", status: "sandbox" },
    domain: { subdomain: "ilanga-market", custom: null, customStatus: "none" },
  },
];

type P = {
  store: string; handle: string; title: string; image: string; price: number; compare?: number; stock: number[];
  desc: string; tags: string[]; option?: { name: string; values: string[] }; status?: Product["status"]; cols: string[]; sku: string;
};

const PRODUCTS: P[] = [
  // Northgate
  { store: "st_northgate", handle: "27-inch-4k-monitor", title: "27\" 4K monitor", image: "monitor-4k", price: 429900, compare: 479900, stock: [18],
    desc: "IPS panel with factory-calibrated colour, USB-C with 65W charging, and a stand that tilts, swivels and turns to portrait. One cable from your laptop runs the screen and charges it.",
    tags: ["work from home", "screens"], cols: ["col_ng_wfh"], sku: "NG-MON27" },
  { store: "st_northgate", handle: "oak-desk-chair", title: "Oak desk chair", image: "oak-desk-chair", price: 245000, stock: [7, 3],
    desc: "Solid oak frame, woven back that breathes through a Durban summer, and adjustable lumbar support. Arrives assembled.",
    tags: ["work from home", "furniture"], option: { name: "Finish", values: ["Natural oak", "Smoked oak"] }, cols: ["col_ng_wfh", "col_ng_home"], sku: "NG-CHR" },
  { store: "st_northgate", handle: "wireless-earbuds", title: "Wireless earbuds", image: "wireless-earbuds", price: 89900, stock: [40, 2],
    desc: "Active noise cancelling, 30 hours with the case, and a fit that stays put on a run. Charges over USB-C.",
    tags: ["audio"], option: { name: "Colour", values: ["Black", "Sand"] }, cols: ["col_ng_wfh"], sku: "NG-EAR" },
  { store: "st_northgate", handle: "cordless-drill-18v", title: "Cordless drill 18V", image: "cordless-drill-18v", price: 189900, stock: [9],
    desc: "Two batteries, a fast charger and a hard case. Enough torque for masonry with the right bit, light enough for flat-pack.",
    tags: ["tools"], cols: ["col_ng_tools"], sku: "NG-DRL18" },
  { store: "st_northgate", handle: "modular-sofa", title: "Modular sofa", image: "modular-sofa", price: 1299900, stock: [4, 0],
    desc: "Deep seats, removable covers you can wash, and modules that rearrange when you move house. Delivered and placed in the room of your choice.",
    tags: ["furniture"], option: { name: "Size", values: ["3-seater", "Corner"] }, cols: ["col_ng_home"], sku: "NG-SOFA" },
  { store: "st_northgate", handle: "cotton-towel-set", title: "Cotton towel set", image: "cotton-towel-set", price: 54900, stock: [60, 22, 0],
    desc: "Four pieces of 550gsm cotton: two bath towels and two hand towels. Soft from the first wash, not after the tenth.",
    tags: ["home", "bathroom"], option: { name: "Colour", values: ["Stone", "Ivory", "Sage"] }, cols: ["col_ng_home"], sku: "NG-TWL" },
  // Kloof (being set up)
  { store: "st_kloof", handle: "trail-pack-35l", title: "Trail pack 35L", image: "outdoor-pack", price: 129900, stock: [12],
    desc: "A day-and-a-half pack with a rain cover, hip-belt pockets and a back panel that keeps air moving on the climb.",
    tags: ["packs"], cols: [], sku: "KL-PK35" },
  { store: "st_kloof", handle: "trail-running-shoes", title: "Trail running shoes", image: "running-shoes", price: 159900, stock: [3, 5, 6, 4, 0],
    desc: "Grippy lugs for wet sandstone, a rock plate under the forefoot and enough cushion for the long way down.",
    tags: ["footwear"], option: { name: "Size", values: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10"] }, cols: [], sku: "KL-TRS", status: "draft" },
  // Ilanga (demo user is a catalogue editor)
  { store: "st_ilanga", handle: "skincare-set", title: "Rooibos skincare set", image: "skincare-set", price: 64900, stock: [34],
    desc: "Cleanser, toner and moisturiser made with rooibos extract. Fragrance free and gentle enough for daily use.",
    tags: ["skincare"], cols: ["col_il_skin"], sku: "IL-SKN3" },
  { store: "st_ilanga", handle: "pantry-box", title: "Pantry essentials box", image: "grocery-essentials", price: 49900, stock: [21],
    desc: "Stone-ground maize meal, rooibos, local honey, chutney and spice blends from small producers around Gauteng.",
    tags: ["pantry"], cols: ["col_il_pantry"], sku: "IL-PNTRY" },
  { store: "st_ilanga", handle: "linen-apron", title: "Linen work apron", image: "apparel-look", price: 39900, stock: [15, 9],
    desc: "Heavy washed linen with two deep pockets and cross-back straps. For the kitchen, the studio, the stall.",
    tags: ["kitchen"], option: { name: "Size", values: ["Regular", "Long"] }, cols: ["col_il_pantry"], sku: "IL-APR" },
];

function buildProducts(): Product[] {
  return PRODUCTS.map((p, i) => {
    const values = p.option?.values ?? ["Default"];
    const variants: Variant[] = values.map((v, j) => ({
      id: `var_${p.store.slice(3)}_${i}_${j}`,
      title: p.option ? v : "Default",
      options: p.option ? [v] : [],
      sku: p.option ? `${p.sku}-${v.replace(/[^A-Za-z0-9]/g, "").slice(0, 4).toUpperCase()}` : p.sku,
      priceCents: p.price,
      compareAtCents: p.compare ?? null,
      stock: p.stock[j] ?? 0,
    }));
    return {
      id: `prd_${p.store.slice(3)}_${i}`,
      storeId: p.store,
      handle: p.handle,
      title: p.title,
      description: p.desc,
      status: p.status ?? "active",
      image: img(p.image),
      tags: p.tags,
      options: p.option ? [p.option] : [],
      variants,
      collectionIds: p.cols,
      seoTitle: "",
      seoDescription: "",
      createdAt: iso((180 - i * 9) * DAY),
    };
  });
}

const collections: Collection[] = [
  { id: "col_ng_wfh", storeId: "st_northgate", handle: "work-from-home", title: "Work from home", description: "A desk you'll want to sit at.", image: img("oak-desk-chair") },
  { id: "col_ng_home", storeId: "st_northgate", handle: "home", title: "Home", description: "Sofas, towels and the things that make a house comfortable.", image: img("modular-sofa") },
  { id: "col_ng_tools", storeId: "st_northgate", handle: "tools", title: "Tools", description: "For the weekend project and the one after it.", image: img("cordless-drill-18v") },
  { id: "col_il_skin", storeId: "st_ilanga", handle: "skincare", title: "Skincare", description: "Simple routines, local ingredients.", image: img("skincare-set") },
  { id: "col_il_pantry", storeId: "st_ilanga", handle: "pantry", title: "Pantry", description: "Staples from small producers.", image: img("grocery-essentials") },
];

const PEOPLE: [string, string, string][] = [
  ["Thandiwe Nkosi", "Durban", "KwaZulu-Natal"],
  ["Pieter van der Merwe", "Pretoria", "Gauteng"],
  ["Ayesha Patel", "Johannesburg", "Gauteng"],
  ["Sipho Dlamini", "Pietermaritzburg", "KwaZulu-Natal"],
  ["Lerato Mokoena", "Bloemfontein", "Free State"],
  ["Johan Botha", "Cape Town", "Western Cape"],
  ["Naledi Khumalo", "Durban", "KwaZulu-Natal"],
  ["Kagiso Molefe", "Rustenburg", "North West"],
  ["Zanele Mthembu", "Gqeberha", "Eastern Cape"],
  ["Ruan Pretorius", "Stellenbosch", "Western Cape"],
  ["Fatima Ebrahim", "Johannesburg", "Gauteng"],
  ["Bongani Zulu", "Ballito", "KwaZulu-Natal"],
  ["Chloé Adams", "Cape Town", "Western Cape"],
  ["Lwazi Ngcobo", "Umhlanga", "KwaZulu-Natal"],
  ["Mpho Sithole", "Polokwane", "Limpopo"],
  ["Annelie Visser", "Mbombela", "Mpumalanga"],
  ["Tumelo Mabaso", "Kimberley", "Northern Cape"],
  ["Priya Naidoo", "Durban", "KwaZulu-Natal"],
];

const SUBURBS: Record<string, string> = {
  Durban: "Morningside", Pretoria: "Brooklyn", Johannesburg: "Parkhurst", Pietermaritzburg: "Clarendon",
  Bloemfontein: "Westdene", "Cape Town": "Observatory", Rustenburg: "Safari Gardens", Gqeberha: "Walmer",
  Stellenbosch: "Die Boord", Ballito: "Salt Rock", Umhlanga: "La Lucia", Polokwane: "Bendor",
  Mbombela: "Sonheuwel", Kimberley: "Belgravia",
};

function buildCustomersAndOrders(products: Product[]) {
  const customers: Customer[] = [];
  const orders: Order[] = [];
  const plan: [string, number, number, number][] = [
    // store, orders, seed, first order number
    ["st_northgate", 104, 11, 995],
    ["st_ilanga", 40, 29, 989],
  ];
  const channels: Channel[] = ["instagram", "instagram", "google", "google", "direct", "direct", "email", "whatsapp", "tiktok"];

  for (const [storeId, count, seed, first] of plan) {
    const r = rng(seed);
    const pool = products.filter((p) => p.storeId === storeId && p.status === "active");
    const people = PEOPLE.slice(0, storeId === "st_northgate" ? 18 : 11);
    const custIds = people.map(([name, city, province], i) => {
      const id = `cus_${storeId.slice(3)}_${i}`;
      const handle = name.toLowerCase().normalize("NFD").replace(/[^a-z ]/g, "").split(" ");
      customers.push({
        id, storeId, name, city, province,
        email: `${handle[0]}.${handle[handle.length - 1][0]}@example.com`,
        phone: `+27 8${Math.floor(r() * 3) + 2} ${String(Math.floor(r() * 900) + 100)} ${String(Math.floor(r() * 9000) + 1000)}`,
        marketingConsent: r() > 0.35,
        createdAt: iso((60 + Math.floor(r() * 120)) * DAY),
      });
      return id;
    });

    for (let k = 0; k < count; k++) {
      // newest first: k=0 is the most recent; spread over ~64 days, a little busier recently
      const ageMs = Math.floor(Math.pow(k / count, 1.25) * 64 * DAY + r() * 0.8 * DAY);
      const ci = Math.floor(r() * custIds.length);
      const [name, city, province] = people[ci];
      const nLines = r() > 0.7 ? 2 : 1;
      const lines = [] as Order["lines"];
      for (let l = 0; l < nLines; l++) {
        const p = pool[Math.floor(r() * pool.length)];
        const v = p.variants[Math.floor(r() * p.variants.length)];
        if (lines.some((x) => x.variantId === v.id)) continue;
        lines.push({
          productId: p.id, variantId: v.id, title: p.title, variantTitle: v.title === "Default" ? "" : v.title,
          image: p.image, sku: v.sku, qty: r() > 0.85 ? 2 : 1, priceCents: v.priceCents, fulfilledQty: 0,
        });
      }
      const subtotal = lines.reduce((s, l) => s + l.priceCents * l.qty, 0);
      const ship = SHIPPING[subtotal > 100000 ? 0 : Math.floor(r() * 3)];
      const shippingCents = subtotal >= 100000 ? 0 : ship.cents;
      const roll = r(); // always draw, so the sequence stays stable
      const hasCode = storeId === "st_northgate" && roll > 0.82;
      const discountCents = hasCode ? Math.round(subtotal * 0.1) : 0;
      const total = subtotal + shippingCents - discountCents;
      const createdAt = iso(ageMs);
      const ageDays = ageMs / DAY;

      let payment: Order["payment"] = "paid";
      let fulfilment: Order["fulfilment"] = ageDays > 2.5 ? "fulfilled" : "unfulfilled";
      if (k === 1) payment = "pending";
      if (k === 9) { payment = "partially_refunded"; }
      if (k === 23) { payment = "refunded"; }
      if (k === 4 && lines.length > 1) fulfilment = "partial";
      if (payment === "pending") fulfilment = "unfulfilled";
      const refundedCents = payment === "refunded" ? total : payment === "partially_refunded" ? lines[0].priceCents : 0;

      for (const l of lines) {
        l.fulfilledQty = fulfilment === "fulfilled" ? l.qty : 0;
      }
      if (fulfilment === "partial") lines[0].fulfilledQty = lines[0].qty;

      const tracking = fulfilment !== "unfulfilled" && ship.id !== "collect"
        ? { carrier: ship.name, number: `${ship.id === "pudo" ? "PUD" : "TCG"}${Math.floor(r() * 9_000_000) + 1_000_000}` }
        : null;

      const timeline = [{ at: createdAt, text: "Order placed" }];
      if (payment !== "pending") timeline.push({ at: iso(ageMs - 60_000), text: "Payment received via PayFast (sandbox)" });
      if (tracking) timeline.push({ at: iso(Math.max(0, ageMs - 0.9 * DAY)), text: `Shipped with ${tracking.carrier}, tracking ${tracking.number}` });
      if (payment === "refunded") timeline.push({ at: iso(Math.max(0, ageMs - 2 * DAY)), text: `Refunded in full` });
      if (payment === "partially_refunded") timeline.push({ at: iso(Math.max(0, ageMs - 2 * DAY)), text: `Partial refund for one item` });

      orders.push({
        id: `ord_${storeId.slice(3)}_${first + count - k}`,
        storeId,
        number: first + count - k,
        token: `t${seed}${k}${Math.floor(r() * 1e9).toString(36)}`,
        customerId: custIds[ci],
        name,
        email: customers.find((c) => c.id === custIds[ci])!.email,
        address: { line1: `${Math.floor(r() * 180) + 2} ${["Florida Rd", "Main St", "Church St", "Jan Smuts Ave", "Long St", "Oxford Rd"][Math.floor(r() * 6)]}`, suburb: SUBURBS[city] ?? "Central", city, province, postcode: String(Math.floor(r() * 8000) + 1000) },
        lines,
        subtotalCents: subtotal,
        shippingCents,
        discountCents,
        discountCode: hasCode ? "WELCOME10" : null,
        totalCents: total,
        vatCents: Math.round(total - total / 1.15),
        payment,
        refundedCents,
        fulfilment,
        shipMethod: subtotal >= 100000 ? `${SHIPPING[0].name} (free over R1,000)` : ship.name,
        tracking,
        source: channels[Math.floor(r() * channels.length)],
        createdAt,
        timeline,
      });
    }
  }
  return { customers, orders };
}

const discounts: Discount[] = [
  { id: "dsc_1", storeId: "st_northgate", code: "WELCOME10", kind: "percent", value: 10, minSubtotalCents: 0, used: 9, limit: null, active: true },
  { id: "dsc_2", storeId: "st_northgate", code: "FREESHIP", kind: "free_shipping", value: 0, minSubtotalCents: 50000, used: 31, limit: 100, active: true },
  { id: "dsc_3", storeId: "st_northgate", code: "DESKSETUP", kind: "fixed", value: 25000, minSubtotalCents: 300000, used: 4, limit: 50, active: false },
  { id: "dsc_4", storeId: "st_ilanga", code: "PANTRY15", kind: "percent", value: 15, minSubtotalCents: 40000, used: 6, limit: null, active: true },
];

const team: TeamMember[] = [
  { id: "tm_1", storeId: "st_northgate", name: "You", email: "you@example.com", role: "owner", status: "active" },
  { id: "tm_2", storeId: "st_northgate", name: "Sne Mkhize", email: "sne@example.com", role: "fulfilment", status: "active" },
  { id: "tm_3", storeId: "st_northgate", name: "Craig Naidoo", email: "craig@example.com", role: "manager", status: "active" },
  { id: "tm_4", storeId: "st_northgate", name: "", email: "packing@example.com", role: "fulfilment", status: "invited" },
  { id: "tm_5", storeId: "st_kloof", name: "You", email: "you@example.com", role: "owner", status: "active" },
  { id: "tm_6", storeId: "st_ilanga", name: "Palesa Radebe", email: "palesa@example.com", role: "owner", status: "active" },
  { id: "tm_7", storeId: "st_ilanga", name: "You", email: "you@example.com", role: "catalogue", status: "active" },
];

const S = (type: Section["type"], id: string, settings: Partial<Record<string, string>> = {}): Section => ({
  id, type, hidden: false, settings: { ...SECTIONS[type].defaults, ...(settings as Record<string, string>) },
});

function theme(storeId: string, sections: Section[], themeId: string, publishedAgo: number, versions: number): Theme {
  const tokens = themeId === "thread" ? { ...DEFAULT_TOKENS } : tokensFor(themeById(themeId));
  const history = Array.from({ length: versions }, (_, i) => ({
    version: i + 1,
    at: iso(publishedAgo + (versions - 1 - i) * 6 * DAY),
    sections,
    tokens,
    note: i === 0 ? "First publish" : i === versions - 1 ? "Updated hero and delivery message" : "Edited sections",
  })).reverse();
  return {
    storeId, draft: sections, draftTokens: tokens, baseVersion: versions, dirty: false,
    published: history[0], history,
  };
}

const themes: Theme[] = [
  theme("st_northgate", [
    S("announcement", "s1", { text: "Free delivery on orders over R1,000, anywhere in South Africa" }),
    S("hero", "s2", { heading: "A desk worth sitting at", sub: "Monitors, chairs and the small things that make long days easier. Packed in Durban, delivered in days.", button: "Shop work from home", image: img("oak-desk-chair") }),
    S("featured", "s3", { title: "Popular right now", collection: "" }),
    S("collections", "s4", { title: "Shop by room" }),
    S("image_text", "s5"),
    S("reviews", "s6"),
    S("newsletter", "s7"),
  ], "thread", 2 * DAY, 6),
  theme("st_kloof", [
    S("hero", "k1", { heading: "Kit for the long way up", sub: "Packs, shoes and layers tested on Drakensberg trails.", button: "Shop the range", image: img("outdoor-pack") }),
    S("featured", "k2", { title: "New in" }),
    S("newsletter", "k3"),
  ], "emerald", 1 * DAY, 1),
  theme("st_ilanga", [
    S("announcement", "i1", { text: "Same-day delivery in Joburg for orders before 11:00" }),
    S("hero", "i2", { heading: "Good things, made nearby", sub: "Pantry staples and skincare from small producers around Gauteng.", button: "Shop the pantry", image: img("grocery-essentials") }),
    S("featured", "i3", { title: "Customer favourites", columns: "3" }),
    S("image_text", "i4", { heading: "Who makes it", body: "Every product comes from a producer we've visited. We pay on delivery, not 90 days later.", image: img("skincare-set"), side: "right" }),
    S("newsletter", "i5"),
  ], "caramel", 9 * DAY, 3),
];

export function buildSeed(): DemoState {
  const products = buildProducts();
  const { customers, orders } = buildCustomersAndOrders(products);
  return {
    schema: SCHEMA,
    user: { name: "Demo merchant", email: "you@example.com" },
    stores,
    products,
    collections,
    customers,
    orders,
    // WELCOME10 use matches the seeded orders that carry it
    discounts: discounts.map((d) => d.code === "WELCOME10" ? { ...d, used: orders.filter((o) => o.discountCode === d.code).length } : { ...d }),
    team,
    themes,
    carts: {},
  };
}
