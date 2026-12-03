import type { Metadata } from "next";
import { PublicNav } from "@/components/PublicNav";
import { Footer } from "@/components/Footer";
import {
  FEES_CHECKED,
  FEES_YEAR,
  OFFSITE_CAP,
  OFFSITE_RATE,
  OFFSITE_RATE_LOW,
  OFFSITE_THRESHOLD_USD,
  exampleOrder,
} from "@/lib/etsyFees";

// Etsy Offsite Ads fees explained (2026-12-03). Targets "etsy offsite ads
// fees", "etsy offsite ads fee" and "etsy offsite ads opt out". Numbers come
// from src/lib/etsyFees.ts (Etsy Fees & Payments Policy, re-checked monthly).

const title = `Etsy Offsite Ads Fees ${FEES_YEAR}: ${OFFSITE_RATE}% or ${OFFSITE_RATE_LOW}%, Cap and Opt-Out | MarginSnap`;
const description = `How Etsy Offsite Ads fees work in ${FEES_YEAR}: ${OFFSITE_RATE}% or ${OFFSITE_RATE_LOW}% of the order, the ${OFFSITE_CAP} USD cap, who can opt out, and what an ad order does to your profit.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "https://www.marginsnap.app/etsy-offsite-ads-fees" },
  openGraph: {
    title: `Etsy Offsite Ads Fees ${FEES_YEAR}`,
    description: "The Offsite Ads fee, the cap, the opt-out rule and a worked example of what an ad order does to your profit.",
    url: "https://www.marginsnap.app/etsy-offsite-ads-fees",
    type: "article",
  },
};

const td: React.CSSProperties = { padding: "8px 10px", borderBottom: "1px solid var(--line)", verticalAlign: "top" };
const h2: React.CSSProperties = { marginTop: 40, fontSize: "1.35rem" };

const r2 = (n: number) => Math.round(n * 100) / 100;

export default function EtsyOffsiteAdsFeesPage() {
  const ex = exampleOrder(50, 5, 15, 5);
  const adFeeHigh = r2((ex.total * OFFSITE_RATE) / 100);
  const adFeeLow = r2((ex.total * OFFSITE_RATE_LOW) / 100);
  const profitHigh = r2(ex.profit - adFeeHigh);
  const profitLow = r2(ex.profit - adFeeLow);
  const capOrderHigh = r2((OFFSITE_CAP * 100) / OFFSITE_RATE);
  const capOrderLow = r2((OFFSITE_CAP * 100) / OFFSITE_RATE_LOW);
  const threshold = OFFSITE_THRESHOLD_USD.toLocaleString("en-US");

  const faq: { q: string; a: string }[] = [
    {
      q: "How much are Etsy Offsite Ads fees?",
      a: `${OFFSITE_RATE}% of the order total when the order comes from an Offsite Ads click, or ${OFFSITE_RATE_LOW}% once your shop has passed ${threshold} USD of sales in the prior 365 days. The fee is capped at ${OFFSITE_CAP} USD per order.`,
    },
    {
      q: "Can I opt out of Etsy Offsite Ads?",
      a: `Shops that have not passed ${threshold} USD of sales in the prior 365 days can opt out. Once a shop reaches that level, Offsite Ads are required at ${OFFSITE_RATE_LOW}%, and that rate applies for the life of the shop.`,
    },
    {
      q: "How long does Etsy count an order as coming from an ad?",
      a: "Etsy attributes an order to Offsite Ads when the buyer clicked the ad and ordered from your shop within 30 days of the click.",
    },
    {
      q: "Do I pay Offsite Ads fees on top of the other Etsy fees?",
      a: "Yes. The Offsite Ads fee is charged in addition to the listing fee, transaction fee and payment processing fee, so an ad order can lose most of its margin.",
    },
    {
      q: "Do Offsite Ads fees apply to shipping?",
      a: "The fee is a percentage of the order total, which includes the shipping the buyer pays.",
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
      <PublicNav navId="offsite-nav-toggle" />
      <main style={{ maxWidth: 860, margin: "0 auto", padding: "36px 24px 72px", lineHeight: 1.6 }}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

        <h1 style={{ fontSize: "1.9rem", marginBottom: 8 }}>Etsy Offsite Ads fees in {FEES_YEAR}</h1>
        <p style={{ color: "var(--muted)", marginTop: 0 }}>
          What the Offsite Ads fee is, when it applies, who can opt out, and what an ad order does to your profit.
          Figures taken from Etsy&rsquo;s own Fees &amp; Payments Policy, last checked {FEES_CHECKED}.
        </p>

        <section className="card" style={{ background: "var(--accent-soft)" }}>
          <p style={{ margin: 0 }}>
            <strong>The short version:</strong> when a buyer clicks one of Etsy&rsquo;s ads on another site and orders
            from your shop within 30 days, Etsy charges {OFFSITE_RATE}% of that order, or {OFFSITE_RATE_LOW}% once your
            shop has passed {threshold} USD of sales in the past year. The fee is capped at {OFFSITE_CAP} USD per order
            and comes on top of every other fee.
          </p>
        </section>

        <h2 style={h2}>The rules</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.92rem" }}>
            <tbody>
              <tr>
                <td style={td}>Standard rate</td>
                <td style={td}>{OFFSITE_RATE}% of the order total</td>
              </tr>
              <tr>
                <td style={td}>Reduced rate</td>
                <td style={td}>
                  {OFFSITE_RATE_LOW}% once the shop has passed {threshold} USD of sales in the prior 365 days. Once
                  reached, it applies for the life of the shop
                </td>
              </tr>
              <tr>
                <td style={td}>Cap</td>
                <td style={td}>{OFFSITE_CAP} USD per attributed order</td>
              </tr>
              <tr>
                <td style={td}>Attribution window</td>
                <td style={td}>The buyer orders within 30 days of clicking the ad</td>
              </tr>
              <tr>
                <td style={td}>Opt-out</td>
                <td style={td}>Possible for shops under {threshold} USD of sales in the prior 365 days. Required above it</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2 style={h2}>What an ad order does to your profit</h2>
        <p>
          A US seller sells a 50 USD item with 5 USD shipping. The item costs 15 USD to make and the shipping label costs
          5 USD. Without ads the profit is {ex.profit.toFixed(2)} USD.
        </p>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.92rem" }}>
            <tbody>
              <tr>
                <td style={td}>Profit with no ad</td>
                <td style={td}>{ex.profit.toFixed(2)} USD</td>
              </tr>
              <tr>
                <td style={td}>
                  Offsite Ads fee at {OFFSITE_RATE}% of {ex.total.toFixed(2)}
                </td>
                <td style={td}>-{adFeeHigh.toFixed(2)} USD</td>
              </tr>
              <tr>
                <td style={{ ...td, fontWeight: 700 }}>Profit on the ad order at {OFFSITE_RATE}%</td>
                <td style={{ ...td, fontWeight: 700 }}>{profitHigh.toFixed(2)} USD</td>
              </tr>
              <tr>
                <td style={td}>
                  Offsite Ads fee at {OFFSITE_RATE_LOW}% of {ex.total.toFixed(2)}
                </td>
                <td style={td}>-{adFeeLow.toFixed(2)} USD</td>
              </tr>
              <tr>
                <td style={{ ...td, fontWeight: 700 }}>Profit on the ad order at {OFFSITE_RATE_LOW}%</td>
                <td style={{ ...td, fontWeight: 700 }}>{profitLow.toFixed(2)} USD</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          The {OFFSITE_CAP} USD cap only matters for big orders: at {OFFSITE_RATE}% it starts to bite on orders above{" "}
          {capOrderHigh.toFixed(2)} USD, and at {OFFSITE_RATE_LOW}% above {capOrderLow.toFixed(2)} USD. For ordinary
          Etsy items the fee is simply a percentage of every ad order.
        </p>

        <h2 style={h2}>Should you opt out?</h2>
        <p>
          If your shop is under {threshold} USD of sales in the past year you can choose. The useful question is not what
          the fee is but what your margin is on a typical order after it. If a normal order leaves you a thin margin
          before ads, a {OFFSITE_RATE}% fee can turn an ad order into a loss, and you only find out by looking at profit
          per order rather than revenue. Work out your own numbers with the{" "}
          <a href="/etsy-profit-calculator">Etsy profit calculator</a>, which has an Offsite Ads switch.
        </p>

        <section className="card" style={{ marginTop: 28, background: "var(--accent-soft)" }}>
          <h2 style={{ marginTop: 0, fontSize: "1.2rem" }}>See which orders the ads actually cost you</h2>
          <p style={{ margin: "0 0 14px" }}>
            MarginSnap connects to your shop read-only, pulls in your real orders and every Etsy fee, and shows profit per
            order, so you can see exactly what Offsite Ads fees did to your margin. 30-day free trial, no card needed.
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
          This guide is a free estimate from MarginSnap based on Etsy&rsquo;s published fee policies, last checked{" "}
          {FEES_CHECKED}. It is not an official Etsy page. See also the{" "}
          <a href="/etsy-seller-fees">Etsy seller fees guide</a> and the{" "}
          <a href="/etsy-fee-calculator">Etsy fee calculator</a>.
        </p>
      </main>
      <Footer />
    </>
  );
}
