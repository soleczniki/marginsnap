// Single source of truth for the Etsy fee figures shown on the public pages
// (calculator at /etsy-fee-calculator and the guide at /etsy-seller-fees).
// Figures come from Etsy's Fees & Payments Policy and Etsy Payments Policy.
//
// HOW TO KEEP THIS CURRENT: a monthly scheduled check compares these values
// with Etsy's official pages. When Etsy changes a fee, or when the calendar
// year changes, edit ONLY this file: update the numbers, FEES_CHECKED and
// (after the January check confirms the fees for the new year) FEES_YEAR.
// Every page title, table and example reads from here.

export const FEES_YEAR = 2026;
export const FEES_CHECKED = "December 2026";

export const TRANSACTION_RATE = 6.5; // % of item price + shipping + gift wrap
export const LISTING_FEE_USD = 0.2;
export const OFFSITE_RATE = 15; // % standard
export const OFFSITE_RATE_LOW = 12; // % once the shop passed the threshold below
export const OFFSITE_THRESHOLD_USD = 10000; // sales in the prior 365 days
export const OFFSITE_CAP = 100; // USD per attributed order
export const CURRENCY_CONVERSION = 2.5; // %

export type Region = { label: string; cur: string; pp: number; fixed: number };

// Region = country of the Etsy payout bank account. pp = % of the full amount
// the buyer pays (incl. shipping and tax); fixed = per order, in cur.
export const REGIONS: Record<string, Region> = {
  us: { label: "United States", cur: "USD", pp: 3, fixed: 0.25 },
  uk: { label: "United Kingdom", cur: "GBP", pp: 4, fixed: 0.2 },
  eu: { label: "Eurozone", cur: "EUR", pp: 4, fixed: 0.3 },
  ca: { label: "Canada (domestic)", cur: "CAD", pp: 3, fixed: 0.25 },
  au: { label: "Australia (domestic)", cur: "AUD", pp: 3, fixed: 0.25 },
};

// Regulatory operating fee by seller country, percent of item price plus shipping
// (and gift wrap). Source: Etsy help article "What is a Regulatory Operating Fee",
// checked December 2026. Countries not listed pay none.
export const REGULATORY_FEES: { country: string; rate: number }[] = [
  { country: "Canada", rate: 0.5 },
  { country: "France", rate: 1.14 },
  { country: "Hungary", rate: 1.97 },
  { country: "India", rate: 0.05 },
  { country: "Italy", rate: 0.8 },
  { country: "Spain", rate: 0.88 },
  { country: "Türkiye", rate: 1.67 },
  { country: "United Kingdom", rate: 0.48 },
  { country: "Vietnam", rate: 1.24 },
];

const r2 = (n: number) => Math.round(n * 100) / 100;

// Worked example for the guide page, US seller, no ads, no sales tax.
export function exampleOrder(item: number, shipping: number, itemCost: number, shipCost: number) {
  const total = item + shipping;
  const us = REGIONS.us;
  const transaction = r2((total * TRANSACTION_RATE) / 100);
  const processing = r2((total * us.pp) / 100 + us.fixed);
  const listing = LISTING_FEE_USD;
  const fees = r2(transaction + processing + listing);
  const profit = r2(total - fees - itemCost - shipCost);
  return { total, transaction, processing, listing, fees, profit, feePct: r2((fees / total) * 100) };
}
