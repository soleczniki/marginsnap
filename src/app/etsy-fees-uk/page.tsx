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
} from "@/lib/etsyFees";

// Etsy fees for UK sellers (2026-12-03). Targets "etsy fees uk", "uk etsy fees",
// "etsy seller fees uk" and "etsy fee calculator uk". Figures come from
// src/lib/etsyFees.ts (re-checked monthly against Etsy's UK fees page, Etsy
// Payments Policy section 9 and the UK regulatory operating fee help article).
// Etsy gives the listing fee in USD only, so no GBP figure is shown for it.

const title = `Etsy Fees UK ${FEES_YEAR}: What UK Sellers Pay | MarginSnap`;
const description = `Etsy fees for UK sellers in ${FEES_YEAR}: ${TRANSACTION_RATE}% transaction fee, ${REGIONS.uk.pp}% + ${REGIONS.uk.fixed.toFixed(2)} GBP processing, regulatory fee, Offsite Ads and VAT, with a worked example in pounds.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "https://www.marginsnap.app/etsy-fees-uk" },
  openGraph: {
    title: `Etsy Fees UK ${FEES_YEAR}: What UK Sellers Pay`,
    description: "Every Etsy fee for UK sellers in plain language, with a worked example in pounds and a free profit calculator.",
    url: "https://www.marginsnap.app/etsy-fees-uk",
    type: "article",
    images: ["/opengraph-image.png"],
  },
};

const th: React.CSSProperties = { textAlign: "left", padding: "8px 10px", borderBottom: "1px solid var(--line)" };
const td: React.CSSProperties = { padding: "8px 10px", borderBottom: "1px solid var(--line)", verticalAlign: "top" };
const h2: React.CSSProperties = { marginTop: 40, fontSize: "1.35rem" };

const r2 = (n: number) => Math.round(n * 100) / 100;

export default function EtsyFeesUkPage() {
  const uk = REGIONS.uk;
  const regUk = REGULATORY_FEES.find((r) => r.country === "United Kingdom")?.rate ?? 0;

  // Worked example: 40 GBP item + 4 GBP postage, item cost 12, postage cost 3.50.
  const item = 40;
  const postage = 4;
  const itemCost = 12;
  const postCost = 3.5;
  const total = item + postage;
  const transaction = r2((total * TRANSACTION_RATE) / 100);
  const processing = r2((total * uk.pp) / 100 + uk.fixed);
  const regulatory = r2((total * regUk) / 100);
  const fees = r2(transaction + processing + regulatory);
  const feePct = r2((fees / total) * 100);
  const profit = r2(total - fees - itemCost - postCost);

  const faq: { q: string; a: string }[] = [
    {
      q: "How much does Etsy take from a UK seller?",
      a: `Before ads and VAT, about ${r2(TRANSACTION_RATE + uk.pp + regUk)}% of the order total (the item price plus postage the buyer pays), plus ${uk.fixed.toFixed(2)} GBP per order and the ${LISTING_FEE_USD.toFixed(2)} USD listing fee. That is the ${TRANSACTION_RATE}% transaction fee, the ${uk.pp}% payment processing fee and the ${regUk}% regulatory operating fee, plus the fixed ${uk.fixed.toFixed(2)} GBP processing fee.`,
    },
    {
      q: "What is the Etsy listing fee in pounds?",
      a: `Etsy states the listing fee as ${LISTING_FEE_USD.toFixed(2)} USD per listing and converts it to your payment currency at the market rate, so the amount in pounds moves a little with the exchange rate.`,
    },
    {
      q: "What is the regulatory operating fee for UK sellers?",
      a: `${regUk}% of the item price plus postage, gift wrap and personalisation. Etsy charges it in some countries to cover the cost of local regulation and compliance.`,
    },
    {
      q: "Does Etsy charge VAT on its fees to UK sellers?",
      a: "Etsy's fee pages say its fees are exclusive of VAT and that VAT may be added where required. Etsy has a help article on how VAT is applied to fees in the UK, including what changes if you add a VAT number to your shop, so check it against your own situation.",
    },
    {
      q: "Is there a currency conversion fee?",
      a: `Yes, ${CURRENCY_CONVERSION}% extra when your listing currency differs from the currency of your payment account. A UK seller who lists in pounds and is paid in pounds does not pay it.`,
    },
    {
      q: "What are Offsite Ads fees for UK sellers?",
      a: `If an order comes from an Etsy Offsite Ads click, Etsy charges ${OFFSITE_RATE}% of the order, or ${OFFSITE_RATE_LOW}% once your shop has passed ${OFFSITE_THRESHOLD_USD.toLocaleString("en-GB")} USD of sales in the prior 365 days, capped at ${OFFSITE_CAP} USD per order. Etsy states the threshold and the cap in US dollars.`,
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
      <PublicNav navId="fees-uk-nav-toggle" />
      <main style={{ maxWidth: 860, margin: "0 auto", padding: "36px 24px 72px", lineHeight: 1.6 }}>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

        <h1 style={{ fontSize: "1.9rem", marginBottom: 8 }}>Etsy fees for UK sellers in {FEES_YEAR}</h1>
        <p style={{ color: "var(--muted)", marginTop: 0 }}>
          What Etsy charges a seller with a UK payment account, in plain language, with a worked example in pounds.
          Figures taken from Etsy&rsquo;s own UK Fees &amp; Payments pages, last checked {FEES_CHECKED}.
        </p>

        <section className="card" style={{ background: "var(--accent-soft)" }}>
          <p style={{ margin: 0 }}>
            <strong>The short version:</strong> on a typical UK order with no ads, Etsy takes about{" "}
            {r2(TRANSACTION_RATE + uk.pp + regUk)}% of the order total plus {uk.fixed.toFixed(2)} GBP, and the{" "}
            {LISTING_FEE_USD.toFixed(2)} USD listing fee on top. The order total includes the postage your buyer pays.
            VAT, Offsite Ads and currency conversion can add to that.
          </p>
        </section>

        <h2 style={h2}>UK Etsy fees at a glance</h2>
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
                <td style={td}>{LISTING_FEE_USD.toFixed(2)} USD, converted to your payment currency</td>
                <td style={td}>Each listing when published or renewed, and each extra item sold from a multi-quantity listing</td>
              </tr>
              <tr>
                <td style={td}>Transaction fee</td>
                <td style={td}>{TRANSACTION_RATE}%</td>
                <td style={td}>Item price plus postage and gift wrap</td>
              </tr>
              <tr>
                <td style={td}>Payment processing</td>
                <td style={td}>
                  {uk.pp}% + {uk.fixed.toFixed(2)} GBP per order
                </td>
                <td style={td}>The full amount the buyer pays, including postage and tax</td>
              </tr>
              <tr>
                <td style={td}>Regulatory operating fee</td>
                <td style={td}>{regUk}%</td>
                <td style={td}>Item price plus postage, gift wrap and personalisation</td>
              </tr>
              <tr>
                <td style={td}>Offsite Ads</td>
                <td style={td}>
                  {OFFSITE_RATE}%, or {OFFSITE_RATE_LOW}% above {OFFSITE_THRESHOLD_USD.toLocaleString("en-GB")} USD of sales in the past year
                </td>
                <td style={td}>Only orders that came from those ads. Capped at {OFFSITE_CAP} USD per order</td>
              </tr>
              <tr>
                <td style={td}>Currency conversion</td>
                <td style={td}>{CURRENCY_CONVERSION}%</td>
                <td style={td}>When your listing currency differs from your payment account currency</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2 style={h2}>Worked example: a 40 GBP item with 4 GBP postage</h2>
        <p>
          A UK seller sells a 40 GBP item and charges 4 GBP postage. The item costs 12 GBP to make and the postage costs
          3.50 GBP. No ads, and the listing fee and any VAT are left out to keep the arithmetic clear.
        </p>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.92rem" }}>
            <tbody>
              <tr>
                <td style={td}>Order total (item + postage)</td>
                <td style={td}>{total.toFixed(2)} GBP</td>
              </tr>
              <tr>
                <td style={td}>
                  Transaction fee ({TRANSACTION_RATE}% of {total.toFixed(2)})
                </td>
                <td style={td}>-{transaction.toFixed(2)} GBP</td>
              </tr>
              <tr>
                <td style={td}>
                  Payment processing ({uk.pp}% of {total.toFixed(2)} + {uk.fixed.toFixed(2)})
                </td>
                <td style={td}>-{processing.toFixed(2)} GBP</td>
              </tr>
              <tr>
                <td style={td}>
                  Regulatory operating fee ({regUk}% of {total.toFixed(2)})
                </td>
                <td style={td}>-{regulatory.toFixed(2)} GBP</td>
              </tr>
              <tr>
                <td style={{ ...td, fontWeight: 700 }}>Etsy fees shown ({feePct}% of the order)</td>
                <td style={{ ...td, fontWeight: 700 }}>-{fees.toFixed(2)} GBP</td>
              </tr>
              <tr>
                <td style={td}>Item cost and your postage cost</td>
                <td style={td}>-{(itemCost + postCost).toFixed(2)} GBP</td>
              </tr>
              <tr>
                <td style={{ ...td, fontWeight: 700 }}>Your profit before the listing fee and VAT</td>
                <td style={{ ...td, fontWeight: 700 }}>{profit.toFixed(2)} GBP</td>
              </tr>
            </tbody>
          </table>
        </div>

        <h2 style={h2}>Fees that catch UK sellers out</h2>
        <p>
          <strong>Postage is charged twice.</strong> The transaction fee and the payment processing fee are both
          calculated on the postage your buyer pays, so free postage and paid postage at the same total price do not
          leave you the same profit.
        </p>
        <p>
          <strong>VAT on fees.</strong> Etsy&rsquo;s fees are stated exclusive of VAT, and VAT may be added where
          required. Etsy has a UK help article on how this works, including what changes if you add a VAT number to your
          shop.
        </p>
        <p>
          <strong>The listing fee is in dollars.</strong> Etsy states it as {LISTING_FEE_USD.toFixed(2)} USD and converts
          it at the market rate, so it moves slightly with the exchange rate.
        </p>
        <p>
          <strong>Currency conversion.</strong> Listing in a currency other than your payment account&rsquo;s adds{" "}
          {CURRENCY_CONVERSION}%.
        </p>

        <h2 style={h2}>Work it out for your own order</h2>
        <p>Choose United Kingdom in the first box and the processing rate fills in for you.</p>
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
          {FEES_CHECKED}. It is not an official Etsy page. See also the general{" "}
          <a href="/etsy-seller-fees">Etsy seller fees guide</a> and the{" "}
          <a href="/etsy-fee-calculator">Etsy fee calculator</a>.
        </p>
      </main>
      <Footer />
    </>
  );
}
