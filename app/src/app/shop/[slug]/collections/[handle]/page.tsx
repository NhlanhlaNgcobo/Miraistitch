"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ProductCard } from "@/components/storefront/Sections";
import { productPrice, productStock } from "@/lib/demo/store";
import { useShop } from "../../shell";

export default function CollectionPage() {
  const { handle } = useParams<{ handle: string }>();
  const { data } = useShop();
  const [sort, setSort] = useState("featured");
  const [inStock, setInStock] = useState(false);
  const base = `/shop/${data.store.slug}`;
  const col = handle === "all" ? null : data.collections.find((c) => c.handle === handle);

  const list = useMemo(() => {
    let l = data.products.filter((p) => p.status === "active" && (!col || p.collectionIds.includes(col.id)));
    if (inStock) l = l.filter((p) => productStock(p) > 0);
    if (sort === "low") l = [...l].sort((a, b) => productPrice(a) - productPrice(b));
    if (sort === "high") l = [...l].sort((a, b) => productPrice(b) - productPrice(a));
    if (sort === "new") l = [...l].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return l;
  }, [data.products, col, sort, inStock]);

  if (handle !== "all" && !col) {
    return <div className="sf-404"><h1 className="sf-h">Collection not found</h1><p>It may have been renamed.</p><Link className="sf-btn" href={`${base}/collections/all`}>See all products</Link></div>;
  }

  return (
    <>
      <div className="sf-col-head">
        <div className="sf-crumbs"><Link href={base}>Home</Link> / {col?.title ?? "All products"}</div>
        <h1 className="sf-h">{col?.title ?? "All products"}</h1>
        {col?.description && <p>{col.description}</p>}
      </div>
      <div className="sf-col-bar">
        <span>{list.length} {list.length === 1 ? "product" : "products"}</span>
        <span style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
          <label className="sf-consent" style={{ margin: 0 }}><input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} /> In stock only</label>
          <label className="sr-only" htmlFor="sort">Sort by</label>
          <select id="sort" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="featured">Featured</option><option value="new">Newest</option><option value="low">Price, low to high</option><option value="high">Price, high to low</option>
          </select>
        </span>
      </div>
      <section className="sf-section" style={{ paddingTop: 8 }}>
        {list.length === 0 ? <p className="sf-empty">Nothing here right now. Try turning off “In stock only”.</p>
          : <div className="sf-grid">{list.map((p) => <ProductCard key={p.id} p={p} base={base} />)}</div>}
      </section>
    </>
  );
}
