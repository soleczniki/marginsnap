"use client";

import { useMemo, useState } from "react";

// Free Etsy fee and profit calculator (2026-11-29). Public, no sign-in, runs
// entirely in the browser: nothing typed here is sent anywhere.
//
// Fee figures come from Etsy's own Fees & Payments Policy and Etsy Payments
// Policy (checked November 2026):
//   - transaction fee 6.5% of item price + shipping (+ gift wrap)
//   - listing fee 0.20 USD
//   - Offsite Ads 15%, or 12% once the shop passed 10,000 USD in the prior
//     365 days, capped at 100 USD per attributed order
//   - payment processing: percentage + fixed amount that depends on the
//     seller's bank-account country (presets below)
// The regulatory operating fee differs per country, so it is a free input
// that defaults to 0. Sales tax and VAT on fees are not modelled.

type Region = { label: string; cur: string; pp: number; fixed: number };

// Region = where the Etsy payout bank account is. It sets the default
// payment processing rate and currency; both can be changed afterwards.
const REGIONS: Record<string, Region> = {
  us: { label: "United States", cur: "USD", pp: 3, fixed: 0.25 },
  uk: { label: "United Kingdom", cur: "GBP", pp: 4, fixed: 0.2 },
  eu: { label: "Eurozone", cur: "EUR", pp: 4, fixed: 0.3 },
  ca: { label: "Canada (domestic)", cur: "CAD", pp: 3, fixed: 0.25 },
  au: { label: "Australia (domestic)", cur: "AUD", pp: 3, fixed: 0.25 },
};

// Display symbol only: the calculator does not convert between currencies.
const CURRENCIES: Record<string, string> = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  CAD: "CA$",
  AUD: "A$",
  NZD: "NZ$",
  CHF: "CHF ",
  SEK: "SEK ",
  PLN: "PLN ",
};

const TRANSACTION_RATE = 6.5;
const OFFSITE_CAP = 100;

function num(s: string): number {
  const v = parseFloat(s.replace(",", "."));
  return Number.isFinite(v) && v > 0 ? v : 0;
}

function money(sym: string, n: number): string {
  const sign = n < 0 ? "-" : "";
  return `${sign}${sym}${Math.abs(n).toFixed(2)}`;
}

const fieldStyle: React.CSSProperties = {
  width: "100%",
  padding: "9px 10px",
  border: "1px solid var(--line)",
  borderRadius: 8,
  fontSize: "1rem",
  background: "#fff",
  color: "var(--ink)",
};

function Field({
  label,
  value,
  onChange,
  hint,
  suffix,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  suffix?: string;
}) {
  return (
    <label style={{ display: "block", fontSize: "0.88rem", fontWeight: 600 }}>
      {label}
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
        <input
          type="text"
          inputMode="decimal"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={fieldStyle}
        />
        {suffix && <span style={{ color: "var(--muted)", fontWeight: 400 }}>{suffix}</span>}
      </div>
      {hint && (
        <span style={{ display: "block", fontWeight: 400, color: "var(--muted)", fontSize: "0.78rem", marginTop: 3 }}>
          {hint}
        </span>
      )}
    </label>
  );
}

function Row({
  label,
  value,
  strong,
  tone,
}: {
  label: string;
  value: string;
  strong?: boolean;
  tone?: "good" | "bad";
}) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        gap: 12,
        padding: "6px 0",
        fontWeight: strong ? 700 : 400,
        borderTop: strong ? "1px solid var(--line)" : undefined,
      }}
    >
      <span>{label}</span>
      <span className={tone === "good" ? "profit-positive" : tone === "bad" ? "profit-negative" : undefined}>
        {value}
      </span>
    </div>
  );
}

