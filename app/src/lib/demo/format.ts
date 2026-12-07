import type { Permission, Role } from "./types";

/** The demo's fixed "today", so server and browser render identical dates. */
export const DEMO_NOW = new Date("2026-12-07T10:30:00+02:00").getTime();

const zar = new Intl.NumberFormat("en-ZA", { style: "currency", currency: "ZAR", minimumFractionDigits: 2 });
const zar0 = new Intl.NumberFormat("en-ZA", { style: "currency", currency: "ZAR", maximumFractionDigits: 0 });

/** R1 299,00 → formatted the South African way. */
export const money = (cents: number) => zar.format(cents / 100);
export const moneyShort = (cents: number) => zar0.format(Math.round(cents / 100));

const dateFmt = new Intl.DateTimeFormat("en-ZA", { day: "numeric", month: "short", timeZone: "Africa/Johannesburg" });
const timeFmt = new Intl.DateTimeFormat("en-ZA", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Johannesburg" });

export const shortDate = (iso: string) => dateFmt.format(new Date(iso));
export const time = (iso: string) => timeFmt.format(new Date(iso));

/** "Today 09:14", "Yesterday", "3 Dec". */
export function when(iso: string, now = DEMO_NOW) {
  const d = new Date(iso).getTime();
  const days = Math.floor((startOfDay(now) - startOfDay(d)) / 86_400_000);
  if (days <= 0) return `Today ${time(iso)}`;
  if (days === 1) return `Yesterday ${time(iso)}`;
  return shortDate(iso);
}

function startOfDay(t: number) {
  const d = new Date(t + 2 * 3_600_000); // SAST
  d.setUTCHours(0, 0, 0, 0);
  return d.getTime() - 2 * 3_600_000;
}

export const plural = (n: number, one: string, many = one + "s") => `${n} ${n === 1 ? one : many}`;

export const ROLE_LABEL: Record<Role, string> = {
  owner: "Owner",
  manager: "Manager",
  catalogue: "Catalogue editor",
  fulfilment: "Fulfilment",
  support: "Support",
};

const ALL: Permission[] = ["catalogue", "orders", "refunds", "customers", "storefront", "marketing", "analytics", "settings", "team"];

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  owner: ALL,
  manager: ["catalogue", "orders", "customers", "storefront", "marketing", "analytics", "settings"],
  catalogue: ["catalogue", "storefront"],
  fulfilment: ["orders"],
  support: ["orders", "customers"],
};

export const can = (role: Role, p: Permission) => ROLE_PERMISSIONS[role].includes(p);

export const PROVINCES = [
  "Eastern Cape", "Free State", "Gauteng", "KwaZulu-Natal", "Limpopo",
  "Mpumalanga", "North West", "Northern Cape", "Western Cape",
];
