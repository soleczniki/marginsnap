import type { Metadata } from "next";
import { PublicNav } from "@/components/PublicNav";
import { Footer } from "@/components/Footer";
import { EtsyFeeCalculator } from "@/components/EtsyFeeCalculator";
import {
  CURRENCY_CONVERSION,
  FEES_CHECKED,
  FEES_YEAR,
  LISTING_FEE_USD,
  OFFSITE_CAP,
  OFFSITE_RATE,
  OFFSITE_RATE_LOW,
  OFFSITE_THRESHOLD_USD,
  REGIONS,
  REGULATORY_FEES,
  TRANSACTION_RATE,
  exampleOrder,
} from "@/lib/etsyFees";

// Etsy seller fees guide (2026-11-29). Targets "etsy seller fees", "etsy fees"
// and "how much does Etsy take per sale". Every number comes from
// src/lib/etsyFees.ts, which is re-checked monthly against Etsy's own Fees &
// Payments Policy and Etsy Payments Policy. When Etsy changes a fee or the
// year changes, edit that file only: title, tables and the worked example
// below follow it.

const title = `Etsy Seller Fees ${FEES_YEAR}: Every Fee Explained | MarginSnap`;
const description = `Every Etsy seller fee in ${FEES_YEAR}: listing, ${TRANSACTION_RATE}% transaction, payment processing by country, Offsite Ads and more, with a worked example and free calculator.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "https://www.marginsnap.app/etsy-seller-fees" },
  openGraph: {
    title: `Etsy Seller Fees ${FEES_YEAR}: Every Fee Explained`,
    description: "Every Etsy fee in plain language, with a worked example and a free profit calculator.",
    url: "https://www.marginsnap.app/etsy-seller-fees",
    type: "article",
    images: ["/opengraph-image.png"],
  },
};

const th: React.CSSProperties = { textAlign: "left", padding: "8px 10px", borderBottom: "1px solid var(--line)" };
const td: React.CSSProperties = { padding: "8px 10px", borderBottom: "1px solid var(--line)", verticalAlign: "top" };
const h2: React.CSSProperties = { marginTop: 40, fontSize: "1.35rem" };

export default function EtsySellerFeesPage() {
  const ex = exampleOrder(50, 5, 15, 5);
  const us = REGIONS.us;
  const typicalPct = TRANSACTION_RATE + us.pp;
  const typicalFixed = (us.fixed + LISTING_FEE_USD).toFixed(2);

  const faq: { q: string; a: string }[] = [
    {
      q: "How much does Etsy take from each sale?",
      a: `On a typical US order with no ads, about ${typicalPct}% of the order total plus ${typicalFixed} USD: the ${TRANSACTION_RATE}% transaction fee, ${us.pp}% payment processing, ${us.fixed.toFixed(2)} USD processing and the ${LISTING_FEE_USD.toFixed(2)} USD listing fee. Offsite Ads, currency conversion and other countries' rates raise that.`,
    },
    {
      q: "Does Etsy charge fees on shipping?",
      a: `Yes. The ${TRANSACTION_RATE}% transaction fee applies to the item price plus the shipping and gift wrap the buyer pays, and payment processing applies to the full amount the buyer pays, including shipping and tax.`,
    },
    {
      q: "What is the Etsy listing fee?",
      a: `${LISTING_FEE_USD.toFixed(2)} USD each time a listing is published or renewed, and again for each extra item sold from a multi-quantity listing.`,
    },
    {
      q: "What are Etsy Offsite Ads fees?",
      a: `If an order comes from an Etsy Offsite Ads click (30-day attribution), Etsy charges ${OFFSITE_RATE}% of the order total, or ${OFFSITE_RATE_LOW}% once your shop has passed ${OFFSITE_THRESHOLD_USD.toLocaleString("en-US")} USD of sales in the prior 365 days, capped at ${OFFSITE_CAP} USD per order.`,
    },
    {
      q: "How can I see my real profit per order?",
      a: "Take the order total, subtract every Etsy fee, your item cost, your shipping cost and any ad spend. The free calculator on this page does that for one order. MarginSnap does it for all of your real orders automatically.",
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
      <PublicNav navId="fees-nav-toggle" />
      <main style={{ maxWidth: 860, margin: "0 auto", padding: "36px 24px 72px", lineHeight: 1.6 }}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

        <h1 style={{ fontSize: "1.9rem", marginBottom: 8 }}>Etsy seller fees in {FEES_YEAR}: what Etsy takes and what you keep</h1>
        <p style={{ color: "var(--muted)", marginTop: 0 }}>
          Every fee Etsy charges a seller, in plain language, with a worked example. Figures taken from Etsy&rsquo;s own
          Fees &amp; Payments Policy and Etsy Payments Policy, last checked {FEES_CHECKED}.
        </p>

        <section className="card" style={{ background: "var(--accent-soft)" }}>
          <p style={{ margin: 0 }}>
            <strong>The short version:</strong> on a typical US order with no ads, Etsy takes about {typicalPct}% of the
            order total plus {typicalFixed} USD. The order total includes the shipping your buyer pays. Offsite Ads
            and other countries&rsquo; rates change the picture.
          </p>
        </section>

        <h2 style={h2}>Etsy fees at a glance</h2>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.92rem" }}>
            <thead>
              <tr>
                <th style={th}>Fee</th>
                <th style={th}>Amount</th>
                <th style={th}>Charged on</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={td}>Listing fee</td>
                <td style={td}>{LISTING_FEE_USD.toFixed(2)} USD</td>
                <td style={td}>Each listing when published or renewed, and each extra item sold from a multi-quantity listing</td>
              </tr>
              <tr>
                <td style={td}>Transaction fee</td>
                <td style={td}>{TRANSACTION_RATE}%</td>
                <td style={td}>Item price plus shipping and gift wrap (for US sellers, not on sales tax)</td>
              </tr>
              <tr>
                <td style={td}>Payment processing</td>
                <td style={td}>Percentage plus a fixed amount, by country (table below)</td>
                <td style={td}>The full amount the buyer pays, including shipping and tax</td>
              </tr>
              <tr>
                <td style={td}>Regulatory operating fee</td>
                <td style={td}>A small % in some countries</td>
                <td style={td}>Item price plus shipping, only where required</td>
              </tr>
              <tr>
                <td style={td}>Offsite Ads</td>
                <td style={td}>
                  {OFFSITE_RATE}%, or {OFFSITE_RATE_LOW}% above {OFFSITE_THRESHOLD_USD.toLocaleString("en-US")} USD of sales in the past year
                </td>
                <td style={td}>Only orders that came from those ads. Capped at {OFFSITE_CAP} USD per order</td>
              </tr>
              <tr>
                <td style={td}>Currency conversion</td>
                <td style={td}>{CURRENCY_CONVERSION}%</td>
                <td style={td}>When your listing currency differs from your payout currency</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2 style={h2}>Worked example: a 50 USD item with 5 USD shipping</h2>
        <p>
          A US seller sells a 50 USD item and charges 5 USD shipping. The item costs 15 USD to make and the shipping
          label costs 5 USD. No ads, no sales tax.
        </p>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.92rem" }}>
            <tbody>
              <tr>
                <td style={td}>Order total (item + shipping)</td>
                <td style={td}>{ex.total.toFixed(2)} USD</td>
              </tr>
              <tr>
                <td style={td}>Transaction fee ({TRANSACTION_RATE}% of {ex.total.toFixed(2)})</td>
                <td style={td}>-{ex.transaction.toFixed(2)} USD</td>
              </tr>
              <tr>
                <td style={td}>
                  Payment processing ({us.pp}% of {ex.total.toFixed(2)} + {us.fixed.toFixed(2)})
                </td>
                <td style={td}>-{ex.processing.toFixed(2)} USD</td>
              </tr>
              <tr>
                <td style={td}>Listing fee</td>
                <td style={td}>-{ex.listing.toFixed(2)} USD</td>
              </tr>
              <tr>
                <td style={{ ...td, fontWeight: 700 }}>Total Etsy fees ({ex.feePct}% of the order)</td>
                <td style={{ ...td, fontWeight: 700 }}>-{ex.fees.toFixed(2)} USD</td>
              </tr>
              <tr>
                <td style={td}>Item cost and your shipping cost</td>
                <td style={td}>-20.00 USD</td>
              </tr>
              <tr>
                <td style={{ ...td, fontWeight: 700 }}>Your profit</td>
                <td style={{ ...td, fontWeight: 700 }}>{ex.profit.toFixed(2)} USD</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2 style={h2}>Payment processing fee by country</h2>
        <p>
          The payment processing fee depends on the country of your Etsy payout bank account. The percentage applies to
          the full amount your buyer pays, including shipping and tax.
        </p>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.92rem" }}>
            <thead>
              <tr>
                <th style={th}>Bank account country</th>
                <th style={th}>Fee per order</th>
              </tr>
            </thead>
            <tbody>
              {Object.values(REGIONS).map((r) => (
                <tr key={r.label}>
                  <td style={td}>{r.label}</td>
                  <td style={td}>
                    {r.pp}% + {r.fixed.toFixed(2)} {r.cur}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ color: "var(--muted)", fontSize: "0.85rem" }}>
          Other countries have their own rates. Check Etsy Payments Policy for your own account. International orders in
          Canada and Australia use a different percentage.
        </p>

        <h2 style={h2}>Offsite Ads: the fee sellers notice last</h2>
        <p>
          When a buyer clicks one of Etsy&rsquo;s ads on another site and orders from your shop within 30 days, Etsy
          charges {OFFSITE_RATE}% of that order, or {OFFSITE_RATE_LOW}% if your shop has passed{" "}
          {OFFSITE_THRESHOLD_USD.toLocaleString("en-US")} USD of sales in the past 365 days. The fee is capped at{" "}
          {OFFSITE_CAP} USD per order. It comes on top of the other fees, so an ad order can lose most of its margin.
          Shops that have not yet passed {OFFSITE_THRESHOLD_USD.toLocaleString("en-US")} USD of sales in any 365 days can opt out. Once a shop reaches that level, Offsite Ads are required at {OFFSITE_RATE_LOW}% for the life of the shop.
        </p>

        <h2 style={h2}>Fees that catch sellers out</h2>
        <p>
          <strong>Shipping is charged twice.</strong> Both the transaction fee and the payment processing fee are
          calculated on the shipping your buyer pays, so free shipping and paid shipping at the same total price do not
          leave you the same profit.
        </p>
        <p>
          <strong>VAT on fees.</strong> In some countries Etsy adds VAT to its own fees. The figures above exclude it.
        </p>
        <p>
          <strong>Currency conversion.</strong> Selling in one currency and being paid out in another adds{" "}
          {CURRENCY_CONVERSION}%.
        </p>
        <p>
          <strong>Regulatory operating fee.</strong> A small percentage of the item price plus shipping, charged in
          some countries only. Current rates: {REGULATORY_FEES.map((r) => `${r.country} ${r.rate}%`).join(", ")}. Shops in
          the United States, Australia and other countries not listed pay none.
        </p>

        <h2 style={h2}>Work it out for your own order</h2>
        <EtsyFeeCalculator />

        <section className="card" style={{ marginTop: 28, background: "var(--accent-soft)" }}>
          <h2 style={{ marginTop: 0, fontSize: "1.2rem" }}>One order is easy. Your whole shop is not.</h2>
          <p style={{ margin: "0 0 14px" }}>
            MarginSnap connects to your shop read-only, pulls your real orders and Etsy fees in automatically, and shows
            your profit per order and per listing, so you can see which products lose money. 30-day free trial, no card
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
          This guide is a free estimate from MarginSnap based on Etsy&rsquo;s published fee policies, last checked{" "}
          {FEES_CHECKED}. It is not an official Etsy page. See also the{" "}
          <a href="/etsy-fee-calculator">Etsy fee calculator</a>, the{" "}
          <a href="/etsy-profit-calculator">Etsy profit calculator</a>, the <a href="/etsy-fees-uk">UK fees guide</a>{" "}
          the <a href="/etsy-offsite-ads-fees">Offsite Ads fees guide</a>, the{" "}
          <a href="/etsy-vs-shopify-fees">Etsy vs Shopify fees</a> comparison and the{" "}
          <a href="/etsy-vs-ebay-fees">Etsy vs eBay fees</a> comparison.
        </p>
      </main>
      <Footer />
    </>
  );
}
