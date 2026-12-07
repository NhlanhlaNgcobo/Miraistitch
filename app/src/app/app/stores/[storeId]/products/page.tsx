"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Icon } from "@/components/demo/Icon";
import { Gate, StatusPill, useCurrentStore } from "@/components/demo/Shell";
import { money, plural } from "@/lib/demo/format";
import { productPrice, productStock, useActions, useDemo } from "@/lib/demo/store";
import type { Product } from "@/lib/demo/types";

const VIEWS = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "draft", label: "Draft" },
  { id: "archived", label: "Archived" },
  { id: "low", label: "Low stock" },
] as const;

export default function ProductsPage() {
  return <Gate perm="catalogue"><Products /></Gate>;
}

function Products() {
  const store = useCurrentStore()!;
  const { state } = useDemo();
  const { setProductStatus } = useActions();
  const router = useRouter();
  const params = useSearchParams();
  const [view, setView] = useState<string>(params.get("view") ?? "all");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string[]>([]);
  const base = `/app/stores/${store.id}`;

  const all = state.products.filter((p) => p.storeId === store.id);
  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return all.filter((p) => {
      if (view === "low") { if (p.status !== "active" || !p.variants.some((v) => v.stock <= 3)) return false; }
      else if (view !== "all" && p.status !== view) return false;
      return !term || p.title.toLowerCase().includes(term) || p.variants.some((v) => v.sku.toLowerCase().includes(term));
    });
  }, [all, view, q]);

  const allSel = rows.length > 0 && rows.every((r) => sel.includes(r.id));
  const toggle = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  return (
    <div className="page">
      <div className="ph">
        <div><h1>Products</h1><p className="lede">{plural(all.filter((p) => p.status === "active").length, "product")} on sale.</p></div>
        <div className="actions"><Link className="b gold" href={`${base}/products/new`}><Icon name="plus" size={16} /> Add product</Link></div>
      </div>

      <div className="panel">
        <div className="toolbar">
          <div className="tabs" role="group" aria-label="Filter products">
            {VIEWS.map((v) => (
              <button key={v.id} aria-pressed={view === v.id} onClick={() => { setView(v.id); setSel([]); }}>{v.label}</button>
            ))}
          </div>
          <div className="search">
            <Icon name="search" size={16} />
            <input type="search" placeholder="Search by title or SKU" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products" />
          </div>
        </div>

        {sel.length > 0 && (
          <div className="toolbar" style={{ background: "#faf7f1" }}>
            <strong style={{ fontWeight: 600 }}>{sel.length} selected</strong>
            <button className="b ghost sm" onClick={() => { setProductStatus(sel, "active"); setSel([]); }}>Set active</button>
            <button className="b ghost sm" onClick={() => { setProductStatus(sel, "draft"); setSel([]); }}>Move to draft</button>
            <button className="b ghost sm" onClick={() => { setProductStatus(sel, "archived"); setSel([]); }}>Archive</button>
            <button className="b quiet sm" onClick={() => setSel([])}>Clear</button>
          </div>
        )}

        {all.length === 0 ? (
          <div className="empty">
            <h3>Add your first product</h3>
            <p>Give it a photo, a price and how many you have. You can save it as a draft and finish it later.</p>
            <Link className="b gold" href={`${base}/products/new`}>Add product</Link>
          </div>
        ) : rows.length === 0 ? (
          <div className="empty">
            <h3>No products match</h3>
            <p>Nothing in this view{q ? ` matches “${q}”` : ""}. Try another filter or clear the search.</p>
            <button className="b ghost" onClick={() => { setQ(""); setView("all"); }}>Show all products</button>
          </div>
        ) : (
          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th style={{ width: 36 }}><input type="checkbox" checked={allSel} onChange={() => setSel(allSel ? [] : rows.map((r) => r.id))} aria-label="Select all" /></th>
                  <th>Product</th><th>Status</th><th className="hide-sm">Inventory</th><th className="r">Price</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.id} className="link" onClick={() => router.push(`${base}/products/${p.id}`)}>
                    <td onClick={(e) => e.stopPropagation()}><input type="checkbox" checked={sel.includes(p.id)} onChange={() => toggle(p.id)} aria-label={`Select ${p.title}`} /></td>
                    <td>
                      <div className="cell-prod">
                        <img className="thumb" src={p.image} alt="" />
                        <span>
                          <Link href={`${base}/products/${p.id}`} className="strong" onClick={(e) => e.stopPropagation()}>{p.title}</Link>
                          <span className="small muted" style={{ display: "block" }}>{p.variants.length > 1 ? `${p.variants.length} ${p.options[0]?.name.toLowerCase()}s` : p.variants[0].sku}</span>
                        </span>
                      </div>
                    </td>
                    <td><StatusPill kind="product" value={p.status} /></td>
                    <td className="hide-sm"><Inventory p={p} /></td>
                    <td className="r tnum">{p.variants.some((v) => v.priceCents !== productPrice(p)) ? "From " : ""}{money(productPrice(p))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function Inventory({ p }: { p: Product }) {
  const total = productStock(p);
  const out = p.variants.filter((v) => v.stock === 0).length;
  if (total === 0) return <span style={{ color: "var(--bad)", fontWeight: 500 }}>Sold out</span>;
  return (
    <span>
      {total} in stock
      {out > 0 && <span className="small" style={{ color: "var(--bad)", display: "block" }}>{plural(out, "variant")} sold out</span>}
      {out === 0 && p.variants.some((v) => v.stock <= 3) && <span className="small" style={{ color: "var(--warn)", display: "block" }}>Running low</span>}
    </span>
  );
}
