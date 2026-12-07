import type { Metadata } from "next";
import { buildSeed } from "@/lib/demo/seed";
import { ShopShell } from "./shell";

/**
 * Metadata comes from the server so each store's pages are titled with the
 * store's own name, not the platform's. In demo mode that's the seed; in
 * production it's the published store record for the resolved domain.
 */
export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const store = buildSeed().stores.find((s) => s.slug === params.slug);
  if (!store) return { title: "Store not found" };
  return {
    title: { default: `${store.name}: ${store.tagline}`, template: `%s | ${store.name}` },
    description: store.tagline,
    alternates: { canonical: `https://${store.domain.subdomain}.miraistitch.co.za/` },
    openGraph: { siteName: store.name, type: "website" },
    robots: { index: false }, // demo data must not be indexed
  };
}

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return <ShopShell>{children}</ShopShell>;
}
