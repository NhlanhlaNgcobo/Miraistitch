"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { Icon } from "@/components/demo/Icon";
import { money } from "@/lib/demo/format";
import { IMAGE_CHOICES } from "@/lib/demo/sections";
import { productPrice, productStock } from "@/lib/demo/store";
import { themeAttrs, themeById, type ThemeLayout } from "@/lib/demo/themes";
import type { Collection, Product, Section, Store, ThemeTokens } from "@/lib/demo/types";

/**
 * Renders a store from its section list. Only registered section types render;
 * every value is plain text through React, so nothing a merchant types can
 * become markup or script. Used by the live storefront and the editor preview.
 *
 * The theme decides more than colour: its layout recipe picks the header, the
 * hero, how products are shown, the buttons, the footer and the motion. Each
 * section reads that recipe from context and renders its own variant.
 */

export type StoreData = { store: Store; products: Product[]; collections: Collection[] };

const LayoutCtx = createContext<ThemeLayout>(themeById(undefined).layout);
const useLayout = () => useContext(LayoutCtx);

const small = (src: string) => src.replace("-1200", "-640");

export function StoreFrame({ tokens, children, preview }: { tokens: ThemeTokens; children: React.ReactNode; preview?: boolean }) {
  const { style, ...attrs } = themeAttrs(tokens);
  return (
    <LayoutCtx.Provider value={themeById(tokens.theme).layout}>
      <div className={"sf" + (preview ? " preview" : "")} data-heading={tokens.heading} data-corners={tokens.corners}
        {...attrs} style={style as React.CSSProperties}>
        {children}
      </div>
    </LayoutCtx.Provider>
  );
}

export function StoreHeader({ data, cartCount, onCart, preview, announcement }: {
  data: StoreData; cartCount: number; onCart?: () => void; preview?: boolean; announcement?: string;
}) {
  const layout = useLayout();
  const path = usePathname();
  const [menu, setMenu] = useState(false);
  useEffect(() => setMenu(false), [path]);
  const base = `/shop/${data.store.slug}`;
  const L = preview ? PreviewLink : Link;
  const links = (
    <>
      <L href={`${base}/collections/all`}>Shop all</L>
      {data.collections.slice(0, 3).map((c) => <L key={c.id} href={`${base}/collections/${c.handle}`}>{c.title}</L>)}
    </>
  );
  const words = layout.header === "minimal";

  return (
    <>
      {announcement && (layout.announce === "ticker" ? (
        <div className="sf-announce ticker">
          <span className="sr-only">{announcement}</span>
          <div className="sf-tick" aria-hidden>
            {[0, 1, 2, 3, 4, 5].map((i) => <span key={i}>{announcement}<i>✦</i></span>)}
          </div>
        </div>
      ) : <div className="sf-announce">{announcement}</div>)}
      <header className="sf-header">
        <button type="button" className="sf-menu-btn" aria-expanded={menu} aria-controls="sf-mnav"
          onClick={() => setMenu((m) => !m)} disabled={preview}>
          {words ? <span>Menu</span> : <><Icon name={menu ? "x" : "menu"} size={20} /><span className="sr-only">Menu</span></>}
        </button>
        <L href={base} className="sf-logo">{data.store.name}</L>
        <nav className="sf-nav" aria-label="Shop">{links}</nav>
        <button className="sf-cart" onClick={onCart} aria-label={`Cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`} disabled={preview}>
          {words ? <span className="sf-cart-word">Bag ({cartCount})</span> : (
            <>
              <Icon name="bag" size={19} />
              <span>Cart</span>
              {cartCount > 0 && <span className="sf-count">{cartCount}</span>}
            </>
          )}
        </button>
      </header>
      {menu && !preview && <nav id="sf-mnav" className="sf-mnav" aria-label="Shop menu">{links}</nav>}
    </>
  );
}

