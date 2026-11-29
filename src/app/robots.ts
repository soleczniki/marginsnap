import type { MetadataRoute } from "next";

// Keeps crawlers out of the signed-in app and API, and points them at the
// sitemap (2026-11-29).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/dashboard", "/admin", "/auth/"] },
    sitemap: "https://www.marginsnap.app/sitemap.xml",
  };
}
