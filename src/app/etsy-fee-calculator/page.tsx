import type { Metadata } from "next";
import { PublicNav } from "@/components/PublicNav";
import { Footer } from "@/components/Footer";
import { EtsyFeeCalculator } from "@/components/EtsyFeeCalculator";
import { FEES_CHECKED, FEES_YEAR } from "@/lib/etsyFees";

// Free public calculator page (2026-11-29). Exists to bring Etsy sellers in
// from search ("Etsy fee calculator", "Etsy profit calculator") and lead them
// to the sign-up. Fee figures: Etsy's Fees & Payments Policy and Etsy
// Payments Policy, checked November 2026. Re-check them if Etsy announces a
// fee change, and update this table and EtsyFeeCalculator.tsx together.

export const metadata: Metadata = {
  title: `Etsy Fee Calculator ${FEES_YEAR}: Profit Per Sale | MarginSnap`,
  description:
    "Free Etsy fee calculator. Enter price, shipping and costs to see every fee and what you keep per sale: transaction, processing, listing and Offsite Ads.",
  alternates: { canonical: "https://www.marginsnap.app/etsy-fee-calculator" },
  openGraph: {
    title: `Etsy Fee Calculator ${FEES_YEAR}: Profit Per Sale After Fees`,
    description: "See what you really keep per Etsy sale after every fee. Free, no sign-up.",
    url: "https://www.marginsnap.app/etsy-fee-calculator",
    type: "website",
    images: ["/opengraph-image.png"],
  },
};

const th: React.CSSProperties = { textAlign: "left", padding: "8px 10px", borderBottom: "1px solid var(--line)" };
const td: React.CSSProperties = { padding: "8px 10px", borderBottom: "1px solid var(--line)", verticalAlign: "top" };

export default function EtsyFeeCalculatorPage() {
  return (
    <>
      <PublicNav navId="calc-nav-toggle" />
      <main style={{ maxWidth: 860, margin: "0 auto", padding: "36px 24px 72px", lineHeight: 1.6 }}>
        <h1 style={{ fontSize: "1.9rem", marginBottom: 8 }}>Etsy fee calculator: what you keep per sale</h1>
        <p style={{ color: "var(--muted)", marginTop: 0 }}>
          Enter one order and see every Etsy fee taken out, your profit, and the price you need to hit the margin you want.
          Free, no sign-up, nothing you type leaves your browser.
        </p>

        <EtsyFeeCalculator />

        <section className="card" style={{ marginTop: 28, background: "var(--accent-soft)" }}>
          <h2 style={{ marginTop: 0, fontSize: "1.2rem" }}>This is one order. What about all of them?</h2>
          <p style={{ margin: "0 0 14px" }}>
            MarginSnap connects to your shop read-only, pulls your real orders and Etsy fees in automatically, and shows
            your profit per order and per listing, so you can see which products lose money. 30-day free trial, no card
            needed.
          </p>
          <a href="/#start" className="button-accent">
            Start your free trial
          </a>
        </section>

        <h2 style={{ marginTop: 40, fontSize: "1.35rem" }}>Etsy seller fees in {FEES_YEAR}</h2>
        <p>
          These are the fees the calculator uses, taken from Etsy&rsquo;s own Fees &amp; Payments Policy and Etsy Payments
          Policy (checked {FEES_CHECKED}). Amounts exclude VAT on fees, which Etsy applies in some countries.
        </p>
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
                <td style={td}>0.20 USD</td>
                <td style={td}>Each listing when published or renewed, and each extra item sold from a multi-quantity listing</td>
              </tr>
              <tr>
                <td style={td}>Transaction fee</td>
                <td style={td}>6.5%</td>
                <td style={td}>Item price plus shipping and gift wrap (for US sellers, not on sales tax)</td>
              </tr>
              <tr>
                <td style={td}>Payment processing</td>
                <td style={td}>
                  US 3% + 0.25 USD
                  <br />
                  UK 4% + 0.20 GBP
                  <br />
                  Eurozone 4% + 0.30 EUR
                  <br />
                  Canada and Australia 3% + 0.25 (domestic)
                </td>
                <td style={td}>The full amount the buyer pays, including shipping and tax. Depends on your bank account country</td>
              </tr>
              <tr>
                <td style={td}>Regulatory operating fee</td>
                <td style={td}>A small % in some countries</td>
                <td style={td}>Item price plus shipping, only where required</td>
              </tr>
              <tr>
                <td style={td}>Offsite Ads</td>
                <td style={td}>15%, or 12% above 10,000 USD of sales in the past year</td>
                <td style={td}>Only orders that came from those ads (30 days after a click). Capped at 100 USD per order</td>
              </tr>
              <tr>
                <td style={td}>Currency conversion</td>
                <td style={td}>2.5%</td>
                <td style={td}>When your listing currency differs from your payout currency</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p>
          Want the full picture of every fee, by country, with a worked example? Read the{" "}
          <a href="/etsy-seller-fees">Etsy seller fees guide</a>.
        </p>

        <h2 style={{ marginTop: 40, fontSize: "1.35rem" }}>Common questions</h2>
        <h3 style={{ fontSize: "1.05rem", marginBottom: 4 }}>How much does Etsy take from each sale?</h3>
        <p style={{ marginTop: 0 }}>
          On a typical US order with no ads it is about 9.5% of the order total plus 0.45 USD: the 6.5% transaction
          fee, 3% payment processing, 0.25 USD processing and the 0.20 USD listing fee. Offsite Ads, currency conversion
          and other-country rates raise that.
        </p>
        <h3 style={{ fontSize: "1.05rem", marginBottom: 4 }}>Is the transaction fee charged on shipping?</h3>
        <p style={{ marginTop: 0 }}>
          Yes. Etsy charges the 6.5% transaction fee on the item price plus the shipping and gift wrap the buyer pays,
          so free-shipping and paid-shipping orders are not equal.
        </p>
        <h3 style={{ fontSize: "1.05rem", marginBottom: 4 }}>Why is my real profit lower than this calculator?</h3>
        <p style={{ marginTop: 0 }}>
          The calculator does not include sales tax (payment processing is charged on the amount including tax), VAT on
          Etsy&rsquo;s fees, currency conversion, refunds or your own time. A shop-wide view that uses your actual
          orders removes the guesswork.
        </p>
        <h3 style={{ fontSize: "1.05rem", marginBottom: 4 }}>Is the calculator official?</h3>
        <p style={{ marginTop: 0 }}>
          No. It is a free estimate from MarginSnap, based on Etsy&rsquo;s published fee policies. Check Etsy&rsquo;s
          Fees &amp; Payments Policy for your own account.
        </p>
      </main>
      <Footer />
    </>
  );
}
