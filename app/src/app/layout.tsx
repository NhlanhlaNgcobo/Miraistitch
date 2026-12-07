import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mirai-Stitch: your own online store, built in South Africa",
  description:
    "Open an online store on your own domain, take card and EFT payments, and ship with local couriers. One workspace for products, orders and customers.",
};

export const viewport: Viewport = { themeColor: "#f6f3ee" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-ZA">
      <head>
        <link rel="preload" href="/fonts/Cormorant-600-latin.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/fonts/HankenGrotesk-400-latin.woff2" as="font" type="font/woff2" crossOrigin="" />
      </head>
      <body>{children}</body>
    </html>
  );
}
