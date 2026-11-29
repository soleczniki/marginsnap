"use client";

// Footer link that reopens the cookie banner (see Analytics.tsx).
export function CookieSettingsLink() {
  return (
    <a
      href="#cookie-settings"
      onClick={(e) => {
        e.preventDefault();
        window.dispatchEvent(new Event("ms-cookie-settings"));
      }}
    >
      Cookie settings
    </a>
  );
}
