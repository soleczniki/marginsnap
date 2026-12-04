import type { Metadata } from "next";
import { PublicNav } from "@/components/PublicNav";
import { Footer } from "@/components/Footer";
import { FEES_CHECKED, FEES_YEAR, LISTING_FEE_USD, REGIONS, TRANSACTION_RATE, exampleOrder } from "@/lib/etsyFees";

// Etsy vs eBay fees (2026-12-03). Targets "etsy vs ebay fees", "ebay vs etsy
// fees" and "etsy or ebay for selling". Etsy numbers come from
// src/lib/etsyFees.ts. eBay numbers were read from eBay's fee pages in December
// 2026 (most categories): final value fee 13.6% of the total sale amount up to
// 7,500 USD and 2.35% on the part above, calculated on the total including
// shipping and sales tax; a per-order fee of 0.30 USD on orders of 10 USD or
// less and 0.40 USD above; 250 free listings a month, then 0.35 USD each.
// Re-check them when the monthly fee check runs; the page states the check date.

const EBAY_CHECKED = "December 2026";
const EBAY_FVF_PCT = 13.6;
const EBAY_FVF_HIGH_PCT = 2.35;
const EBAY_FVF_BREAK_USD = 7500;
const EBAY_ORDER_FEE_LOW = 0.3;
const EBAY_ORDER_FEE_HIGH = 0.4;
const EBAY_ORDER_FEE_BREAK_USD = 10;
const EBAY_FREE_LISTINGS = 250;
const EBAY_EXTRA_LISTING_USD = 0.35;

