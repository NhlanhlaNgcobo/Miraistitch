"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/demo/Icon";
import { Gate, useCurrentStore } from "@/components/demo/Shell";
import { money } from "@/lib/demo/format";
import { IMAGE_CHOICES } from "@/lib/demo/sections";
import { useActions, useDemo } from "@/lib/demo/store";
import type { Product, Variant } from "@/lib/demo/types";

export default function ProductPage() {
  return <Gate perm="catalogue"><Editor /></Gate>;
}

const toHandle = (v: string) => v.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
const rand = (cents: number) => (cents / 100).toFixed(2);
const toCents = (v: string) => { const n = parseFloat(v.replace(/[^0-9.]/g, "")); return Number.isFinite(n) ? Math.round(n * 100) : NaN; };

function blank(storeId: string): Product {
  const id = `prd_${Date.now().toString(36)}`;
  return {
    id, storeId, handle: "", title: "", description: "", status: "draft", image: IMAGE_CHOICES[0].value, tags: [],
    options: [], variants: [{ id: `var_${id}_0`, title: "Default", options: [], sku: "", priceCents: 0, compareAtCents: null, stock: 0 }],
    collectionIds: [], seoTitle: "", seoDescription: "", createdAt: new Date().toISOString(),
  };
}

function Editor() {
  const store = useCurrentStore()!;
  const { productId } = useParams<{ productId: string }>();
  const { state, ready, notify } = useDemo();
  const { saveProduct } = useActions();
  const router = useRouter();
  const base = `/app/stores/${store.id}`;
  const isNew = productId === "new";
  const existing = state.products.find((p) => p.id === productId && p.storeId === store.id);

  const [p, setP] = useState<Product | null>(isNew ? blank(store.id) : existing ?? null);
  const [prices, setPrices] = useState<Record<string, { price: string; compare: string }>>({});
  const [optionText, setOptionText] = useState("");
  const [tried, setTried] = useState(false);
  const [dirty, setDirty] = useState(false);

  // pick up the saved product once demo storage has loaded
  useEffect(() => { if (!isNew && ready && existing && !dirty) setP(existing); }, [ready, existing, isNew, dirty]);
  const load = (x: Product) => {
    setPrices(Object.fromEntries(x.variants.map((v) => [v.id, { price: v.priceCents ? rand(v.priceCents) : "", compare: v.compareAtCents ? rand(v.compareAtCents) : "" }])));
    setOptionText(x.options[0]?.values.join(", ") ?? "");
  };
  useEffect(() => {
    if (p) load(p);
    // only when switching product or once storage has loaded
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p?.id, ready]);

  const collections = state.collections.filter((c) => c.storeId === store.id);
  const errors = useMemo(() => {
    if (!p) return {} as Record<string, string>;
    const e: Record<string, string> = {};
    if (!p.title.trim()) e.title = "Add a title. It's what buyers see first.";
    const handle = p.handle || toHandle(p.title);
    if (handle && state.products.some((x) => x.storeId === store.id && x.id !== p.id && x.handle === handle)) e.handle = "Another product in this store uses this web address.";
    p.variants.forEach((v) => {
      const price = toCents(prices[v.id]?.price ?? "");
      if (!(price > 0)) e[`price_${v.id}`] = "Enter a price above R0.";
      const cmp = prices[v.id]?.compare ? toCents(prices[v.id].compare) : null;
      if (cmp !== null && !(cmp > price)) e[`cmp_${v.id}`] = "Compare-at price must be higher than the price.";
      if (v.sku && state.products.some((x) => x.storeId === store.id && x.id !== p.id && x.variants.some((y) => y.sku === v.sku))) e[`sku_${v.id}`] = "SKU already used by another product.";
    });
    return e;
  }, [p, prices, state.products, store.id]);

  if (!p) {
    if (!ready) return null;
    return (
      <div className="page narrow"><div className="panel empty"><h3>Product not found</h3><p>It may have been deleted, or it belongs to another store.</p><Link className="b ghost" href={`${base}/products`}>Back to products</Link></div></div>
    );
  }

  const set = (patch: Partial<Product>) => { setP({ ...p, ...patch }); setDirty(true); };
  const setVariant = (id: string, patch: Partial<Variant>) => set({ variants: p.variants.map((v) => (v.id === id ? { ...v, ...patch } : v)) });

  function applyOptions(text: string, name: string) {
    const values = [...new Set(text.split(",").map((s) => s.trim()).filter(Boolean))].slice(0, 12);
    if (values.length === 0) {
      const keep = p!.variants[0];
      set({ options: [], variants: [{ ...keep, title: "Default", options: [] }] });
      return;
    }
    const variants = values.map((val, i) => {
      const found = p!.variants.find((v) => v.options[0] === val);
      return found ?? { id: `var_${p!.id}_${Date.now().toString(36)}${i}`, title: val, options: [val], sku: p!.variants[0]?.sku ? `${p!.variants[0].sku.split("-").slice(0, 2).join("-")}-${val.replace(/[^A-Za-z0-9]/g, "").slice(0, 4).toUpperCase()}` : "", priceCents: p!.variants[0]?.priceCents ?? 0, compareAtCents: null, stock: 0 };
    });
    setPrices((pr) => ({ ...pr, ...Object.fromEntries(variants.filter((v) => !pr[v.id]).map((v) => [v.id, { price: pr[p!.variants[0].id]?.price ?? "", compare: "" }])) }));
    set({ options: [{ name: name || "Option", values }], variants });
  }

  function save() {
    setTried(true);
    if (Object.keys(errors).length) { notify("Fix the highlighted fields to save", "warn"); return; }
    const out: Product = {
      ...p!,
      title: p!.title.trim(),
      handle: p!.handle || toHandle(p!.title),
      variants: p!.variants.map((v) => ({ ...v, priceCents: toCents(prices[v.id].price), compareAtCents: prices[v.id].compare ? toCents(prices[v.id].compare) : null })),
    };
    saveProduct(out);
    setDirty(false);
    notify(isNew ? "Product created" : "Product saved");
    if (isNew) router.replace(`${base}/products/${out.id}`);
  }

  const err = (k: string) => (tried ? errors[k] : undefined);
  const handle = p.handle || toHandle(p.title);
  const seoTitle = p.seoTitle || `${p.title || "Product title"} | ${store.name}`;
  const seoDesc = p.seoDescription || p.description.slice(0, 155) || "Add a description to show a summary here.";

  return (
    <div className="page" style={{ paddingBottom: dirty ? 72 : 0 }}>
      <Link href={`${base}/products`} className="crumb"><Icon name="arrowLeft" size={16} /> Products</Link>
      <div className="ph">
        <div><h1>{isNew ? "Add product" : p.title || "Untitled product"}</h1></div>
        {!isNew && p.status === "active" && (
          <div className="actions"><a className="b ghost" href={`/shop/${store.slug}/products/${p.handle}`} target="_blank" rel="noreferrer"><Icon name="eye" size={16} /> View in store</a></div>
        )}
      </div>

      <div className="grid-2">
        <div className="stack">
          <section className="panel"><div className="panel-b" style={{ paddingTop: 18 }}>
            <div className="field">
              <label htmlFor="title">Title</label>
              <input id="title" value={p.title} onChange={(e) => set({ title: e.target.value })} aria-invalid={!!err("title")} maxLength={120} placeholder="Linen work apron" />
              {err("title") && <p className="err">{err("title")}</p>}
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label htmlFor="desc">Description <span className="count">{p.description.length}/2000</span></label>
              <textarea id="desc" rows={5} value={p.description} maxLength={2000} onChange={(e) => set({ description: e.target.value })} placeholder="What it is, what it's made of, and who it's for." />
            </div>
          </div></section>

          <section className="panel">
            <div className="panel-h"><h2>Photo</h2></div>
            <div className="panel-b">
              <div className="media-pick" role="radiogroup" aria-label="Product photo">
                {IMAGE_CHOICES.map((im) => (
                  <button key={im.value} role="radio" aria-checked={p.image === im.value} aria-label={im.label} className={p.image === im.value ? "on" : ""} onClick={() => set({ image: im.value })}>
                    <img src={im.value.replace("-1200", "-640")} alt="" />
                  </button>
                ))}
              </div>
              <p className="hint small muted" style={{ marginTop: 8 }}>Uploads aren&apos;t available in the demo. Pick a sample photo.</p>
            </div>
          </section>

          <section className="panel">
            <div className="panel-h"><h2>Pricing and stock</h2></div>
            <div className="panel-b">
              <div className="split">
                <div className="field">
                  <label htmlFor="optname">Option name</label>
                  <input id="optname" placeholder="Size, Colour…" defaultValue={p.options[0]?.name ?? ""} onBlur={(e) => optionText && applyOptions(optionText, e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="optvals">Option values</label>
                  <input id="optvals" placeholder="Small, Medium, Large" value={optionText} onChange={(e) => setOptionText(e.target.value)}
                    onBlur={() => applyOptions(optionText, (document.getElementById("optname") as HTMLInputElement)?.value)} />
                  <p className="hint">Separate with commas. Leave empty if the product comes in one version.</p>
                </div>
              </div>
              <div className="tbl-wrap" style={{ border: "1px solid var(--line)", borderRadius: 10 }}>
                <table className="tbl variants">
                  <thead><tr>{p.options.length > 0 && <th>{p.options[0].name}</th>}<th>Price</th><th>Compare-at</th><th>SKU</th><th className="r">Stock</th></tr></thead>
                  <tbody>
                    {p.variants.map((v) => (
                      <tr key={v.id}>
                        {p.options.length > 0 && <td className="strong">{v.title}</td>}
                        <td>
                          <div className="prefix"><span>R</span><input inputMode="decimal" value={prices[v.id]?.price ?? ""} aria-label={`Price${p.options.length ? ` for ${v.title}` : ""}`} aria-invalid={!!err(`price_${v.id}`)}
                            onChange={(e) => { setPrices({ ...prices, [v.id]: { ...prices[v.id], price: e.target.value } }); setDirty(true); }} placeholder="0.00" /></div>
                          {err(`price_${v.id}`) && <p className="err small">{err(`price_${v.id}`)}</p>}
                        </td>
                        <td>
                          <div className="prefix"><span>R</span><input inputMode="decimal" value={prices[v.id]?.compare ?? ""} aria-label="Compare-at price" aria-invalid={!!err(`cmp_${v.id}`)}
                            onChange={(e) => { setPrices({ ...prices, [v.id]: { ...prices[v.id], compare: e.target.value } }); setDirty(true); }} placeholder="Optional" /></div>
                          {err(`cmp_${v.id}`) && <p className="err small">{err(`cmp_${v.id}`)}</p>}
                        </td>
                        <td>
                          <input value={v.sku} onChange={(e) => setVariant(v.id, { sku: e.target.value.toUpperCase().slice(0, 32) })} aria-label="SKU" aria-invalid={!!err(`sku_${v.id}`)} />
                          {err(`sku_${v.id}`) && <p className="err small">{err(`sku_${v.id}`)}</p>}
                        </td>
                        <td className="r"><input type="number" min={0} value={v.stock} onChange={(e) => setVariant(v.id, { stock: Math.max(0, parseInt(e.target.value || "0", 10)) })} aria-label="Stock" style={{ width: 84, textAlign: "right" }} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="hint small muted" style={{ marginTop: 8 }}>Prices include {store.vatRate}% VAT, the way South African buyers expect to see them.</p>
            </div>
          </section>

          <section className="panel">
            <div className="panel-h"><h2>Search engine listing</h2></div>
            <div className="panel-b">
              <div className="serp" aria-label="Preview of the search result">
                <div className="serp-url">{store.domain.subdomain}.miraistitch.co.za › products › {handle || "…"}</div>
                <div className="serp-title">{seoTitle.slice(0, 70)}</div>
                <div className="serp-desc">{seoDesc.slice(0, 160)}</div>
              </div>
              <div className="field" style={{ marginTop: 14 }}>
                <label htmlFor="seot">Page title <span className="count">{p.seoTitle.length}/70</span></label>
                <input id="seot" value={p.seoTitle} maxLength={70} onChange={(e) => set({ seoTitle: e.target.value })} placeholder={seoTitle} />
              </div>
              <div className="field">
                <label htmlFor="seod">Meta description <span className="count">{p.seoDescription.length}/160</span></label>
                <textarea id="seod" rows={2} value={p.seoDescription} maxLength={160} onChange={(e) => set({ seoDescription: e.target.value })} placeholder="Uses the start of your description if left empty." />
              </div>
              <div className="field" style={{ marginBottom: 0 }}>
                <label htmlFor="handle">Web address</label>
                <div className="prefix"><span>/products/</span><input id="handle" value={p.handle} placeholder={toHandle(p.title)} onChange={(e) => set({ handle: toHandle(e.target.value) })} aria-invalid={!!err("handle")} /></div>
                {err("handle") && <p className="err">{err("handle")}</p>}
              </div>
            </div>
          </section>
        </div>

        <div className="stack">
          <section className="panel">
            <div className="panel-h"><h2>Status</h2></div>
            <div className="panel-b">
              <select value={p.status} onChange={(e) => set({ status: e.target.value as Product["status"] })} aria-label="Product status">
                <option value="active">Active: on sale</option>
                <option value="draft">Draft: hidden from buyers</option>
                <option value="archived">Archived: kept for order history</option>
              </select>
              <p className="hint small muted" style={{ marginTop: 8 }}>
                {p.status === "archived" ? "Archived products stay on past orders and receipts but can't be bought." : p.status === "draft" ? "Only your team can see drafts." : `Visible at /products/${handle || "…"}.`}
              </p>
            </div>
          </section>

          <section className="panel">
            <div className="panel-h"><h2>Collections</h2></div>
            <div className="panel-b">
              {collections.length === 0 ? <p className="small stone">This store has no collections yet.</p> : collections.map((c) => (
                <label key={c.id} className="check" style={{ marginBottom: 8 }}>
                  <input type="checkbox" checked={p.collectionIds.includes(c.id)} onChange={(e) => set({ collectionIds: e.target.checked ? [...p.collectionIds, c.id] : p.collectionIds.filter((x) => x !== c.id) })} />
                  {c.title}
                </label>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel-h"><h2>Summary</h2></div>
            <div className="panel-b">
              <dl className="kv">
                <dt>Variants</dt><dd>{p.variants.length}</dd>
                <dt>In stock</dt><dd>{p.variants.reduce((n, v) => n + v.stock, 0)}</dd>
                <dt>Lowest price</dt><dd>{(() => { const c = Math.min(...p.variants.map((v) => toCents(prices[v.id]?.price ?? "") || Infinity)); return Number.isFinite(c) ? money(c) : "Not set"; })()}</dd>
              </dl>
            </div>
          </section>
        </div>
      </div>

      {(dirty || isNew) && (
        <div className="savebar" role="region" aria-label="Unsaved changes">
          <span>{isNew ? "New product, not saved yet" : "Unsaved changes"}</span>
          <button className="b quiet" onClick={() => (isNew ? router.push(`${base}/products`) : (existing && (setP(existing), load(existing)), setDirty(false), setTried(false)))}>{isNew ? "Cancel" : "Discard"}</button>
          <button className="b gold" onClick={save}>Save</button>
        </div>
      )}
    </div>
  );
}
