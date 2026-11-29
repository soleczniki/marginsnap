"use client";

// Google Analytics 4 behind a cookie-consent banner (2026-11-29).
// Nothing from Google is loaded until the visitor presses Accept; the choice
// is remembered in localStorage ("ms-analytics-consent": "granted" | "denied").
// Footer "Cookie settings" links (CookieSettingsLink) reopen the banner.

import { useEffect, useState } from "react";

const GA_ID = "G-KN3GFY3X4J";
const KEY = "ms-analytics-consent";

function readConsent(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function writeConsent(value: "granted" | "denied") {
  try {
    window.localStorage.setItem(KEY, value);
  } catch {
    // Private mode etc.: the choice just won't be remembered.
  }
}

function loadGa() {
  if (document.getElementById("ga4-script")) return;
  const w = window as unknown as { dataLayer: unknown[]; gtag: (...args: unknown[]) => void };
  w.dataLayer = w.dataLayer || [];
  w.gtag = function () {
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer.push(arguments);
  };
  w.gtag("js", new Date());
  w.gtag("config", GA_ID, { anonymize_ip: true });
  const s = document.createElement("script");
  s.id = "ga4-script";
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(s);
}

export function Analytics() {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    const saved = readConsent();
    if (saved === "granted") loadGa();
    else if (saved !== "denied") setShowBanner(true);

    const reopen = () => setShowBanner(true);
    window.addEventListener("ms-cookie-settings", reopen);
    return () => window.removeEventListener("ms-cookie-settings", reopen);
  }, []);

  function choose(value: "granted" | "denied") {
    writeConsent(value);
    setShowBanner(false);
    if (value === "granted") {
      loadGa();
    } else if (document.getElementById("ga4-script")) {
      // Withdrawn after being granted: stop sending on the next page load.
      window.location.reload();
    }
  }

  if (!showBanner) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie consent"
      style={{
        position: "fixed",
        left: 12,
        right: 12,
        bottom: 12,
        zIndex: 1000,
        maxWidth: 560,
        margin: "0 auto",
        background: "var(--surface)",
        border: "1px solid var(--line)",
        borderRadius: 12,
        boxShadow: "0 6px 24px rgba(0,0,0,0.12)",
        padding: "14px 16px",
        fontSize: "0.85rem",
        color: "var(--ink)",
      }}
    >
      <p style={{ margin: "0 0 10px" }}>
        We use Google Analytics to count visits, so we can see which pages help sellers. It only runs if you accept.{" "}
        <a href="/privacy">Privacy</a>
      </p>
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
        <button
          type="button"
          onClick={() => choose("denied")}
          style={{
            padding: "7px 14px",
            borderRadius: 8,
            border: "1.5px solid var(--line)",
            background: "transparent",
            color: "var(--ink)",
            fontWeight: 600,
            fontSize: "0.85rem",
            cursor: "pointer",
          }}
        >
          Decline
        </button>
        <button
          type="button"
          onClick={() => choose("granted")}
          style={{
            padding: "7px 14px",
            borderRadius: 8,
            border: "1.5px solid var(--accent)",
            background: "var(--accent)",
            color: "#fff",
            fontWeight: 600,
            fontSize: "0.85rem",
            cursor: "pointer",
          }}
        >
          Accept
        </button>
      </div>
    </div>
  );
}
