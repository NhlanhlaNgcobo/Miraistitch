"use client";

import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { can, ROLE_LABEL, ROLE_PERMISSIONS } from "@/lib/demo/format";
import { useDemo } from "@/lib/demo/store";
import type { Permission, Store } from "@/lib/demo/types";
import { Icon, type IconName } from "./Icon";

export function Mark({ size = 22 }: { size?: number }) {
  // A needle's eye with a run of stitches: the brand mark.
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="1" y="1" width="22" height="22" rx="7" fill="#a16207" />
      <path d="M6 17.5 17.5 6" stroke="#fffdf9" strokeWidth="1.8" strokeLinecap="round" strokeDasharray="2.6 2.4" />
      <ellipse cx="16.2" cy="7.8" rx="1.3" ry="2.6" transform="rotate(45 16.2 7.8)" stroke="#fffdf9" strokeWidth="1.4" />
    </svg>
  );
}

export const storeColour = (s: Pick<Store, "id">) =>
  ({ st_northgate: "#a16207", st_kloof: "#2f6b4f", st_ilanga: "#9f3a2a" } as Record<string, string>)[s.id] ?? "#1f4e79";

export function StoreAvatar({ store, size = 30 }: { store: Store; size?: number }) {
  return (
    <span className="avatar-store" style={{ background: storeColour(store), width: size, height: size }}>
      {store.name.charAt(0)}
    </span>
  );
}

export function useCurrentStore() {
  const { storeId } = useParams<{ storeId: string }>();
  const { state } = useDemo();
  return state.stores.find((s) => s.id === storeId) ?? null;
}

const NAV: { href: string; label: string; icon: IconName; perm: Permission | null }[] = [
  { href: "", label: "Home", icon: "home", perm: null },
  { href: "/orders", label: "Orders", icon: "receipt", perm: "orders" },
  { href: "/products", label: "Products", icon: "box", perm: "catalogue" },
  { href: "/customers", label: "Customers", icon: "users", perm: "customers" },
  { href: "/storefront", label: "Storefront", icon: "brush", perm: "storefront" },
  { href: "/marketing", label: "Marketing", icon: "megaphone", perm: "marketing" },
  { href: "/analytics", label: "Analytics", icon: "chart", perm: "analytics" },
  { href: "/settings", label: "Settings", icon: "gear", perm: "settings" },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const store = useCurrentStore();
  const { state, ready, reset, notify } = useDemo();
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const pop = useRef<HTMLDivElement>(null);

  useEffect(() => { setOpen(false); setMenu(false); }, [path]);
  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !pop.current?.contains(e.target as Node)) setMenu(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", close); };
  }, [menu]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  if (!store && !ready) return <div className="ws" aria-busy="true" />;
  if (!store) {
    return (
      <div className="picker">
        <div className="inner empty">
          <h3>That store isn&apos;t in your account</h3>
          <p>It may have been removed, or you were signed in to a different account when you opened this link.</p>
          <Link className="b" href="/app/stores">Go to your stores</Link>
        </div>
      </div>
    );
  }

  const base = `/app/stores/${store.id}`;
  const unfulfilled = can(store.role, "orders")
    ? state.orders.filter((o) => o.storeId === store.id && o.payment !== "pending" && o.payment !== "refunded" && o.fulfilment !== "fulfilled").length
    : 0;

  return (
    <div className="ws">
      <div className="ws-top">
        <button className="iconbtn" onClick={() => setOpen(true)} aria-label="Open navigation"><Icon name="menu" /></button>
        <StoreAvatar store={store} size={26} />
        <span className="nm">{store.name}</span>
      </div>
      {open && <div className="rail-scrim" onClick={() => setOpen(false)} />}

      <aside className={"rail" + (open ? " open" : "")} aria-label="Workspace">
        <Link href="/" className="brandmark"><Mark /> Mirai-Stitch</Link>

        <div className="switcher" ref={pop}>
          <button className="switch-btn" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-haspopup="true">
            <StoreAvatar store={store} />
            <span><span className="nm">{store.name}</span><span className="rl">{ROLE_LABEL[store.role]}</span></span>
            <Icon name="chevronDown" size={16} />
          </button>
          {menu && (
            <div className="switch-pop" role="menu">
              {state.stores.map((s) => (
                <Link key={s.id} href={`/app/stores/${s.id}`} className={s.id === store.id ? "cur" : ""} role="menuitem">
                  <StoreAvatar store={s} size={26} />
                  <span><span style={{ fontWeight: 600, display: "block", lineHeight: 1.2 }}>{s.name}</span><span className="sub">{ROLE_LABEL[s.role]}{s.status === "draft" ? ", not launched" : ""}</span></span>
                  {s.id === store.id && <Icon name="check" size={16} className="muted" />}
                </Link>
              ))}
              <hr />
              <Link href="/app/stores/new" role="menuitem"><span className="avatar-store" style={{ background: "#efe9df", color: "var(--ink)", fontFamily: "inherit" }}><Icon name="plus" size={16} /></span> Create another store</Link>
              <Link href="/app/stores" role="menuitem"><span style={{ width: 26 }} />All stores</Link>
            </div>
          )}
        </div>

        <nav className="nav" aria-label="Store">
          {NAV.map((n) => {
            const href = base + n.href;
            const active = n.href === "" ? path === base : path.startsWith(href);
            const allowed = !n.perm || can(store.role, n.perm);
            return (
              <Link key={n.label} href={href} aria-current={active ? "page" : undefined} className={allowed ? "" : "locked"}>
                <Icon name={n.icon} />
                {n.label}
                {n.label === "Orders" && unfulfilled > 0 && <span className="count" aria-label={`${unfulfilled} to ship`}>{unfulfilled}</span>}
                {!allowed && <Icon name="lock" size={14} />}
              </Link>
            );
          })}
        </nav>

        <div className="rail-foot">
          <a className="view" href={`/shop/${store.slug}`} target="_blank" rel="noreferrer">
            <Icon name="store" /> View storefront <Icon name="ext" size={14} className="muted" />
          </a>
          <p className="demo-note">
            Demo data, saved in this browser only.{" "}
            <button onClick={() => { reset(); notify("Demo data reset"); }}>Reset</button>
          </p>
        </div>
      </aside>

      <main className="main" id="main">{children}</main>
    </div>
  );
}

