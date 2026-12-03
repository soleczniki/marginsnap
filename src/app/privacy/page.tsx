import type { Metadata } from "next";
import { LegalShell } from "@/components/LegalShell";

export const metadata: Metadata = {
  title: "Privacy Policy | MarginSnap",
  description:
    "How MarginSnap collects, uses and protects your data, including your Etsy shop data, cookies, retention and your rights under GDPR and CCPA.",
  alternates: { canonical: "https://www.marginsnap.app/privacy" },
};

// Sourced from MarginSnap_Privacy_Policy_DRAFT.md — keep the two in sync, or
// better, delete the standalone .md once this page is the source of truth.
//
// 2026-09-24 (Bogdan's request) — draft banner removed and PublicNav added
// up top (this page previously had no header at all). See PublicNav.tsx.
// 2026-10-28: the frame (menu, footer, feedback button) now comes from
// LegalShell.tsx, which picks the signed-in or public menu.
export default function PrivacyPolicy() {
  return (
    <>
      <LegalShell>
      <h1>MarginSnap Privacy Policy</h1>
      <p><em>Last updated: November 29, 2026</em></p>
      <p>
        MarginSnap is operated by <strong>Lenis res, MB</strong>, a company
        registered in Lithuania (company code 302896460), registered address Antakalnio g. 17,
        Vilnius, Lithuania, &ldquo;we,&rdquo; &ldquo;us.&rdquo; Contact:{" "}
        <a href="mailto:hello@marginsnap.app">hello@marginsnap.app</a>.
      </p>

      <h2>1. What we collect</h2>
      <p>Your account email (magic-link sign-in, no password stored). If you join the waiting list, the email you give there, used only to tell you when a spot opens. Your Etsy shop&rsquo;s OAuth tokens, encrypted at rest. Your shop&rsquo;s listing titles/SKUs and order history (dates, items, amounts and Etsy fees), synced from Etsy. We do not store your buyers&rsquo; names, email addresses or shipping addresses. The cost-of-goods figures you enter yourself. Billing status from Stripe (never your card number). Standard server logs. If you accept analytics cookies on our website, Google Analytics also records which pages you visit, roughly where you are (country/city level), and what device and browser you use.</p>

      <h2>2. Why we use it</h2>
      <p>Only to run MarginSnap for you — sync and display your profit data, process your subscription, and support you if you ask. We never sell your data or use it to train any model.</p>

      <h2>3. Who else sees it</h2>
      <p>Etsy, Inc. (source of your data), Stripe (billing), Vercel Inc. (hosting), Supabase (database), Resend (sends the magic-link sign-in emails), and Google (Google Analytics, only if you accept analytics cookies). No advertisers, no data brokers.</p>

      <h2>4. Storage and retention</h2>
      <p>Kept while your account is active. Disconnecting your shop stops new syncing immediately. Deleting your account removes your data within 30 days, except billing records we must keep by law.</p>

      <h2>5. Your rights</h2>
      <p>Access, correct, delete, or export your data at any time; object to or restrict its use; withdraw the Etsy connection whenever you choose. GDPR/UK GDPR and CCPA/CPRA rights apply where relevant.</p>

      <h2>6. Deleting your account</h2>
      <p>From Settings, or by emailing hello@marginsnap.app — revokes our Etsy access and deletes your stored shop data permanently, other than required billing records.</p>

      <h2>7. Children</h2>
      <p>MarginSnap is a business tool, not directed at anyone under 18.</p>

      <h2>8. Changes</h2>
      <p>Active users are notified by email before a material change takes effect.</p>

      <h2>9. Cookies and analytics</h2>
      <p>We use essential cookies to keep you signed in. We use Google Analytics to count visits and see which pages are useful, but only if you press Accept in the cookie banner; nothing from Google loads before that. You can change your choice at any time with the &ldquo;Cookie settings&rdquo; link in the footer. Analytics data is used only to improve MarginSnap and is not used for advertising. Google may process it outside the EU under its standard safeguards.</p>

      <h2>10. Contact</h2>
      <p>Lenis res, MB - Antakalnio g. 17, Vilnius, Lithuania · <a href="mailto:hello@marginsnap.app">hello@marginsnap.app</a></p>
      </LegalShell>
    </>
  );
}
