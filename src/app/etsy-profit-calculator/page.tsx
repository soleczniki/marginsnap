import type { Metadata } from "next";
import { PublicNav } from "@/components/PublicNav";
import { Footer } from "@/components/Footer";
import { EtsyFeeCalculator } from "@/components/EtsyFeeCalculator";
import { FEES_CHECKED, FEES_YEAR, REGIONS, TRANSACTION_RATE, exampleOrder } from "@/lib/etsyFees";

// Etsy profit calculator page (2026-12-03). Targets "etsy profit calculator",
// "etsy pricing calculator" and "etsy profit margin". Same calculator component
// as /etsy-fee-calculator, framed around profit, margin and pricing. Numbers
// come from src/lib/etsyFees.ts.

const title = `Etsy Profit Calculator: Margin per Order | MarginSnap`;
const description = `Free Etsy profit calculator: enter price, shipping and costs to see every fee, your profit, your margin and the price for a target margin (${FEES_YEAR} fees).`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "https://www.marginsnap.app/etsy-profit-calculator" },
  openGraph: {
    title: "Etsy Profit Calculator: Real Profit and Margin per Order",
    description: "Free calculator: Etsy fees, profit, margin and the price you need for a target margin.",
    url: "https://www.marginsnap.app/etsy-profit-calculator",
    type: "website",
    images: ["/opengraph-image.png"],
  },
};

const td: React.CSSProperties = { padding: "8px 10px", borderBottom: "1px solid var(--line)", verticalAlign: "top" };
const h2: React.CSSProperties = { marginTop: 40, fontSize: "1.35rem" };

export default function EtsyProfitCalculatorPage() {
  const us = REGIONS.us;
  const ex = exampleOrder(50, 5, 15, 5);
  const costs = 20;
  const marginPct = Math.round((ex.profit / ex.total) * 1000) / 10;
  const markupPct = Math.round((ex.profit / costs) * 1000) / 10;

  const faq: { q: string; a: string }[] = [
    {
      q: "How do I calculate my profit on Etsy?",
      a: "Take the full order total the buyer pays (item plus shipping), subtract every Etsy fee, then subtract what the item cost you to make and what you spent on shipping and any ads. What is left is your profit. Divide it by the order total to get your profit margin.",
    },
    {
      q: "What is a good profit margin on Etsy?",
      a: "It depends on the product and how much of your time is in the item cost. Many sellers aim for a margin they are happy with after paying themselves for their time, so the useful number is the margin after Etsy fees and a wage for your hours. The calculator on this page lets you set a target margin and see the price that reaches it.",
    },
    {
      q: "Is margin the same as markup?",
      a: `No. Margin is profit as a share of the selling price; markup is profit as a share of your cost. In the example on this page the profit is ${ex.profit.toFixed(2)} USD on a ${ex.total.toFixed(2)} USD order, which is a ${marginPct}% margin but a ${markupPct}% markup on the ${costs.toFixed(2)} USD of costs.`,
    },
    {
      q: "Does the calculator include shipping and ads?",
      a: "Yes. You enter the shipping the buyer pays, your own shipping cost, any Etsy Ads spend for the order, and whether the order came from an Offsite Ads click.",
    },
    {
      q: "Is this calculator accurate for my country?",
      a: `It starts from the published payment processing rate for your region (for example ${us.pp}% + ${us.fixed.toFixed(2)} ${us.cur} in the United States) and lets you change every rate. Etsy's own pages are the final word on what your account is charged.`,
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
      <PublicNav navId="profit-nav-toggle" />
      <main style={{ maxWidth: 860, margin: "0 auto", padding: "36px 24px 72px", lineHeight: 1.6 }}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

        <h1 style={{ fontSize: "1.9rem", marginBottom: 8 }}>Etsy profit calculator</h1>
        <p style={{ color: "var(--muted)", marginTop: 0 }}>
          Enter an order and see what Etsy takes, what you keep, your margin, and the price you would need to reach a
          target margin. Fee figures from Etsy&rsquo;s own policies, last checked {FEES_CHECKED}.
        </p>

        <EtsyFeeCalculator />

        <h2 style={h2}>How Etsy profit is worked out</h2>
        <p>
          Profit per order = order total - Etsy fees - item cost - your shipping cost - ad spend. The order total is what
          the buyer pays for the item and shipping. Etsy&rsquo;s {TRANSACTION_RATE}% transaction fee and the payment
          processing fee are both charged on that full total, which is why shipping matters more than it looks.
        </p>

        <h2 style={h2}>Worked example</h2>
        <p>
          A US seller sells a 50 USD item with 5 USD shipping. The item costs 15 USD to make and the shipping label costs
          5 USD. No ads.
        </p>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.92rem" }}>
            <tbody>
              <tr>
                <td style={td}>Order total</td>
                <td style={td}>{ex.total.toFixed(2)} USD</td>
              </tr>
              <tr>
                <td style={td}>Etsy fees (transaction, processing, listing)</td>
                <td style={td}>
                  -{ex.fees.toFixed(2)} USD ({ex.feePct}%)
                </td>
              </tr>
              <tr>
                <td style={td}>Item cost and shipping cost</td>
                <td style={td}>-{costs.toFixed(2)} USD</td>
              </tr>
              <tr>
                <td style={{ ...td, fontWeight: 700 }}>Profit</td>
                <td style={{ ...td, fontWeight: 700 }}>{ex.profit.toFixed(2)} USD</td>
              </tr>
              <tr>
                <td style={td}>Profit margin (profit / order total)</td>
                <td style={td}>{marginPct}%</td>
              </tr>
              <tr>
                <td style={td}>Markup on cost (profit / costs)</td>
                <td style={td}>{markupPct}%</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2 style={h2}>Pricing to a target margin</h2>
        <p>
          Because Etsy&rsquo;s fees are mostly a percentage of the total, the price that leaves you a given margin is
          higher than the price that merely covers your costs. Enter a target margin in the calculator above and it works
          the price out for you, including the fixed per-order fees.
        </p>

        <section className="card" style={{ marginTop: 28, background: "var(--accent-soft)" }}>
          <h2 style={{ marginTop: 0, fontSize: "1.2rem" }}>Stop calculating one order at a time</h2>
          <p style={{ margin: "0 0 14px" }}>
            MarginSnap connects to your shop read-only, pulls in your real orders and Etsy fees, and shows profit per
            order, per listing and per period, so you can see which products lose money. 30-day free trial, no card
            needed.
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
          This calculator is a free estimate from MarginSnap based on Etsy&rsquo;s published fee policies. It is not an
          official Etsy tool. See also the <a href="/etsy-seller-fees">Etsy seller fees guide</a>, the{" "}
          <a href="/etsy-fees-uk">UK fees guide</a> and the <a href="/etsy-offsite-ads-fees">Offsite Ads fees guide</a>.
        </p>
      </main>
      <Footer />
    </>
  );
}