const AREA: Record<Permission, string> = {
  catalogue: "products", orders: "orders", refunds: "refunds", customers: "customers", storefront: "the storefront",
  marketing: "marketing", analytics: "analytics", settings: "settings", team: "the team",
};

/** Wrap a page that needs a permission; shows the explanation instead of the page. */
export function Gate({ perm, children }: { perm: Permission; children: React.ReactNode }) {
  const store = useCurrentStore();
  if (!store) return null;
  if (can(store.role, perm)) return <>{children}</>;
  const allowed = ROLE_PERMISSIONS[store.role].filter((p) => p !== "refunds" && p !== "team").map((p) => AREA[p]);
  const list = allowed.length > 1 ? `${allowed.slice(0, -1).join(", ")} and ${allowed[allowed.length - 1]}` : allowed[0];
  return (
    <div className="page narrow">
      <div className="panel locked-state">
        <div className="ic"><Icon name="lock" size={22} /></div>
        <h3>You don&apos;t have access to {AREA[perm]}</h3>
        <p>
          As {store.role === "owner" ? "an" : "a"} {ROLE_LABEL[store.role].toLowerCase()} at {store.name} you can work on {list}.
          Ask the store owner to change your role if you need {AREA[perm]}.
        </p>
      </div>
    </div>
  );
}

export function Dialog({ title, onClose, children, footer, wide }: { title: string; onClose: () => void; children: React.ReactNode; footer?: React.ReactNode; wide?: boolean }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={"dialog" + (wide ? " wide" : "")} role="dialog" aria-modal="true" aria-label={title}>
        <header><h2>{title}</h2><button className="iconbtn" onClick={onClose} aria-label="Close"><Icon name="x" /></button></header>
        <div className="body">{children}</div>
        {footer && <footer>{footer}</footer>}
      </div>
    </div>
  );
}

export function StatusPill({ kind, value }: { kind: "payment" | "fulfilment" | "product"; value: string }) {
  const map: Record<string, [string, string]> = {
    paid: ["ok", "Paid"], pending: ["warn", "Payment pending"], refunded: ["", "Refunded"], partially_refunded: ["info", "Partly refunded"],
    fulfilled: ["ok", "Shipped"], unfulfilled: ["warn", "To ship"], partial: ["info", "Partly shipped"],
    active: ["ok", "Active"], draft: ["", "Draft"], archived: ["", "Archived"],
  };
  const [tone, label] = map[value] ?? ["", value];
  if (kind === "fulfilment" && value === "fulfilled") return <span className="pill plain">{label}</span>;
  return <span className={`pill ${tone}`}>{label}</span>;
}
