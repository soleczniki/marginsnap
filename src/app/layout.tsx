import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Analytics } from "@/components/Analytics";

// Site-wide metadata (rewritten 2026-12-03 for search). Every public page sets
// its own full title (they already end with "| MarginSnap"), description,
// canonical and Open Graph block, so there is deliberately no title template
// here. metadataBase lets relative URLs (images, canonicals) resolve to the
// real domain. The homepage's own title, description and canonical live in
// src/app/page.tsx.
export const metadata: Metadata = {
  metadataBase: new URL("https://www.marginsnap.app"),
  title: "MarginSnap: Etsy Profit Tracker, See Real Profit Per Order",
  description:
    "Etsy profit tracker that connects to your shop and shows real profit per order and product after fees, shipping and materials. 30-day free trial, no card.",
  applicationName: "MarginSnap",
  manifest: "/manifest.json",
  openGraph: {
    siteName: "MarginSnap",
    type: "website",
    locale: "en_US",
  },
  // The share image comes from src/app/opengraph-image.png and
  // src/app/twitter-image.png (Next picks them up for every page, so pages
  // that set their own openGraph block still get it).
  twitter: {
    card: "summary_large_image",
  },
  robots: { index: true, follow: true },
  // Pinterest domain claim for marginsnap.app
  other: { "p:domain_verify": "044abd22cfd08c132a169d91bce177b5" },
  // Browser tab icon (2026-09-17 — was showing the default globe since
  // nothing here ever pointed the browser at one). favicon.ico under
  // src/app/ is picked up automatically by Next's App Router for the
  // classic /favicon.ico request; the entries below cover the modern
  // <link rel="icon"> path and the iOS home-screen icon. All three are
  // just resized copies of the same public/icons/icon-512.png the PWA
  // manifest already used — no new artwork, just finally wired up.
  icons: {
    icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#2f6f4e",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Analytics />
        <script
          // Registers the app-shell service worker (public/sw.js) — see that
          // file's header for what it does and doesn't cache.
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', () => {
                  navigator.serviceWorker.register('/sw.js').catch(() => {});
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