function PreviewLink({ href: _h, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return <span className={className}>{children}</span>;
}

export function Sections({ sections, data, preview, selected, onSelect }: {
  sections: Section[]; data: StoreData; preview?: boolean; selected?: string | null; onSelect?: (id: string) => void;
}) {
  return (
    <>
      {sections.filter((s) => !s.hidden && s.type !== "announcement").map((s) => (
        <div key={s.id} data-section={s.type} data-sid={preview ? s.id : undefined}
          className={preview ? "sf-sec-wrap" + (selected === s.id ? " is-selected" : "") : undefined}
          onClick={preview && onSelect ? (e) => { e.preventDefault(); onSelect(s.id); } : undefined}>
          <SectionView s={s} data={data} preview={preview} />
        </div>
      ))}
    </>
  );
}

function SectionView({ s, data, preview }: { s: Section; data: StoreData; preview?: boolean }) {
  const layout = useLayout();
  const st = s.settings;
  const base = `/shop/${data.store.slug}`;
  const L = preview ? PreviewLink : Link;
  const live = data.products.filter((p) => p.status === "active");

  switch (s.type) {
    case "hero":
      return <Hero kind={layout.hero} st={st} data={data} live={live} base={base} preview={preview} />;
    case "featured": {
      const col = data.collections.find((c) => c.id === st.collection);
      const list = (col ? live.filter((p) => p.collectionIds.includes(col.id)) : live).slice(0, 8);
      return (
        <section className="sf-section sf-featured">
          <div className="sf-sec-head">
            <h2 className="sf-h">{st.title}</h2>
            <L href={`${base}/collections/${col?.handle ?? "all"}`} className="sf-more">View all</L>
          </div>
          {list.length === 0
            ? preview
              ? (
                <>
                  <div className="sf-grid feat" data-cols={st.columns} aria-hidden>
                    {[0, 1, 2, 3].slice(0, Number(st.columns) || 4).map((i) => (
                      <div key={i} className="sf-card sf-ghost">
                        <div className="sf-card-im" />
                        <div className="sf-card-info"><div className="sf-card-t">Your product</div><div className="sf-card-p">R0,00</div></div>
                      </div>
                    ))}
                  </div>
                  <p className="sf-ghost-note">Products you set to Active fill this grid.</p>
                </>
              )
              : <p className="sf-empty">New products are on the way.</p>
            : <div className="sf-grid feat" data-cols={st.columns}>{list.map((p) => <ProductCard key={p.id} p={p} base={base} preview={preview} />)}</div>}
        </section>
      );
    }
    case "collections":
      if (data.collections.length === 0) return preview ? <section className="sf-section"><p className="sf-empty">Create a collection to show tiles here.</p></section> : null;
      return (
        <section className="sf-section sf-cols">
          <div className="sf-sec-head"><h2 className="sf-h">{st.title}</h2></div>
          <div className="sf-tiles">
            {data.collections.map((c) => (
              <L key={c.id} href={`${base}/collections/${c.handle}`} className="sf-tile">
                <img src={small(c.image)} alt="" />
                <span>{c.title}{layout.tiles === "banners" && <em> Shop now</em>}</span>
              </L>
            ))}
          </div>
        </section>
      );
    case "image_text":
      return (
        <section className={`sf-story ${st.side === "right" ? "flip" : ""}`}>
          <div className="sf-story-media"><img src={st.image} alt="" /></div>
          <div className="sf-story-copy"><h2 className="sf-h">{st.heading}</h2><p>{st.body}</p></div>
        </section>
      );
    case "reviews": {
      const quotes = [["q1", "a1"], ["q2", "a2"]].filter(([q]) => st[q]);
      if (layout.quotes === "marquee" && quotes.length) {
        return (
          <section className="sf-section sf-quotes marquee">
            <h2 className="sf-h">{st.title}</h2>
            <div className="sr-only">
              {quotes.map(([q, a]) => <figure key={q}><blockquote>{st[q]}</blockquote><figcaption>{st[a]}</figcaption></figure>)}
            </div>
            <div className="sf-quote-track" aria-hidden>
              {[0, 1, 2, 3].flatMap((n) => quotes.map(([q, a]) => (
                <figure key={`${n}${q}`}><blockquote>{st[q]}</blockquote><figcaption>{st[a]}</figcaption></figure>
              )))}
            </div>
          </section>
        );
      }
      return (
        <section className="sf-section sf-quotes">
          <h2 className="sf-h">{st.title}</h2>
          <div className="sf-quote-row">
            {quotes.map(([q, a]) => (
              <figure key={q}><blockquote>{st[q]}</blockquote><figcaption>{st[a]}</figcaption></figure>
            ))}
          </div>
        </section>
      );
    }
    case "newsletter":
      return <Newsletter heading={st.heading} sub={st.sub} preview={preview} />;
    default:
      return null;
  }
}

function Hero({ kind, st, data, live, base, preview }: {
  kind: ThemeLayout["hero"]; st: Record<string, string>; data: StoreData; live: Product[]; base: string; preview?: boolean;
}) {
  const L = preview ? PreviewLink : Link;
  const cta = st.button ? <L href={`${base}/collections/all`} className="sf-btn">{st.button}</L> : null;
  // extra pictures for the collage and the strip: the store's own products first
  const pics = [...live.map((p) => p.image), ...IMAGE_CHOICES.map((i) => i.value)].filter((src) => src !== st.image);

  switch (kind) {
    case "editorial":
      return (
        <section className="sf-hero editorial">
          <div className="sf-hero-top">
            <h1 className="sf-h">{st.heading}</h1>
            <div className="sf-hero-aside">{st.sub && <p>{st.sub}</p>}{cta}</div>
          </div>
          <div className="sf-hero-media"><img src={st.image} alt="" /></div>
        </section>
      );
    case "card":
      return (
        <section className="sf-hero card">
          <div className="sf-hero-media"><img src={st.image} alt="" /></div>
          <div className="sf-hero-copy">
            <span className="sf-eyebrow">{data.store.name}</span>
            <h1 className="sf-h">{st.heading}</h1>
            {st.sub && <p>{st.sub}</p>}
            {cta}
          </div>
        </section>
      );
    case "type": {
      const strip = [st.image, ...pics].slice(0, 6);
      return (
        <section className="sf-hero type">
          <div className="sf-hero-copy">
            <span className="sf-eyebrow">{data.store.tagline || data.store.name}</span>
            <h1 className="sf-h">{st.heading}</h1>
            {st.sub && <p>{st.sub}</p>}
            {cta}
          </div>
          <div className="sf-strip" aria-hidden>
            <div className="sf-strip-track">
              {[...strip, ...strip].map((src, i) => <img key={i} src={small(src)} alt="" />)}
            </div>
          </div>
        </section>
      );
    }
    case "collage":
      return (
        <section className="sf-hero collage">
          <div className="sf-hero-copy">
            <h1 className="sf-h">{st.heading}</h1>
            {st.sub && <p>{st.sub}</p>}
            {cta}
          </div>
          <div className="sf-collage" aria-hidden>
            <img src={st.image} alt="" />
            <img src={small(pics[0])} alt="" />
            <img src={small(pics[1])} alt="" />
          </div>
        </section>
      );
    default:
      return (
        <section className={`sf-hero ${kind === "full" ? "full" : "split"}`}>
          <div className="sf-hero-copy">
            <h1 className="sf-h">{st.heading}</h1>
            {st.sub && <p>{st.sub}</p>}
            {cta}
          </div>
          <div className="sf-hero-media"><img src={st.image} alt="" /></div>
        </section>
      );
  }
}

function Newsletter({ heading, sub, preview }: { heading: string; sub: string; preview?: boolean }) {
  const [done, setDone] = useState(false);
  return (
    <section className="sf-news">
      <div className="sf-news-copy">
        <h2 className="sf-h">{heading}</h2>
        <p>{sub}</p>
      </div>
      {done ? <p className="sf-news-ok" role="status">You&apos;re on the list. Check your inbox to confirm.</p> : preview ? (
        // previews can sit inside other forms (the store builder), so no <form> here
        <div className="sf-news-form">
          <input type="email" placeholder="you@example.com" disabled aria-label="Email address" />
          <button className="sf-btn" type="button" disabled>Sign up</button>
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); setDone(true); }}>
          <label className="sr-only" htmlFor="nl-email">Email address</label>
          <input id="nl-email" type="email" required placeholder="you@example.com" />
          <button className="sf-btn" type="submit">Sign up</button>
        </form>
      )}
    </section>
  );
}