export function EtsyFeeCalculator() {
  const [region, setRegion] = useState("us");
  const [currency, setCurrency] = useState("USD");
  const [ppRate, setPpRate] = useState("3");
  const [ppFixed, setPpFixed] = useState("0.25");
  const [price, setPrice] = useState("30");
  const [shipCharged, setShipCharged] = useState("5");
  const [itemCost, setItemCost] = useState("8");
  const [shipCost, setShipCost] = useState("5");
  const [adSpend, setAdSpend] = useState("0");
  const [listingFee, setListingFee] = useState("0.20");
  const [regRate, setRegRate] = useState("0");
  const [offsite, setOffsite] = useState(false);
  const [offsiteRate, setOffsiteRate] = useState("15");
  const [targetMargin, setTargetMargin] = useState("30");

  function chooseRegion(key: string) {
    const reg = REGIONS[key];
    setRegion(key);
    setCurrency(reg.cur);
    setPpRate(String(reg.pp));
    setPpFixed(String(reg.fixed));
  }

  const out = useMemo(() => {
    const p = num(price);
    const s = num(shipCharged);
    const total = p + s;
    const tx = (total * TRANSACTION_RATE) / 100;
    const ppPct = num(ppRate);
    const ppFix = num(ppFixed);
    const pp = total > 0 ? (total * ppPct) / 100 + ppFix : 0;
    const reg = (total * num(regRate)) / 100;
    const listing = num(listingFee);
    const offRate = offsiteRate === "12" ? 12 : 15;
    const off = offsite ? Math.min((total * offRate) / 100, OFFSITE_CAP) : 0;
    const etsyFees = tx + pp + reg + listing + off;
    const yourCosts = num(itemCost) + num(shipCost) + num(adSpend);
    const profit = total - etsyFees - yourCosts;
    const margin = total > 0 ? (profit / total) * 100 : 0;

    // Price needed for the target margin: revenue R satisfies
    // R * (1 - percentage fees - margin) = fixed amounts + your costs.
    const rates = (TRANSACTION_RATE + ppPct + num(regRate) + (offsite ? offRate : 0)) / 100;
    const m = Math.min(num(targetMargin), 95) / 100;
    const denom = 1 - rates - m;
    const fixedAmounts = ppFix + listing + yourCosts;
    const targetTotal = denom > 0 ? fixedAmounts / denom : null;
    const targetPrice = targetTotal === null ? null : Math.max(targetTotal - s, 0);

    return { total, tx, pp, reg, listing, off, etsyFees, yourCosts, profit, margin, targetPrice };
  }, [ppRate, ppFixed, price, shipCharged, itemCost, shipCost, adSpend, listingFee, regRate, offsite, offsiteRate, targetMargin]);

  const sym = CURRENCIES[currency] ?? `${currency} `;
  const profitTone = out.profit >= 0 ? "good" : "bad";

  return (
    <div className="card" style={{ padding: "22px 22px 18px" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
          gap: 14,
          marginBottom: 6,
        }}
      >
        <label style={{ display: "block", fontSize: "0.88rem", fontWeight: 600 }}>
          Where is your Etsy payout bank account?
          <select
            value={region}
            onChange={(e) => chooseRegion(e.target.value)}
            style={{ ...fieldStyle, marginTop: 4 }}
          >
            {Object.entries(REGIONS).map(([key, reg]) => (
              <option key={key} value={key}>
                {reg.label}
              </option>
            ))}
          </select>
        </label>
        <label style={{ display: "block", fontSize: "0.88rem", fontWeight: 600 }}>
          Currency
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            style={{ ...fieldStyle, marginTop: 4 }}
          >
            {Object.keys(CURRENCIES).map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p style={{ color: "var(--muted)", fontSize: "0.78rem", margin: "0 0 14px" }}>
        The region sets the default payment processing rate. Change the currency or the rate below if yours differs
        (check your Etsy payment settings). The calculator does not convert currencies: enter every amount in the
        currency you pick.
      </p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
          gap: 14,
          marginBottom: 14,
        }}
      >
        <Field label="Item price" value={price} onChange={setPrice} suffix={sym} />
        <Field label="Shipping the buyer pays" value={shipCharged} onChange={setShipCharged} suffix={sym} />
        <Field label="Cost of the item (materials, labour)" value={itemCost} onChange={setItemCost} suffix={sym} />
        <Field label="Your shipping cost (label, packaging)" value={shipCost} onChange={setShipCost} suffix={sym} />
        <Field label="Etsy Ads spend for this order (optional)" value={adSpend} onChange={setAdSpend} suffix={sym} />
        <Field
          label="Listing fee"
          value={listingFee}
          onChange={setListingFee}
          suffix={sym}
          hint="Etsy charges 0.20 USD per listing and per extra item sold. Enter the equivalent in your currency."
        />
        <Field label="Payment processing rate" value={ppRate} onChange={setPpRate} suffix="%" />
        <Field
          label="Payment processing fixed fee"
          value={ppFixed}
          onChange={setPpFixed}
          suffix={sym}
          hint="Per order, in your currency."
        />
        <Field
          label="Regulatory operating fee"
          value={regRate}
          onChange={setRegRate}
          suffix="%"
          hint="Charged in some countries only. Check your Etsy payment account; leave 0 if you pay none."
        />
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center", marginBottom: 6 }}>
        <label style={{ fontSize: "0.9rem", display: "flex", gap: 8, alignItems: "center" }}>
          <input type="checkbox" checked={offsite} onChange={(e) => setOffsite(e.target.checked)} />
          This order came from Etsy Offsite Ads
        </label>
        {offsite && (
          <label style={{ fontSize: "0.9rem", display: "flex", gap: 8, alignItems: "center" }}>
            Rate
            <select
              value={offsiteRate}
              onChange={(e) => setOffsiteRate(e.target.value)}
              style={{ ...fieldStyle, width: "auto", padding: "5px 8px" }}
            >
              <option value="15">15% (standard)</option>
              <option value="12">12% (shop over 10,000 USD sales in 365 days)</option>
            </select>
          </label>
        )}
      </div>

      <hr style={{ border: 0, borderTop: "1px solid var(--line)", margin: "16px 0" }} />

      <div aria-live="polite">
        <Row label="Order total (item + shipping)" value={money(sym, out.total)} />
        <Row label="Transaction fee (6.5%)" value={`-${money(sym, out.tx)}`} />
        <Row label="Payment processing" value={`-${money(sym, out.pp)}`} />
        {out.reg > 0 && <Row label="Regulatory operating fee" value={`-${money(sym, out.reg)}`} />}
        <Row label="Listing fee" value={`-${money(sym, out.listing)}`} />
        {offsite && <Row label="Offsite Ads fee" value={`-${money(sym, out.off)}`} />}
        <Row label="Total Etsy fees" value={`-${money(sym, out.etsyFees)}`} strong />
        <Row label="Your costs (item, shipping, ads)" value={`-${money(sym, out.yourCosts)}`} />
        <Row label="Your profit on this order" value={money(sym, out.profit)} strong tone={profitTone} />
        <Row label="Profit margin" value={`${out.margin.toFixed(1)}%`} tone={profitTone} />
      </div>

      <div
        style={{
          marginTop: 16,
          padding: "14px 16px",
          background: "var(--accent-soft)",
          borderRadius: 8,
          fontSize: "0.95rem",
        }}
      >
        <label style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
          To keep a margin of
          <input
            type="text"
            inputMode="decimal"
            value={targetMargin}
            onChange={(e) => setTargetMargin(e.target.value)}
            style={{ ...fieldStyle, width: 70 }}
          />
          % you should price this item at{" "}
          <strong>{out.targetPrice === null ? "(not reachable with these fees)" : money(sym, out.targetPrice)}</strong>
          <span style={{ color: "var(--muted)", fontSize: "0.8rem" }}>(shipping stays {money(sym, num(shipCharged))})</span>
        </label>
      </div>

      <p style={{ color: "var(--muted)", fontSize: "0.78rem", margin: "14px 0 0" }}>
        Estimate only. Margin is profit divided by what the buyer pays for the item plus shipping. Sales tax, VAT on
        Etsy fees, currency conversion and gift wrap are not included. Offsite Ads fee is capped at {OFFSITE_CAP} USD per order
        (applied here as {OFFSITE_CAP} in your currency).
      </p>
    </div>
  );
}
