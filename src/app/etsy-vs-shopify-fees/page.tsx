import type { Metadata } from "next";
import { PublicNav } from "@/components/PublicNav";
import { Footer } from "@/components/Footer";
import { FEES_CHECKED, FEES_YEAR, LISTING_FEE_USD, REGIONS, TRANSACTION_RATE, exampleOrder } from "@/lib/etsyFees";

// Etsy vs Shopify fees (2026-12-03). Targets "etsy vs shopify fees", "shopify
// vs etsy fees" and "etsy fees vs shopify". Etsy numbers come from
// src/lib/etsyFees.ts. Shopify numbers were read from shopify.com/pricing in
// December 2026 (Basic plan): 39 USD/month monthly or 29 USD/month billed
// yearly, online card rates from 2.9% + 30 cents, and a 2% third-party gateway
// fee on Basic. Re-check them when the monthly Etsy fee check runs; the page
// states the Shopify check date in its text.

const SHOPIFY_CHECKED = "December 2026";
const SHOPIFY_MONTHLY = 39;
const SHOPIFY_YEARLY = 29;
const SHOPIFY_CARD_PCT = 2.9;
const SHOPIFY_CARD_FIXED = 0.3;
const SHOPIFY_THIRD_PARTY_PCT = 2;

const title = `Etsy vs Shopify Fees ${FEES_YEAR}: Cost Per Order | MarginSnap`;
const description = `Etsy vs Shopify fees on the same order: Etsy's ${TRANSACTION_RATE}% transaction fee and listing fee against Shopify's monthly plan and card rates, with a break-even point.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "https://www.marginsnap.app/etsy-vs-shopify-fees" },
  openGraph: {
    title: `Etsy vs Shopify Fees ${FEES_YEAR}`,
    description: "What each platform charges per order, and the monthly order count where Shopify becomes cheaper.",
    url: "https://www.marginsnap.app/etsy-vs-shopify-fees",
    type: "article",
    images: ["/opengraph-image.png"],
  },
};

const th: React.CSSProperties = { textAlign: "left", padding: "8px 10px", borderBottom: "1px solid var(--line)" };
const td: React.CSSProperties = { padding: "8px 10px", borderBottom: "1px solid var(--line)", verticalAlign: "top" };
const h2: React.CSSProperties = { marginTop: 40, fontSize: "1.35rem" };

const r2 = (n: number) => Math.round(n * 100) / 100;

export default function EtsyVsShopifyFeesPage() {
  const us = REGIONS.us;
  const ex = exampleOrder(50, 5, 15, 5);
  const total = ex.total;
  const etsyPerOrder = ex.fees;
  const shopifyCard = r2((total * SHOPIFY_CARD_PCT) / 100 + SHOPIFY_CARD_FIXED);
  const shopifyThirdParty = r2((total * (SHOPIFY_CARD_PCT + SHOPIFY_THIRD_PARTY_PCT)) / 100 + SHOPIFY_CARD_FIXED);
  const gap = etsyPerOrder - shopifyCard;
  const breakEvenMonthly = Math.ceil(SHOPIFY_MONTHLY / gap);
  const breakEvenYearly = Math.ceil(SHOPIFY_YEARLY / gap);

  const volumes = [10, 25, 50, 100, 250];

  const faq: { q: string; a: string }[] = [
    {
      q: "Is Shopify cheaper than Etsy?",
      a: `Per order, yes once you sell enough: on a ${total.toFixed(2)} USD order Etsy's fees are ${etsyPerOrder.toFixed(2)} USD while Shopify's card fees are ${shopifyCard.toFixed(2)} USD, but Shopify also charges a monthly plan fee (${SHOPIFY_MONTHLY} USD on monthly billing, ${SHOPIFY_YEARLY} USD billed yearly for Basic). On these numbers Shopify's total cost drops below Etsy's at about ${breakEvenMonthly} orders a month, or ${breakEvenYearly} on yearly billing. That compares fees only, not the buyers each platform brings you.`,
    },
    {
      q: "Does Shopify charge a transaction fee on every sale?",
      a: `Shopify charges card processing (from ${SHOPIFY_CARD_PCT}% + 30 cents on Basic). If you use a payment gateway other than Shopify Payments, it adds a ${SHOPIFY_THIRD_PARTY_PCT}% third-party fee on Basic. Its pricing page shows no listing fee.`,
    },
    {
      q: "What does Etsy charge that Shopify does not?",
      a: `Etsy charges a ${LISTING_FEE_USD.toFixed(2)} USD listing fee, a ${TRANSACTION_RATE}% transaction fee on the item price plus shipping, and payment processing of ${us.pp}% + ${us.fixed.toFixed(2)} USD in the United States. Offsite Ads fees apply on top for orders that come from those ads.`,
    },
    {
      q: "Which brings in more customers, Etsy or Shopify?",
      a: "Etsy gives you access to a marketplace of buyers who are already searching, which is what its fees pay for. A Shopify store starts with no traffic, so you pay for it through ads, social media or search. The fee comparison on this page does not include that cost.",
    },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <>
      <PublicNav navId="shopify-nav-toggle" />
      <main style={{ maxWidth: 860, margin: "0 auto", padding: "36px 24px 72px", lineHeight: 1.6 }}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

        <h1 style={{ fontSize: "1.9rem", marginBottom: 8 }}>Etsy vs Shopify fees in {FEES_YEAR}</h1>
        <p style={{ color: "var(--muted)", marginTop: 0 }}>
          What each platform charges per order, and the number of monthly orders where Shopify becomes cheaper. Etsy
          figures from Etsy&rsquo;s own policies, last checked {FEES_CHECKED}. Shopify figures from Shopify&rsquo;s
          pricing page (Basic plan), last checked {SHOPIFY_CHECKED}.
        </p>

        <section className="card" style={{ background: "var(--accent-soft)" }}>
          <p style={{ margin: 0 }}>
            <strong>The short version:</strong> Etsy charges per sale and per listing, with no monthly fee. Shopify
            charges a monthly plan plus card processing. On a {total.toFixed(2)} USD order Etsy costs{" "}
            {etsyPerOrder.toFixed(2)} USD in fees and Shopify costs {shopifyCard.toFixed(2)} USD, so Shopify&rsquo;s plan
            fee is paid back at roughly {breakEvenMonthly} orders a month. Fees are only half the story: Etsy also
            brings you buyers.
          </p>
        </section>

        <h2 style={h2}>The fees side by side</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.92rem" }}>
            <thead>
              <tr>
                <th style={th}>Fee</th>
                <th style={th}>Etsy (US seller)</th>
                <th style={th}>Shopify Basic</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={td}>Monthly plan</td>
                <td style={td}>None</td>
                <td style={td}>
                  {SHOPIFY_MONTHLY} USD, or {SHOPIFY_YEARLY} USD a month billed yearly
                </td>
              </tr>
              <tr>
                <td style={td}>Listing fee</td>
                <td style={td}>{LISTING_FEE_USD.toFixed(2)} USD per listing</td>
                <td style={td}>None shown on the pricing page</td>
              </tr>
              <tr>
                <td style={td}>Sales commission</td>
                <td style={td}>{TRANSACTION_RATE}% of item price + shipping</td>
                <td style={td}>None</td>
              </tr>
              <tr>
                <td style={td}>Card processing</td>
                <td style={td}>
                  {us.pp}% + {us.fixed.toFixed(2)} USD
                </td>
                <td style={td}>
                  From {SHOPIFY_CARD_PCT}% + {Math.round(SHOPIFY_CARD_FIXED * 100)} cents with Shopify Payments
                </td>
              </tr>
              <tr>
                <td style={td}>Outside payment provider</td>
                <td style={td}>Not available: Etsy Payments is used</td>
                <td style={td}>Extra {SHOPIFY_THIRD_PARTY_PCT}% on Basic</td>
              </tr>
              <tr>
                <td style={td}>Advertising</td>
                <td style={td}>Offsite Ads 15% or 12% of ad orders</td>
                <td style={td}>You pay for your own ads</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2 style={h2}>One order, both ways</h2>
        <p>
          A {total.toFixed(2)} USD order (a 50 USD item plus 5 USD shipping), no ads, no sales tax.
        </p>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.92rem" }}>
            <tbody>
              <tr>
                <td style={td}>Etsy fees: transaction + processing + listing</td>
                <td style={td}>{etsyPerOrder.toFixed(2)} USD</td>
              </tr>
              <tr>
                <td style={td}>
                  Shopify card fee ({SHOPIFY_CARD_PCT}% + {SHOPIFY_CARD_FIXED.toFixed(2)})
                </td>
                <td style={td}>{shopifyCard.toFixed(2)} USD</td>
              </tr>
              <tr>
                <td style={td}>
                  Shopify card fee through a third-party gateway ({SHOPIFY_CARD_PCT + SHOPIFY_THIRD_PARTY_PCT}% +{" "}
                  {SHOPIFY_CARD_FIXED.toFixed(2)})
                </td>
                <td style={td}>{shopifyThirdParty.toFixed(2)} USD</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2 style={h2}>Where Shopify&rsquo;s plan fee pays for itself</h2>
        <p>
          Total fees per month at different order volumes, using the same {total.toFixed(2)} USD order. Shopify includes
          the monthly plan on monthly billing; Etsy has none.
        </p>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.92rem" }}>
            <thead>
              <tr>
                <th style={th}>Orders a month</th>
                <th style={th}>Etsy fees</th>
                <th style={th}>Shopify fees (monthly plan)</th>
              </tr>
            </thead>
            <tbody>
              {volumes.map((n) => (
                <tr key={n}>
                  <td style={td}>{n}</td>
                  <td style={td}>{r2(n * etsyPerOrder).toFixed(2)} USD</td>
                  <td style={td}>{r2(SHOPIFY_MONTHLY + n * shopifyCard).toFixed(2)} USD</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          Break-even is about {breakEvenMonthly} orders a month on monthly billing and {breakEvenYearly} on yearly
          billing. This counts fees only. It leaves out your domain, theme, apps and the cost of getting buyers to a store
          that has none yet, which is the part Etsy&rsquo;s fees are paying for.
        </p>

        <section className="card" style={{ marginTop: 28, background: "var(--accent-soft)" }}>
          <h2 style={{ marginTop: 0, fontSize: "1.2rem" }}>Know what each Etsy order really earns</h2>
          <p style={{ margin: "0 0 14px" }}>
            Before comparing platforms, see your real profit per order on Etsy. MarginSnap connects to your shop
            read-only, pulls in every order and fee, and shows profit per order and per listing. 30-day free trial, no
            card needed.
          </p>
          <a href="/#start" className="button-accent">
            Start your free trial
          </a>
        </section>

        <h2 style={h2}>Common questions</h2>
        {faq.map((f) => (
          <div key={f.q}>
            <h3 style={{ fontSize: "1.05rem", marginBottom: 4 }}>{f.q}</h3>
            <p style={{ marginTop: 0 }}>{f.a}</p>
          </div>
        ))}
        <p style={{ color: "var(--muted)", fontSize: "0.85rem", marginTop: 28 }}>
          This comparison is a free estimate from MarginSnap based on each platform&rsquo;s published pricing, last
          checked {SHOPIFY_CHECKED}. It is not an official Etsy or Shopify page, and prices change. See also the{" "}
          <a href="/etsy-seller-fees">Etsy seller fees guide</a>, the <a href="/etsy-vs-ebay-fees">Etsy vs eBay fees</a>{" "}
          comparison and the <a href="/etsy-profit-calculator">Etsy profit calculator</a>.
        </p>
      </main>
      <Footer />
    </>
  );
}