export function ProductCard({ p, base, preview }: { p: Product; base: string; preview?: boolean }) {
  const L = preview ? PreviewLink : Link;
  const stock = productStock(p);
  const from = p.variants.some((v) => v.priceCents !== productPrice(p));
  const compare = p.variants[0].compareAtCents;
  return (
    <L href={`${base}/products/${p.handle}`} className="sf-card">
      <div className="sf-card-im">
        <img src={small(p.image)} alt={p.title} loading="lazy" />
        {stock === 0 && <span className="sf-tag">Sold out</span>}
        {stock > 0 && compare && <span className="sf-tag sale">Sale</span>}
      </div>
      <div className="sf-card-info">
        <div className="sf-card-t">{p.title}</div>
        <div className="sf-card-p">
          {from && "From "}{money(productPrice(p))}
          {compare && <s>{money(compare)}</s>}
        </div>
      </div>
      <span className="sf-card-cta" aria-hidden>{stock === 0 ? "See details" : "View product"}</span>
    </L>
  );
}

export function StoreFooter({ store, data, preview }: { store: Store; data?: StoreData; preview?: boolean }) {
  const layout = useLayout();
  const base = `/shop/${store.slug}`;
  const L = preview ? PreviewLink : Link;
  const where = store.city ? `${store.city}, South Africa` : "South Africa";

  return (
    <>
      <footer className="sf-footer">
        {layout.footer === "columns" ? (
          <div className="sf-foot-cols">
            <div>
              <div className="sf-logo">{store.name}</div>
              <p>{store.tagline}</p>
            </div>
            <div>
              <h3>Shop</h3>
              <L href={`${base}/collections/all`}>All products</L>
              {data?.collections.slice(0, 3).map((c) => <L key={c.id} href={`${base}/collections/${c.handle}`}>{c.title}</L>)}
            </div>
            <div>
              <h3>Buying here</h3>
              <span>Prices include VAT</span>
              <span>Payments by PayFast</span>
              <span>{where}</span>
            </div>
          </div>
        ) : (
          <div className="sf-foot-row">
            <div>
              <div className="sf-logo">{store.name}</div>
              <p>{store.tagline}</p>
            </div>
            <div className="sf-foot-meta">
              <span>{where}</span>
              <span>Prices include VAT. Payments by PayFast.</span>
            </div>
          </div>
        )}
        {layout.footer === "wordmark" && <div className="sf-wordmark" aria-hidden style={{ ["--n" as string]: Math.max(6, store.name.length) }}>{store.name}</div>}
        <div className="sf-foot-base">
          <span>© {store.name}</span>
          <a href="/" className="sf-powered">Powered by Mirai-Stitch</a>
        </div>
      </footer>
      {layout.mobileBar && (
        <div className="sf-mbar">
          <L href={`${base}/collections/all`} className="sf-btn">Shop all products</L>
        </div>
      )}
    </>
  );
}
