"use client";

import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";
import { Icon } from "@/components/demo/Icon";
import { StoreFooter, StoreFrame, StoreHeader, type StoreData } from "@/components/storefront/Sections";
import { money } from "@/lib/demo/format";
import { cartView, storeBySlug, useActions, useDemo } from "@/lib/demo/store";
import type { Theme } from "@/lib/demo/types";

type ShopCtx = { data: StoreData; theme: Theme; openCart: () => void };
const Ctx = createContext<ShopCtx | null>(null);
export const useShop = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("useShop outside ShopShell");
  return c;
};

export function ShopShell({ children }: { children: React.ReactNode }) {
  const { slug } = useParams<{ slug: string }>();
  const { state, ready } = useDemo();
  const path = usePathname();
  const [cartOpen, setCartOpen] = useState(false);
  const store = storeBySlug(state, slug);

  useEffect(() => setCartOpen(false), [path]);

  if (!store) {
    if (!ready) return <div className="sf" aria-busy="true" style={{ minHeight: "100vh" }} />;
    return (
      <div className="sf-404">
        <h1>This store doesn&apos;t exist</h1>
        <p>Check the address for a typo. If you followed a link, the store may have moved to its own domain.</p>
      </div>
    );
  }

  const theme = state.themes.find((t) => t.storeId === store.id)!;
  const data: StoreData = {
    store,
    products: state.products.filter((p) => p.storeId === store.id),
    collections: state.collections.filter((c) => c.storeId === store.id),
  };
  const announcement = theme.published.sections.find((s) => s.type === "announcement" && !s.hidden)?.settings.text;
  const checkout = path.endsWith("/checkout");
  const count = cartView(state, store.id).count;

  return (
    <Ctx.Provider value={{ data, theme, openCart: () => setCartOpen(true) }}>
      <div className="sf-ribbon">
        Demo store with sample products. Checkout takes no payment.
        <Link href={`/app/stores/${store.id}`}>Open the merchant workspace</Link>
      </div>
      {store.status === "draft" && (
        <div className="sf-preview-bar"><Icon name="eye" size={16} /> Preview. This store isn&apos;t launched, so only its team can see it.</div>
      )}
      <StoreFrame tokens={theme.published.tokens}>
        {!checkout && <StoreHeader data={data} cartCount={count} onCart={() => setCartOpen(true)} announcement={announcement} />}
        <main id="main">{children}</main>
        {!checkout && <StoreFooter store={store} data={data} />}
        {cartOpen && <CartDrawer storeId={store.id} slug={store.slug} onClose={() => setCartOpen(false)} />}
      </StoreFrame>
    </Ctx.Provider>
  );
}

function CartDrawer({ storeId, slug, onClose }: { storeId: string; slug: string; onClose: () => void }) {
  const { state } = useDemo();
  const { setQty } = useActions();
  const router = useRouter();
  const cart = cartView(state, storeId);

  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [onClose]);

  return (
    <>
      <div className="sf-drawer-scrim" onClick={onClose} />
      <aside className="sf-drawer" role="dialog" aria-modal="true" aria-label="Your cart">
        <header><h2 className="sf-h">Your cart</h2><button className="sf-x" onClick={onClose} aria-label="Close cart"><Icon name="x" /></button></header>
        {cart.lines.length === 0 ? (
          <div className="sf-drawer-empty">
            <p>Your cart is empty.</p>
            <button className="sf-btn" onClick={() => { onClose(); router.push(`/shop/${slug}/collections/all`); }}>Browse products</button>
          </div>
        ) : (
          <>
            <ul className="sf-lines">
              {cart.lines.map((l) => (
                <li key={l.variantId} className="sf-line">
                  <img src={l.product.image.replace("-1200", "-640")} alt="" />
                  <div>
                    <div className="t">{l.product.title}</div>
                    {l.variant.title !== "Default" && <div className="v">{l.variant.title}</div>}
                    <div className="sf-qty" role="group" aria-label={`Quantity of ${l.product.title}`}>
                      <button onClick={() => setQty(storeId, l.variantId, l.qty - 1)} aria-label="One fewer">−</button>
                      <span aria-live="polite">{l.qty}</span>
                      <button onClick={() => setQty(storeId, l.variantId, l.qty + 1)} disabled={l.qty >= l.variant.stock} aria-label="One more">+</button>
                    </div>
                    {l.qty >= l.variant.stock && <div className="v" style={{ marginTop: 6 }}>That&apos;s all we have.</div>}
                  </div>
                  <div>
                    <div className="p">{money(l.lineCents)}</div>
                    <button className="rm" onClick={() => setQty(storeId, l.variantId, 0)}>Remove</button>
                  </div>
                </li>
              ))}
            </ul>
            <footer>
              <div className="sf-sum"><span>Subtotal</span><strong>{money(cart.subtotalCents)}</strong></div>
              <p className="sf-note">{cart.subtotalCents >= 100000 ? "Free door-to-door delivery on this order." : `Add ${money(100000 - cart.subtotalCents)} more for free delivery.`} VAT included.</p>
              <Link className="sf-btn accent" href={`/shop/${slug}/checkout`}>Check out</Link>
            </footer>
          </>
        )}
      </aside>
    </>
  );
}
