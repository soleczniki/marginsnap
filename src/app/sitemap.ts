import type { MetadataRoute } from "next";

// Public pages only (2026-11-29). The app itself (dashboard, admin, API) is
// behind sign-in and deliberately not listed.
export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://www.marginsnap.app";
  return [
    { url: `${base}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/etsy-fee-calculator`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/etsy-seller-fees`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/terms`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