const title = `Etsy vs eBay Fees ${FEES_YEAR}: Cost Per Sale | MarginSnap`;
const description = `Etsy vs eBay fees on the same order: Etsy's ${TRANSACTION_RATE}% transaction fee, processing and listing fee against eBay's ${EBAY_FVF_PCT}% final value fee and per-order fee.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "https://www.marginsnap.app/etsy-vs-ebay-fees" },
  openGraph: {
    title: `Etsy vs eBay Fees ${FEES_YEAR}`,
    description: "What each marketplace charges on the same order, with a worked example and a volume table.",
    url: "https://www.marginsnap.app/etsy-vs-ebay-fees",
    type: "article",
    images: ["/opengraph-image.png"],
  },
};

const th: React.CSSProperties = { textAlign: "left", padding: "8px 10px", borderBottom: "1px solid var(--line)" };
const td: React.CSSProperties = { padding: "8px 10px", borderBottom: "1px solid var(--line)", verticalAlign: "top" };
const h2: React.CSSProperties = { marginTop: 40, fontSize: "1.35rem" };

const r2 = (n: number) => Math.round(n * 100) / 100;

function ebayFee(total: number): number {
  const base = Math.min(total, EBAY_FVF_BREAK_USD);
  const over = Math.max(total - EBAY_FVF_BREAK_USD, 0);
  const perOrder = total <= EBAY_ORDER_FEE_BREAK_USD ? EBAY_ORDER_FEE_LOW : EBAY_ORDER_FEE_HIGH;
  return r2((base * EBAY_FVF_PCT) / 100 + (over * EBAY_FVF_HIGH_PCT) / 100 + perOrder);
}

export default function EtsyVsEbayFeesPage() {
  const us = REGIONS.us;
  const ex = exampleOrder(50, 5, 15, 5);
  const total = ex.total;
  const etsyFees = ex.fees;
  const ebayFees = ebayFee(total);
  const diff = r2(Math.abs(etsyFees - ebayFees));
  const cheaper = etsyFees <= ebayFees ? "Etsy" : "eBay";

  const totals = [10, 25, 55, 100, 250];

  const faq: { q: string; a: string }[] = [
    {
      q: "Are eBay fees lower than Etsy fees?",
      a: `It depends on the order. On a ${total.toFixed(2)} USD order (a 50 USD item plus 5 USD shipping), Etsy's fees are ${etsyFees.toFixed(2)} USD and eBay's are ${ebayFees.toFixed(2)} USD, so ${cheaper} costs ${diff.toFixed(2)} USD less. Etsy charges a ${LISTING_FEE_USD.toFixed(2)} USD listing fee on every listing; eBay includes ${EBAY_FREE_LISTINGS} free listings a month.`,
    },
    {
      q: "What is eBay's final value fee?",
      a: `For most categories it is ${EBAY_FVF_PCT}% of the total sale amount up to ${EBAY_FVF_BREAK_USD.toLocaleString("en-US")} USD, and ${EBAY_FVF_HIGH_PCT}% on the part above that. The total includes shipping and sales tax. There is also a per-order fee of ${EBAY_ORDER_FEE_LOW.toFixed(2)} USD on orders of ${EBAY_ORDER_FEE_BREAK_USD} USD or less and ${EBAY_ORDER_FEE_HIGH.toFixed(2)} USD on larger ones.`,
    },
    {
      q: "What does Etsy charge instead?",
      a: `A ${LISTING_FEE_USD.toFixed(2)} USD listing fee, a ${TRANSACTION_RATE}% transaction fee on the item price plus shipping, and payment processing of ${us.pp}% + ${us.fixed.toFixed(2)} USD for United States sellers. Offsite Ads fees apply on top for orders that come from those ads.`,
    },
    {
      q: "Does eBay charge fees on sales tax?",
      a: "Yes. eBay calculates its final value fee on the total amount the buyer pays, which includes shipping and any sales tax collected, so the tax adds to the fee.",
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
      <PublicNav navId="ebay-nav-toggle" />
      <main style={{ maxWidth: 860, margin: "0 auto", padding: "36px 24px 72px", lineHeight: 1.6 }}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

        <h1 style={{ fontSize: "1.9rem", marginBottom: 8 }}>Etsy vs eBay fees in {FEES_YEAR}</h1>
        <p style={{ color: "var(--muted)", marginTop: 0 }}>
          What each marketplace charges on the same order. Etsy figures from Etsy&rsquo;s own policies, last checked{" "}
          {FEES_CHECKED}. eBay figures for most categories from eBay&rsquo;s fee pages, last checked {EBAY_CHECKED}.
        </p>

        <section className="card" style={{ background: "var(--accent-soft)" }}>
          <p style={{ margin: 0 }}>
            <strong>The short version:</strong> on a {total.toFixed(2)} USD order Etsy takes {etsyFees.toFixed(2)} USD
            and eBay takes {ebayFees.toFixed(2)} USD, so {cheaper} is {diff.toFixed(2)} USD cheaper on that order. The
            gap moves with the order size, because eBay charges one percentage on the whole total and Etsy splits its
            fees into several parts.
          </p>
        </section>

        <h2 style={h2}>The fees side by side</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.92rem" }}>
            <thead>
              <tr>
                <th style={th}>Fee</th>
                <th style={th}>Etsy (US seller)</th>
                <th style={th}>eBay (most categories)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={td}>Listing fee</td>
                <td style={td}>{LISTING_FEE_USD.toFixed(2)} USD per listing</td>
                <td style={td}>
                  {EBAY_FREE_LISTINGS} free a month, then {EBAY_EXTRA_LISTING_USD.toFixed(2)} USD each
                </td>
              </tr>
              <tr>
                <td style={td}>Sales commission</td>
                <td style={td}>{TRANSACTION_RATE}% of item price + shipping</td>
                <td style={td}>
                  {EBAY_FVF_PCT}% of the total up to {EBAY_FVF_BREAK_USD.toLocaleString("en-US")} USD, then{" "}
                  {EBAY_FVF_HIGH_PCT}% above
                </td>
              </tr>
              <tr>
                <td style={td}>Payment processing</td>
                <td style={td}>
                  {us.pp}% + {us.fixed.toFixed(2)} USD
                </td>
                <td style={td}>Included in the final value fee</td>
              </tr>
              <tr>
                <td style={td}>Per-order fee</td>
                <td style={td}>None beyond the fixed processing amount</td>
                <td style={td}>
                  {EBAY_ORDER_FEE_LOW.toFixed(2)} USD up to {EBAY_ORDER_FEE_BREAK_USD} USD, {EBAY_ORDER_FEE_HIGH.toFixed(2)}{" "}
                  USD above
                </td>
              </tr>
              <tr>
                <td style={td}>What the percentage is charged on</td>
                <td style={td}>Item price + shipping (sales tax not included)</td>
                <td style={td}>Total including shipping and sales tax</td>
              </tr>
              <tr>
                <td style={td}>Advertising</td>
                <td style={td}>Offsite Ads 15% or 12% of ad orders</td>
                <td style={td}>Optional promoted listings, charged separately</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2 style={h2}>The same order on both</h2>
        <p>A {total.toFixed(2)} USD order (a 50 USD item plus 5 USD shipping), no ads, no sales tax.</p>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.92rem" }}>
            <tbody>
              <tr>
                <td style={td}>Etsy fees: transaction + processing + listing</td>
                <td style={td}>{etsyFees.toFixed(2)} USD</td>
              </tr>
              <tr>
                <td style={td}>
                  eBay fees: {EBAY_FVF_PCT}% of {total.toFixed(2)} + {EBAY_ORDER_FEE_HIGH.toFixed(2)} per order
                </td>
                <td style={td}>{ebayFees.toFixed(2)} USD</td>
              </tr>
              <tr>
                <td style={{ ...td, fontWeight: 700 }}>Difference</td>
                <td style={{ ...td, fontWeight: 700 }}>
                  {cheaper} cheaper by {diff.toFixed(2)} USD
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2 style={h2}>How it changes with order size</h2>
        <p>Fees on one order at different totals, no ads and no sales tax.</p>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.92rem" }}>
            <thead>
              <tr>
                <th style={th}>Order total</th>
                <th style={th}>Etsy fees</th>
                <th style={th}>eBay fees</th>
              </tr>
            </thead>
            <tbody>
              {totals.map((t) => {
                const e = exampleOrder(t, 0, 0, 0);
                return (
                  <tr key={t}>
                    <td style={td}>{t.toFixed(2)} USD</td>
                    <td style={td}>{e.fees.toFixed(2)} USD</td>
                    <td style={td}>{ebayFee(t).toFixed(2)} USD</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p>
          Fees are only one part of the choice. The two marketplaces bring different buyers, and eBay&rsquo;s fee is
          charged on sales tax and shipping as well, which Etsy&rsquo;s is not for tax.
        </p>

        <section className="card" style={{ marginTop: 28, background: "var(--accent-soft)" }}>
          <h2 style={{ marginTop: 0, fontSize: "1.2rem" }}>Know what each Etsy order really earns</h2>
          <p style={{ margin: "0 0 14px" }}>
            Before comparing marketplaces, see your real profit per order on Etsy. MarginSnap connects to your shop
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
          This comparison is a free estimate from MarginSnap based on each marketplace&rsquo;s published fees, last
          checked {EBAY_CHECKED}. It is not an official Etsy or eBay page, eBay rates differ by category, and fees change.
          See also the <a href="/etsy-seller-fees">Etsy seller fees guide</a>, the{" "}
          <a href="/etsy-vs-shopify-fees">Etsy vs Shopify fees</a> comparison and the{" "}
          <a href="/etsy-profit-calculator">Etsy profit calculator</a>.
        </p>
      </main>
      <Footer />
    </>
  );
}
