import type { Metadata } from "next";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { LandingPage } from "@/components/LandingPage";

// Root route. Previously this was a client component that always rendered
// the sign-in form, with no session check at all — so a signed-in visitor
// landing on "/" (e.g. a bookmark, or just typing the bare domain) saw the
// login screen again instead of going straight to /dashboard (backlog item,
// 2026-09-16). Fixed the same way dashboard/page.tsx already redirects a
// signed-out visitor the other way: check the session here, server-side,
// before rendering anything.
//
// 2026-09-17: a signed-out visitor now sees the real marketing site
// (LandingPage.tsx) instead of just the bare sign-in form — the sign-in
// form itself lives inside it (same component, SignInForm.tsx, unchanged
// mechanics) as the page's actual signup/sign-in mechanism.
//
// 2026-12-03: homepage title, description, canonical, Open Graph block and
// structured data (Organization, WebSite, SoftwareApplication) added for
// search. Facts in here must match the landing page: one plan at 9.99 USD a
// month plus VAT where applicable, 30-day free trial, no card.

const TITLE = "MarginSnap: Etsy Profit Tracker, See Real Profit Per Order";
const DESCRIPTION =
  "Etsy profit tracker that connects to your shop and shows real profit per order and product after fees, shipping and materials. 30-day free trial, no card.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "https://www.marginsnap.app/" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://www.marginsnap.app/",
    siteName: "MarginSnap",
    type: "website",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://www.marginsnap.app/#organization",
      name: "MarginSnap",
      url: "https://www.marginsnap.app/",
      logo: "https://www.marginsnap.app/icons/icon-512.png",
      email: "hello@marginsnap.app",
    },
    {
      "@type": "WebSite",
      "@id": "https://www.marginsnap.app/#website",
      url: "https://www.marginsnap.app/",
      name: "MarginSnap",
      publisher: { "@id": "https://www.marginsnap.app/#organization" },
    },
    {
      "@type": "SoftwareApplication",
      "@id": "https://www.marginsnap.app/#app",
      name: "MarginSnap",
      url: "https://www.marginsnap.app/",
      description: DESCRIPTION,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      publisher: { "@id": "https://www.marginsnap.app/#organization" },
      offers: {
        "@type": "Offer",
        price: "9.99",
        priceCurrency: "USD",
        description: "One plan, billed monthly, plus VAT where applicable. 30-day free trial, no card required.",
      },
    },
  ],
};

export default async function Home() {
  const session = await getServerSession(authOptions);
  if (session?.user?.id) redirect("/dashboard");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <LandingPage />
    </>
  );
}
