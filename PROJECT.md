# MarginSnap — project brief

Read this before re-deriving anything about scope or architecture — it exists
so a fresh session (or a fresh person) doesn't need Bogdan to re-explain the
decisions below. Keep it updated as decisions get made; it should stay ahead
of README.md, which describes the scaffold's file layout, not the product
decisions.

## What v1 is

Solo Etsy sellers. Mobile-first. One question, answered fast: **is this
order — or this listing — actually profitable after fees, shipping and
COGS?**

Not an accounting suite. The competitors this beats (Craftybase, Paper+Spark,
Inventora) lose because they're spreadsheet-shaped and built for bigger
operations — more setup, more fields, more screens than a solo seller wants.
MarginSnap's edge is answering the one question those tools bury.

## Roadmap / end goal (2026-09-13)

The end goal: a Sellerboard-style profitability dashboard for solo Etsy
sellers — pick a period, see real fee-aware profit per order and per
listing, at a glance, with zero spreadsheet setup. Three phases, in order:

1. **Fee correctness (current work).** Nothing else matters if the numbers
   are wrong. This phase is: real Etsy data confirmed field-by-field (not
   assumed from docs), `feeEngine.ts` built and tested, wired into `sync.ts`
   with real per-shop inputs (`sellerCountry` auto-synced, VAT status
   user-set), and the dashboard actually displaying the right currency and
   the right numbers instead of placeholder/hardcoded values. Nearly done —
   see "Current status" below for what's left.
2. **Sellerboard-style dashboard.** Once fees are trustworthy: a date-range
   / period picker (this week, this month, custom range) and a per-listing
   profitability table (not just per-order), so a seller can see which
   products are actually worth making. This is the "current version looks
   empty" gap — v1 today shows a flat recent-orders list, not the
   at-a-glance profitability view that's the actual product.
3. **Etsy Commercial Access.** Required before any seller other than
   Bogdan's own connected shop can use this — see "Etsy API access — path
   forward" below. Separate track, not yet actioned, should be started in
   parallel rather than left until phases 1–2 are done, since manual review
   time is the long pole.

## Architecture: API-first, adapter-shaped

The shipped product is API-based — a seller connects their Etsy account and
it just works. **No CSV upload in the shipped version.**

The calculation core (`src/lib/feeEngine.ts`) is a pure function: a
normalized order in, a full fee breakdown out. It never sees Etsy's raw wire
format. That's deliberate — it's the seam an adapter layer sits behind:

- `EtsyApiAdapter` (not built yet) — maps a real Etsy `/receipts` response
  into the engine's `FeeEngineInput` shape. This is the only adapter that
  ships in the product.
- A CSV adapter is a **testing path only**, useful for feeding known-good
  rows into the engine without live API access — never a product feature,
  never shipped to users.

Practically: nothing about `feeEngine.ts` should ever need to change to
support a new data source — only a new adapter gets written, and only the
Etsy one is real work for v1.

## Billing & free trial (2026-09-17, Bogdan's decisions)

$9.99/mo (USD, price excludes VAT/tax - Stripe Tax adds it where applicable), single tier, no free-during-beta option. 30-day free trial, no card
collected up front, starting **at signup** (not at Etsy-connect) so a slow
setup can't quietly extend it. See "Billing/trial system shipped" under
Current status for the full build. Still needed from Bogdan before this
actually charges anyone: the real (non-test) Stripe Price ID as
`STRIPE_PRICE_ID`, and a webhook endpoint set up in the Stripe dashboard
(see `src/app/api/stripe/webhook/route.ts`'s header comment) with its
signing secret as `STRIPE_WEBHOOK_SECRET`. Both need redoing when switching
from Stripe test mode to live mode — see "Before beta launch" below.

## Backlog

Small known issues, not part of the phased roadmap above — pick up when
convenient, not blocking anything:

- **Period comparison like Sellerboard** (2026-10-28, planned as the first
  feature after the beta starts). Add a "vs previous period" option to the
  dashboard: compare the selected range with the previous range of the same
  length on the summary tiles (revenue, fees, costs, ad spend, profit,
  margin) with an up/down arrow and percent change. Limit: sync only loads
  the last 90 days of receipts (src/lib/sync.ts), so longer comparisons
  (quarter over quarter, year over year) need a deeper sync first - weigh
  that against Etsy rate limits while on Personal Access. Show "not enough
  history yet" when the earlier period is not fully covered.
- ~~**Magic-link sign-in occasionally fails**~~ - **fixed 2026-09-17**: the
  emailed link opens an intermediate confirm page (`/auth/confirm`) and only
  a real click on it consumes the one-time token, so mail scanners that
  pre-open links can no longer burn it. Links still expire after 5 minutes.
- **Chrome "Dangerous site" warning on marginsnap.app for some visitors**
  (2026-09-15) — confirmed a false positive (Incognito, extensions
  disabled, showed no warning), so a browser extension was flagging it, not
  Google Safe Browsing itself. No action needed unless it starts showing up
  in Incognito too — if it does, Google's Safe Browsing has actually
  flagged the domain (a known false-positive pattern for NextAuth's default
  `/api/auth/*` route on fresh domains) and the fix is a reconsideration
  request in Google Search Console's Security Issues section.
- ~~**Root URL doesn't redirect a logged-in visitor to `/dashboard`**~~ —
  **fixed 2026-09-16.** `/` is now a server component that checks the
  session and redirects to `/dashboard` when signed in (sign-in form moved
  to `src/components/SignInForm.tsx`).
- **Batch/lot cost-of-goods costing** (e.g. Sellerboard's "the next 1000
  units cost €5, the next 1500 cost €6") — deliberately deferred, not an
  oversight. Bogdan asked for this alongside the dated-cost model
  (2026-09-16); the recommendation was to ship the dated/effective-cost
  model only for now, since it covers the common real case ("materials got
  pricier, reflect that going forward or backdate it") without requiring
  FIFO-style unit-consumption-order tracking, which is meaningfully more
  complex and cuts against this app's "not an accounting suite" positioning
  (see "What v1 is" above). Revisit only if sellers actually need precise
  per-batch numbers rather than "what did this cost around this time."
  Bogdan agreed to this sequencing.
- **Separate sign-up from sign-in** (2026-09-17, Bogdan's note) — the
  landing page currently has a single "enter your email" form
  (`src/components/SignInForm.tsx`) that serves both a brand-new user and a
  returning one identically (NextAuth's email/magic-link provider creates
  the account on first use, so there's no separate signup step today).
  Bogdan wants these split into distinct flows. Deferred for now — revisit
  when there's time.
- **Shop currency change detection** (2026-09-18, Bogdan's decision) — Etsy
  locks a shop to one currency at a time, changeable shop-wide via Shop
  Manager → Payment Settings (14-day revert window); `Order.currency` above
  already stores the real per-order currency from each receipt, which is
  fine day-to-day, but if a seller ever changes their shop's currency,
  older orders stay recorded in the old one while new orders come in under
  the new one — inconsistent data that breaks graphing/reporting across
  periods. Bogdan's call on handling it: when a sync detects the shop's
  current Etsy currency no longer matches what's on record, MarginSnap
  should **tell** the seller (not ask) that all previous data will be
  switched/unified to the new current currency — not offered as a choice,
  since mixed currencies aren't a real option either way. Deliberately
  deferred — no detection, notification, or migration/backfill logic exists
  yet. Needs, when picked up: somewhere to snapshot "what's on record" (a
  new `Shop.currency` field set on sync, most likely), what triggers the
  seller-facing notice, and whether "unify" means actually rewriting old
  orders' amounts into the new currency or just flagging that older
  periods used a different one.
- **2FA** (2026-09-23, Bogdan's request) — add two-factor auth. Worth
  weighing most for the admin/superadmin accounts specifically
  (`src/lib/admin.ts` — one account can see every user's billing/shop
  data), though could apply account-wide. Not scoped yet: no decision made
  on TOTP vs. email-code vs. something else, or on whether it's required
  or optional per account. Note it'll need to fit around the existing
  passwordless magic-link flow (`src/lib/auth.ts`) rather than replace it.
- **Admin pricing controls: per-user trial extension + discounts**
  (2026-09-24, Bogdan's request) — "we will need to add some functionality
  like 'extend trial period' for a specific user or 'add discount' so we're
  flexible on controlling people's pricing." Not scoped yet. Rough shape,
  for whoever picks this up:
  - **Extend trial**: `User.trialEndsAt` already exists and already governs
    trial gating end-to-end (`src/lib/billing.ts`'s `getBillingStatus`) —
    this is likely just a new admin-only mutation (superadmin/admin-gated,
    same pattern as `AdminToggle.tsx` →
    `/api/admin/users/[id]/toggle-admin`) that pushes a given user's
    `trialEndsAt` forward by N days or to a chosen date, on
    `/admin/users/[id]`. No schema change expected.
  - **Discounts**: no existing field for this — Stripe itself supports
    Coupons/Promotion Codes natively (a coupon applied to a customer or
    subscription), which would mean no new MarginSnap-side billing logic at
    all, just an admin action that calls Stripe's API to attach one to a
    given `stripeCustomerId`/subscription. Needs a decision on whether
    discounts are ad-hoc (admin picks a %/amount per user on the spot) or a
    small fixed set of reusable coupon codes created once in Stripe and
    just applied by admins here — the latter is simpler and keeps Stripe as
    the source of truth for what discount actually exists.

## Before beta launch — do not forget

- ~~**Switch Stripe from sandbox/test mode to production/live mode.**~~
  Done — 2026-09-22/23, Bogdan switched the Stripe account to live mode,
  created the live webhook endpoint (`checkout.session.completed`,
  `customer.subscription.created/updated/deleted`), and set the live
  `STRIPE_SECRET_KEY`/`STRIPE_WEBHOOK_SECRET`/`STRIPE_PRICE_ID` in Vercel.
  Verified via a live "Send test event" (signature check passed). Note:
  any `User.stripeCustomerId` created before this switch (including
  Bogdan's own, and anything from the old "Lenis res, MB sandbox" Stripe
  account) won't resolve against the live key — expected, self-corrects
  the moment that account goes through a real live checkout.
- **Etsy Commercial Access** — required before anyone other than Bogdan's
  own connected shop can use this (see "Etsy API access — path forward"
  below). **Update 2026-09-17: a previous application was rejected** —
  reason not yet known. Next step: find the actual rejection notice (email
  from Etsy, or a status/reason shown under "Apps You've Made" on Etsy's
  developer dashboard) before resubmitting anything, rather than guessing
  at what to fix. This is the single hard blocker on inviting any beta
  tester other than Bogdan himself — nothing else on this list stops that.
- ~~**Mobile**: not yet checked on a real phone/small viewport as of
  2026-09-17.~~ First real pass done 2026-09-23 — see "Mobile
  responsiveness pass" under Current status. Checked in Chrome's device
  emulator (iPhone 16, 393×852px), not yet on a physical phone — worth a
  quick real-device check before launch, but nothing currently known to be
  broken there.
- ~~**Set `ANTHROPIC_API_KEY` in Vercel's env vars.**~~ Done — Bogdan added
  it to Vercel (Production/Preview/Development) 2026-09-17. If the
  upload-a-screenshot ad-spend import still returns a "not set up yet"
  error after this, check whether the live deployment predates the env var
  being added — Vercel bakes env vars in at deploy time, so a redeploy is
  needed to pick up a var added after the last build. `ANTHROPIC_VISION_MODEL`
  is optional — only set it if the default model in `src/lib/adSpendVision.ts`
  ever needs swapping out.
- **Multi-shop**: explicitly single-shop-per-login for the beta (decided
  2026-09-17) — every page loads `prisma.shop.findFirst(...)`, so a second
  connected shop would currently be silently invisible. Etsy itself ties
  one member account to one shop (confirmed 2026-09-17: a seller with two
  shops has two separate Etsy logins), so this only matters if a MarginSnap
  login tries to connect a second Etsy account's shop — not expected to
  come up during the beta, revisit if it does.

## Current status (as of 2026-09-13)

**Security incident, resolved (2026-09-15)**: Supabase's own security
advisor flagged every table in the `public` schema as publicly readable/
writable/deletable through Supabase's auto-generated PostgREST API (Row-
Level Security had never been enabled on any table). This app only ever
talks to Postgres through Prisma's direct connection (`DATABASE_URL`/
`DIRECT_URL`) — Supabase's REST API was never intentionally used — but
Supabase exposes every `public`-schema table through it by default
regardless, so this had been open since the `init` migration
(2026-09-10), roughly 5 days. One real mitigating factor: `Shop.accessTokenEnc`/
`refreshTokenEnc` are encrypted at rest, so even a raw read wouldn't have
handed over usable Etsy tokens — but shop/user/order data would have been
readable in plaintext by anyone with the project URL. Fixed by running
`ALTER TABLE ... ENABLE ROW LEVEL SECURITY;` on every table (including
Prisma's own `_prisma_migrations`) via Supabase's SQL Editor — with no
policies defined, this fully blocks the anon/PostgREST path while Prisma's
connection (which connects as the table owner) is unaffected. Confirmed via
Supabase's Security Advisor: 0 errors after the fix. **Checklist for any
future table/migration**: enable RLS the moment a table exists, before
relying on "the app doesn't use the Supabase API anyway" as the reason it's
safe — it isn't, by default.

**Recurrence, fixed 2026-10-28**: `cogs_entries` and `ad_spend_entries`
(both created 2026-09-17, after the fix above) never got RLS, and Supabase's
Security Advisor flagged them by email. Fixed in the SQL Editor with the same
`ENABLE ROW LEVEL SECURITY` statements; all 11 public tables confirmed `true`
via `SELECT tablename, rowsecurity FROM pg_tables WHERE schemaname = 'public';`.
Prisma migrations do not enable RLS, so **every migration that creates a table
must be followed by this statement for the new table, run by hand in the SQL
Editor** (then re-run the check query).

**Scaffold** (`C:\ClaudeCode\Apps\marginsnap`): Next.js 14 + TypeScript +
Prisma (Postgres, hosted on Supabase) + NextAuth (email magic link) + PWA
shell + legal pages (`/privacy`, `/terms`) + Stripe env wired. This part is
solid and not in question.

**Deployed and live**: the app runs at **marginsnap.app**, hosted on
**Vercel**, deployed via GitHub (`soleczniki/marginsnap`, push to `main`
auto-deploys). A real Etsy shop (Personal App, keystring registered) has
been connected end-to-end through the live `/api/etsy/connect` →
`/api/etsy/callback` OAuth flow — this isn't scaffold-only anymore.

Note: README.md says the cost-of-goods entry screen and CSV export are
"Phase 3, not built yet" — that's stale. Both exist
(`src/components/CogsEditor.tsx`, `src/app/dashboard/listings/page.tsx`,
`src/app/api/export/csv/route.ts`) and look reasonably complete. Don't trust
README's roadmap section without checking the actual files; this doc is
meant to replace it as the source of truth on status.

**Etsy API integration** (`src/lib/etsy.ts`, `src/lib/sync.ts`,
`src/app/api/cron/sync/route.ts`): **verified against a real, live
`/receipts` response on 2026-09-13** (via a temporary diagnostic route,
since removed — see `scripts/etsy-verify.ts` for the OAuth-based
alternative verification path if this needs redoing). Two real bugs found
and fixed in `sync.ts`:
- Every Etsy money field is `{ amount, divisor, currency_code }` — the real
  value is `amount / divisor`. The old code used `.amount` raw, overstating
  every figure 100x (a real €3.00 order showed as $300). Fixed via a
  `money()` helper.
- `receipt.fees` does not exist on the real response at all (not an empty
  object — the field is simply absent). The old `receipt.fees ?? {}` always
  silently landed on `{}`. Real fees are now computed via `feeEngine.ts`'s
  `computeOrderFees()` — see below.

`grossAmount`/`shippingCost`/`feesBreakdown` are now recomputed on **every**
sync, not just first insert (nothing on `Order` is seller-edited, so
there's no user input to protect by leaving old values alone) — this means
re-syncing after this fix auto-corrects any order that synced before it.

**Fee engine wiring** (2026-09-13 decision — this matters for the "sold to
other sellers" positioning, not just Bogdan's own shop): `computeOrderFees()`
needs `sellerCountry` and `sellerHasValidVatId`, and neither was stored
anywhere. Resolved as:
- `sellerCountry`: pulled automatically on **every sync**, stored per-shop on
  `Shop.sellerCountry`. Never entered by hand, never hardcoded — each
  connected shop gets its own. First attempt used `shop_location_country_iso`
  alone; a real shop had that field present but genuinely `null` (never
  filled in that setting), so it stayed unsynced through several manual
  "Sync now" clicks with no error — confirmed via a temporary diagnostic
  route (`scripts/diag-shop-route.ts`) that dumped the real Shop object.
  Fixed by falling back to `shipping_from_country_iso` (also a real,
  per-shop Etsy field, populated on the same shop) when the location field
  is null. Confirmed working end-to-end — the settings page now shows the
  shop's real country.
- `sellerHasValidVatId`: Etsy's API has **no field for this anywhere** —
  checked the full Shop resource schema, nothing tax/VAT-related exists.
  This is the one fee-engine input each seller sets themselves, per shop, on
  the `/dashboard/settings` page (`Shop.sellerHasValidVatId`, defaults to
  `false` — the conservative default, since it overstates fees slightly
  rather than understates them for a seller who has a VAT ID but hasn't told
  us yet).
- Offsite Ads attribution isn't present on the receipt/transaction objects
  either — `offsiteAdsAttributed` is always `false` for now, so that fee
  line is always 0 until a data source for it turns up.
- Country display: the settings page shows the full country name (e.g.
  "Lithuania"), not the raw ISO code, via `Intl.DisplayNames` — no
  hand-maintained country-name table, so every ISO code Etsy could ever send
  back displays correctly, not just the ones seen so far.
- Migration (`add_fee_engine_fields`, adding `Shop.sellerCountry` and
  `Shop.sellerHasValidVatId`) has been run and deployed.

**Currency correctness** (2026-09-13): the dashboard was displaying every
amount with a hardcoded `$`, regardless of the shop's real currency (this
shop's is EUR) — found while trying to visually verify the fee-engine work
above. Fixed by adding `Order.currency` (real ISO 4217 code, from the
receipt's own `currency_code`, never assumed) and a `formatMoney()` helper
using `Intl.NumberFormat`, so every currency Etsy could report displays with
its correct symbol/formatting — no hand-picked symbol table. Migration
(`add_order_currency`) and this batch of changes were ready to deploy as of
this writing — confirm in git history whether `git push` for this batch
completed.

**File-revert incident (2026-09-13)** — noting this so it doesn't repeat
silently: twice this session, a file (`src/lib/sync.ts`, then this file
itself, `PROJECT.md`) got silently overwritten back to an older version on
disk — after being written and confirmed saved — before `git add`/commit
ran, so the wrong (older) content nearly got committed despite the working
tree otherwise looking clean. Suspected cause: a stale editor buffer (e.g.
Notepad++, which has a local backup folder in this project) re-saving over
the file. No bad state reached `main` in either case — caught by re-checking
the file's actual content immediately after every write, and by running
`git status` / `git diff` (not just `git add` blindly) before every commit.
**Close the file in any local editor before running git commands** — this
is the fix on Bogdan's end; re-verifying immediately after every write is
the fix on the assistant's end.

**Sync-window bug (2026-09-13)** — a real order stayed stuck at "$300, no
currency" no matter how many times "Sync now" was clicked, even after the
money-field and currency fixes above had shipped. Cause: `sync.ts` used
`shop.lastSyncedAt` as the lower bound for which receipts to re-fetch, so an
already-synced receipt was never fetched again — freezing its Order-level
fields at whatever they were on first sync, forever. Fixed by always
re-fetching a rolling 90-day window on every sync, documented in `sync.ts`.
Same class of bug found again at the line-item level: `orderLineItem.upsert`'s
`update` clause only refreshed `cogsAtSale`/`lineProfit`, never `unitPrice`/
`quantity` — so a line item created before the money()/divisor fix stayed
frozen at its old (100x) value forever (surfaced as the Products table
showing €200 revenue on a real €2 item). Fixed the same way: `unitPrice` and
`quantity` are now refreshed on every sync too. **Lesson for future fixes to
this file**: any Order or OrderLineItem field that isn't seller-edited must
be in the `update` clause of its upsert, or a fix to how it's computed will
never reach rows that already exist.

**Revenue/profit definition unified (2026-09-13)**: the order card and the
Products table used to disagree — an order card showed the full amount
charged (item + shipping), the Products table showed item revenue only —
which looked like a bug even though both numbers were individually correct.
Unified across every view (`src/lib/profitability.ts`): "revenue" always
means the full `orderTotal` (item + shipping + gift wrap), and
shipping/gift-wrap is allocated into each product's revenue proportionally,
the same way fees are. This is a real behavior change, not a rounding fix —
profit numbers are visibly higher than before wherever shipping wasn't
separately costed (see the next item, which addresses exactly that gap).

**Shipping cost tracking (2026-09-13)**: until now, shipping revenue had no
offsetting cost anywhere — Etsy's API doesn't expose what a seller actually
paid for postage, so it silently flowed straight to profit. Built out:
- `Shop.assumeShippingNetZero` (default `false`) — the shop-level setting,
  on `/dashboard/settings`, for sellers who deliberately charge buyers
  exactly what shipping costs them (making it a real net-zero line).
- `Order.shippingCostAtSale` (nullable) — the seller's real postage cost per
  order, entered by hand (`ShippingCostEditor.tsx`,
  `/api/orders/[id]/shipping-cost`) since Etsy has no field for it. Never
  assumed to be 0 or equal to what the buyer was charged — an order that
  charged for shipping and isn't in net-zero mode shows "add shipping cost
  to see profit" until entered, the same missing-cost pattern already used
  for COGS.
- A dashboard-only quick toggle (`ShippingModeToggle.tsx`, `?shipping=count|
  exclude` on `/dashboard`) previews both modes without touching the
  shop's stored setting — view-only, never persisted.
- `src/lib/profitability.ts`'s `orderCogsFees`/`groupOrdersByDay`/
  `aggregateByListing` all now take an explicit `assumeNetZero` flag rather
  than reading it off the shop, so the same functions serve both the
  stored default and the dashboard's override.
- Migration: `add_shipping_cost_tracking` (adds the two fields above) — run
  this migration if it hasn't been applied yet.

**Cost-of-goods rewritten as a dated history (2026-09-16/17)**: replaced
`Listing.cogsAmount` (a single value) with a `CogsEntry` table
(`listingId`, `cogsAmount`, `effectiveFrom`, `createdAt`) — mirrors
Sellerboard's model, at Bogdan's request. Setting a new cost on the Manage
Costs page (`CogsEditor.tsx`) is always just inserting a row; three modes
all reduce to picking `effectiveFrom`:
- **From today** — `effectiveFrom` = today. Can never affect an
  already-synced order (its date is necessarily in the past), so this
  saves immediately with no confirmation.
- **Retroactively, all orders** — `effectiveFrom` = a sentinel date
  (1970-01-01, `EARLIEST_SENTINEL` in `src/lib/cogs.ts`) old enough to
  predate every real order, so "apply to everything" needs no special-case
  logic anywhere else.
- **From a specific date** — `effectiveFrom` = that date.

Resolving a listing's cost as of a given date (`resolveCogsForDate`): the
entry with the latest `effectiveFrom` at or before that date, ties broken
by `createdAt` (most recently added wins). `sync.ts` now resolves each
line item's cost using **the order's own date**, not "whatever the
listing's cost is right now."

That last point fixed a real, pre-existing bug found while building this:
because `sync.ts` always re-fetches/re-upserts a rolling 90-day window on
every sync (see "Sync-window bug" above), the old code recomputed
`cogsAtSale`/`lineProfit` from the listing's *current* `cogsAmount` on
every sync — so editing a listing's cost and then syncing silently
rewrote profit for any order in that 90-day window, contradicting the
documented "editing COGS never rewrites history" promise. Fixed as a side
effect of the per-order-date resolution above.

Retroactive/from-date changes **can** genuinely overwrite an
already-computed `cogsAtSale`/`lineProfit` for existing orders (unlike the
shipping-cost backfill, which only ever fills in a value that was never
set) — before either mode saves, `CogsEditor.tsx` calls
`GET /api/listings/[id]/cogs/affected-count` to get the exact count of
order line items that would change, then requires an explicit
`window.confirm()` naming that count: *"This will overwrite the cost of
goods for N orders that are already synced. Do you really want to
proceed? This change can't be undone."* The `confirmed: true` flag is
also enforced server-side (`POST /api/listings/[id]/cogs` — 400 without
it for any mode other than "today"), not just left to the frontend.

Migration `replace_cogs_amount_with_entries` is data-preserving: the
generated SQL was hand-edited (via `--create-only`, before applying) to
seed one retroactive `cogs_entries` row (`effectiveFrom` = 1970-01-01) per
listing that already had a `cogsAmount`, positioned before the
`DROP COLUMN cogsAmount` — so no seller's existing cost was lost in the
migration.

**Onboarding wizard + notifications + nav reorg (2026-09-17)**: shipped.
First-time wizard (`/dashboard/onboarding`) asks VAT status, the shipping
net-zero assumption, and — for small shops — lets sellers enter costs
inline instead of just being told to go do it later; gated on
`Shop.onboardedAt` (null = hasn't seen it, only shown once the first sync
has produced ≥1 listing; existing shops backfilled so they never see it
retroactively). "Manage Costs" moved out of the dashboard card into
settings/nav. A generic notification system (`src/lib/notifications.ts` +
`NotificationsPanel.tsx`) replaced the old hardcoded "listings missing
cost" card — computed fresh per page load from live data, nothing stored.

**Sellerboard-style table redesign (2026-09-17)**: shipped. Both Orders and
Products moved from card layouts to real `<table>` markup with proper
columns (`OrdersTable.tsx`, `ProductsTable.tsx`) — Orders flattened from
day-grouped cards to one row per order (day-subtotal grouping dropped for
simplicity, revisitable); Products keeps Product/Units/Revenue/Fees/
Shipping/Cost/Profit columns. Mobile fallback is horizontal scroll, not a
second stacked layout — a deliberate simplicity tradeoff for now. The old
`OrderRow.tsx`/`DayGroup.tsx` are unused but left in place pending an OK to
delete. Investigated whether line-item profit allocates fees/shipping
correctly (it was assumed buggy) — it already did, via
`aggregateByListing`'s proportional revenue-share allocation; no fix
needed, just a stale comment cleaned up.

**Magic-link sign-in bug**: fixed for real (2026-09-17) — see the Backlog
entry above for the original hypothesis; the intermediate
`/auth/confirm?u=<real url>` page (`src/app/auth/confirm/page.tsx`,
wired via `sendVerificationRequest` in `src/lib/auth.ts`) is now live, so a
scanner's pre-fetch of the emailed link no longer burns the real token —
only a real client-side click does.

**Billing/trial system shipped (2026-09-17)**: the full free-trial +
paywall + reminder-email system described under "Billing & free trial"
above.
- `User.trialEndsAt` set once, in `auth.ts`'s `events.createUser` (fires
  only on first sign-in ever, i.e. brand-new account) — 30 days from then,
  independent of Etsy-connect. Null = grandfathered (pre-dates this
  feature), never gated — same pattern as `Shop.onboardedAt`.
- `src/lib/billing.ts`'s `getBillingStatus()` is the single source of truth
  every dashboard-area page calls — currently wired into `/dashboard` and
  `/dashboard/listings` (the latter needs its own check since it's
  reachable directly by URL, not just via the dashboard). Any *new*
  dashboard-area page needs the same check.
- Trial-expired gate: `TrialEndedScreen.tsx` replaces the whole page (data
  stays intact, nothing's deleted) once `trialExpired` is true.
- Trial countdown surfaced at the top of the dashboard via the existing
  notification panel (`getNotifications`'s new `trialDaysLeft` param) —
  shows days left + a "Subscribe — $9/mo" CTA whenever the trial is active.
- **Stripe webhook gap discovered and fixed**: `/api/stripe/webhook` didn't
  exist anywhere before this — meaning a completed Stripe Checkout never
  actually updated `subscriptionStatus`. Built from scratch
  (`src/app/api/stripe/webhook/route.ts`): handles
  `checkout.session.completed` (sets `stripeCustomerId` +
  `subscriptionStatus: "active"`), `customer.subscription.created`/
  `updated` (keeps `subscriptionStatus`/`subscriptionPriceId` synced), and
  `customer.subscription.deleted` (sets `"canceled"`). **Needs setting up
  in the Stripe dashboard before it does anything** — see its header
  comment and "Billing & free trial" above.
- Reminder emails via a new daily cron, `/api/cron/trial-reminders`
  (added to `vercel.json` alongside the existing `sync` cron; same
  `Bearer $CRON_SECRET` auth pattern): countdown emails at 14/10/7/5/3/1
  days left (`User.trialReminderStagesSent` tracks which stages already
  fired, so a cron that runs twice in a day can't double-send), then a
  "still want MarginSnap?" renewal nag repeated every ~21 days once the
  trial's over and they haven't subscribed (`User.lastRenewalReminderAt`).
  Emails sent via a new shared helper, `src/lib/email.ts`, reusing the same
  `EMAIL_SERVER_*` SMTP env vars `auth.ts` already uses.
- Migration needed: adds `User.trialEndsAt`, `trialReminderStagesSent`
  (defaults to `[]`), `lastRenewalReminderAt` — all either nullable or
  Postgres-default-backfilled for existing rows, so a plain
  `npx prisma migrate dev` (no `--create-only` hand-edit) should be safe.
  **Verify the generated SQL matches this expectation before applying.**

**Landing page shipped (2026-09-17)**: marginsnap.app's root URL now shows
a real marketing page (`src/components/LandingPage.tsx`) instead of just
the bare sign-in form — hero, problem/feature blurbs, a "how it works"
section, a generic (no-brand-name) comparison table, pricing shown
plainly, and the sign-in/signup form itself at the bottom. Warm orange
accent color (`--warm`/`--warm-ink`/`--warm-soft` in `globals.css`) added
alongside the existing sage-green palette, landing-page-only for now, plus
an original price-tag logo mark (`Logo` in `LandingPage.tsx`) replacing
the old "🧵 MarginSnap" text. Two follow-up fixes same day: dropped
"Sellerboard" from the visible copy (Bogdan's call — naming a real
competitor as a generic category noun in a headline is a riskier trademark
use than a factual side-by-side comparison, which the table still does
without naming brands) and removed a duplicated Privacy/Terms footer
(`SignInForm`'s own footer was showing under the login field AND the
page's own footer right below it — `SignInForm` now takes a
`showLegalLinks` prop, `false` when the landing page embeds it).

**ToS/Privacy agreement checkbox added (2026-09-17)**: `SignInForm` didn't
have one before — a required checkbox ("I agree to the Terms and Privacy
Policy") now gates the same submit button used for both signup and
sign-in (the form can't tell which before the email's submitted, so this
shows every time, not just on a first-ever signup). No new DB field — it's
a plain HTML `required` checkbox, so the browser blocks submission until
checked; there's no stored record of *when* someone agreed beyond that.

**"Reconnect a different shop" added to Settings (2026-09-17)**: the swap
logic already existed (`/api/etsy/callback` deletes whatever shop is
currently connected — cascading to its listings/orders/cost history — and
creates a fresh one from whatever Etsy account completes OAuth next), but
nothing in the UI pointed at it once a shop was already connected. Added
`ReconnectShopLink` (a small client component with a `window.confirm()`
warning, same "make sure they meant it" pattern as `CogsEditor`'s
retroactive-cost confirm) to the settings page.

**Ad spend tracking added (2026-09-17)**: Etsy has no ad-spend API endpoint
(confirmed via github.com/etsy/open-api/discussions/1082, an unresolved
feature request since 2023) and no documented CSV export for it either, so
this is a manual import, per listing per period, via a new page
(`/dashboard/ad-spend`, `AdSpendImporter.tsx`) with two entry paths:

- **Paste from Etsy**: the seller copies the listings table straight off
  Etsy's own Ads stats page and pastes it as text. Parsed by
  `src/lib/adSpendImport.ts` (tab/comma-separated, tries to find a header
  row to identify the Spend column by name; falls back to "the one
  money-shaped cell in the row" when there's no header, flagged as
  low-confidence for the review screen).
- **Upload/paste a screenshot**: same idea, but reading the numbers off an
  image via one Anthropic API vision call (`src/lib/adSpendVision.ts`, plain
  `fetch`, no SDK dependency added). Needs `ANTHROPIC_API_KEY` set — see
  "Before beta launch" above. Without it, this option returns a clear
  "not set up yet" error rather than a 500; the paste-text option is
  unaffected either way.

Both paths land in the exact same place: an editable review table
(`AdSpendImporter.tsx`) showing the detected period, a listing picker per
row (pre-matched by `matchListingLabel`'s fuzzy title match, always
overridable), and an editable amount — nothing is saved until the seller
confirms it there (`/api/ad-spend/save`), since a misread number would
otherwise silently distort profit. New `AdSpendEntry` model
(`listingId`, `periodStart`, `periodEnd`, `amountSpent`, `currency`,
`source`) — see its comment in `schema.prisma`.

This subtracts from a listing's profit on the **Products** tab
(`aggregateByListing`'s new `adSpendByListing` param — sums any entries
whose period overlaps the dashboard's selected period, no proration) but
deliberately NEVER touches the **Orders** tab's per-order profit, since ad
spend can't be tied to one order. Both tabs now show a disclosure line
saying exactly that, linking to `/dashboard/ad-spend` — see
`dashboard/page.tsx`'s "Ad spend disclosure" comment.

**Not yet built** — explicitly deferred, not forgotten: nothing under this
heading currently.

Known simplifications, documented in the code, not yet product decisions:
- Multi-quantity billing state (which unit is "the first sold" on a
  listing) is now derived in `sync.ts` from order-line-item history per
  listing (a listing with zero prior line items = first sale) — not
  Etsy-provided, our own derivation.
- The payment-processing fixed fee assumes the order currency matches the
  fixed fee's currency (true when a seller lists in their own home
  currency — true for every real case seen so far). No FX conversion is
  built in.
- The VAT-on-fees rate table covers EU + UK only, not every jurisdiction
  Etsy might apply VAT/GST in (e.g. Norway, Switzerland, Singapore).
- Line-item-level `lineProfit` (`OrderLineItem`) still doesn't allocate a
  share of order-level fees/shipping — it's `unitPrice - cogsAtSale` only.
  Order-level `netToSeller` (in `feesBreakdown`) is the real fee-aware
  number; per-line profit allocation is separate, later work.

**Fee engine** (`src/lib/feeEngine.ts` + `src/lib/feeEngine.test.ts`): built
and tested as a pure function, independent of live API access. 9/9 tests
passing — run with `npx tsx --test src/lib/feeEngine.test.ts`. Covers:
transaction fee, payment processing (by country), the multi-quantity fee,
Offsite Ads (both rates + the $10k/365-day threshold + the $100 cap),
currency conversion, the Regulatory Operating Fee (by country), and VAT on
fees (EU/UK, registered-vs-unregistered). Every rate is cited to an Etsy
source in the file header; `FEES_AS_OF` marks when they were last checked —
re-verify before trusting them long-term, Etsy revises these periodically.

**Etsy API access**: a Personal App is registered and working (real OAuth
connect + real data confirmed above). Commercial Access (needed before this
can be the actual multi-seller product) is a separate, not-yet-actioned
thread — see below.

**Admin dashboard** (2026-09-23, Bogdan's request — "we don't have an admin
dashboard, I don't see the users, their payments, statuses, invoices"):
new `/admin` (users list — signed up date, connected shop, trial/paying
status badge, linked Stripe customer, role) and `/admin/users/[id]` (one
user's full picture — stored billing fields, shop detail, order/listing
counts, and LIVE subscriptions + invoices pulled straight from Stripe on
each load rather than duplicated into our own DB — a stale/unreachable
`stripeCustomerId`, e.g. from the old sandbox account, shows a plain error
instead of crashing the page). An "Admin" link appears in the dashboard
header only for users `isAdminUser` returns true for.

Access model (Bogdan's decision, 2026-09-23): exactly one permanent owner —
`kolina@kolina.lt`, hardcoded as `SUPERADMIN_EMAIL` in `src/lib/admin.ts`,
**not** a database flag, so it can't be changed by editing a row or by
another admin. Everyone else is either a plain user or an "admin"
(`User.isAdmin`, new column + migration
`20260923093000_add_user_is_admin`) — admins can see `/admin` but only the
superadmin can grant/revoke that flag for others, via a button
(`AdminToggle.tsx`) that posts to
`/api/admin/users/[id]/toggle-admin`, which re-checks
`isSuperAdminEmail` server-side independent of the UI. Run
`npx prisma migrate dev --name add_user_admin_role` (or `migrate deploy`,
however migrations normally get applied) to actually add the column before
this works — the migration file is written but hasn't been applied yet as
of this writing.

**Update 2026-09-24**: confirmed applied — the admin dashboard and
`AdminToggle` are working in production (Bogdan: "everything from the UI
side looks ok"), which isn't possible unless `users.isAdmin` really exists
in the live database. Worth flagging a real gap this surfaced, though:
`package.json`'s `build` script is plain `next build` — there's no
`prisma migrate deploy` step anywhere in the deploy pipeline (`vercel.json`
has no `buildCommand` override either), so **no migration is ever applied
automatically on a Vercel deploy**. Every migration so far has only reached
production because Bogdan ran it by hand against `DATABASE_URL`. That's
fine as long as it's remembered every time, but it's a silent-failure risk
that gets easy to forget once beta users are live — the app would deploy
"successfully" and just throw on any code path touching a column/table
that hasn't actually been added yet. Worth deciding before beta: either
make this an explicit checklist step every time (documented here, or a
reminder wherever migrations get written), or change the build command to
`prisma migrate deploy && next build` so it can't be skipped — the latter
needs care around migrations that lock tables under live traffic, so it's
a real decision, not a drop-in change.

**Mobile responsiveness pass (2026-09-23)**: first real mobile pass, after
Bogdan tested at 393×852px (Chrome's iPhone 16 emulator) and listed 8
issues. All inline-style-based components in this codebase can't express
`@media` queries or `:checked ~` toggles, so this added real CSS to
`globals.css` (new rules at the bottom of the file) applied via
`className` alongside the existing inline styles — several with
`!important`, deliberately, to override an inline style rather than fight
another class. Everything below is CSS-only, no new client components:
- **Hamburger nav** (landing page nav + dashboard header) — a hidden
  checkbox + a label styled as the hamburger button + a `~` sibling
  selector revealing `.nav-links` when checked. `id="landing-nav-toggle"`
  / `id="dashboard-nav-toggle"` (distinct ids; the two never render
  together).
- **Comparison table** (landing page) — a `<table>` can't fit 4 columns at
  393px without a scroll Bogdan explicitly didn't want, so below 640px
  it's replaced entirely by one card per row (`.comparison-cards-mobile`
  in `LandingPage.tsx`) instead of the table (`.comparison-table-desktop`)
  — both render always, CSS picks one via `display`, so there's no
  hydration mismatch.
- **Landing page footer** — was already in the markup; Bogdan just hadn't
  noticed it blending into the background. Given a `border-top` and
  `background: var(--surface)` so it reads as a distinct section.
- **Dashboard shop-name/sync-button row** — `.shop-header-row`/
  `.shop-header-actions` stack it vertically and left-align the sync
  details below 640px instead of leaving a right-aligned column floating
  once it wraps.
- **Collapsible filters** — `PeriodPicker`/`CustomDatePicker`/
  `ShippingModeToggle` on `/dashboard` are now wrapped in a
  `.filters-panel` behind a "Filters ▾" checkbox+label disclosure
  (`#filters-toggle`) below 640px; open by default above it.
- **Title truncation** — order/product titles (`OrdersTable.tsx`,
  `ProductsTable.tsx`) now clip to one line with an ellipsis
  (`.truncate-title`, `max-width` 220px desktop / 130px mobile) instead of
  wrapping across several lines; full title still available via `title=""`.
- **Fee-breakdown panel** (`OrdersTable.tsx`'s expanded row) — the fixed
  `max-width: 420px` (now `.fee-breakdown-panel`) is relaxed to 100% below
  640px, removing the empty space that was reading as an extra reason for
  the table's horizontal scroll; combined with title truncation above,
  most orders shouldn't need to scroll at all on mobile anymore.

Not yet re-verified on-device after committing (device_bash is still down
on Bogdan's machine — see the file-transfer note near the top of this
session's history — so this went through the stage/edit/commit-by-path
workflow; byte sizes confirmed matching post-commit, but a real
`npm run dev` visual check on mobile viewport hasn't happened yet).

**Real-phone mobile pass, round 2 (2026-09-24)**: Bogdan's first actual
physical-phone check (previous pass above was Chrome's emulator only)
surfaced several issues the emulator pass missed or didn't fully fix:

- **Dark mode was following the phone's OS setting** — `globals.css` had a
  `prefers-color-scheme: dark` media query auto-switching every color
  variable, but no actual dark theme had ever been designed/reviewed (the
  values were a rough placeholder set from early on). Removed entirely —
  the app now always renders the one real (light) theme regardless of
  device/browser preference. A real dark theme, if wanted later, needs its
  own design pass and should be an explicit toggle, not automatic.
- **Fee-breakdown panel — still broken after the 2026-09-23 inline-grid
  fix.** That fix sized the panel to its own content correctly, but missed
  the actual cause of "have to scroll left/right and can't tell which
  number matches which label": the *table itself* is wider than a phone
  screen (Date/thumbnail/Order/Revenue/Fees/Shipping/Profit, deliberately
  horizontal-scroll on mobile — see the pass above), so after scrolling
  right to tap "Fees", the expanded panel rendered back at the row's
  natural left edge — off-screen from wherever the user had scrolled to.
  Fixed properly this time with `position: sticky; left: 0` on the panel's
  wrapper (`OrdersTable.tsx`) so it stays pinned to the visible left edge
  of the scroll area no matter how far right the row's been scrolled —
  every number now sits right next to its label with no extra scrolling.
- **`/api/stripe/portal` 500 error** ("Manage billing" button, both
  desktop and phone) — wrapped in try/catch so it degrades to a dashboard
  banner instead of a raw crash; the real cause is still unconfirmed (two
  live-mode-switch-related candidates — see that route's header comment
  for both and how to tell them apart from Vercel's function logs).
- **Manage Costs page** — "Typical shipping" sat too close to the Cost of
  goods editor above it (given its own top border + more top padding now)
  and didn't make clear it's the seller's own cost, not what the buyer
  pays — relabeled "Typical shipping cost (to you)" plus an info tooltip
  (`.info-tip` in `globals.css`, native `title=""`, no new dependency).
- **Sign-in redesigned** — the nav's "Sign in" link used to anchor to the
  landing page's bottom signup section (titled "Start your free trial"),
  confusing for a returning user. Now a real dedicated page,
  `src/app/auth/signin/page.tsx`, reusing `SignInForm` with a new
  `showTermsCheckbox={false}` prop so a returning user isn't asked to
  re-click "I agree to the Terms" every sign-in (shown as plain disclosure
  text there instead). This still can't distinguish a genuinely new signup
  from a returning sign-in before the email's submitted — same underlying
  limitation as the "Separate sign-up from sign-in" backlog item above,
  which is the fuller fix if that distinction ever needs to be real
  (e.g. different post-submit copy, or actually blocking a browsers from
  creating a new account from the sign-in page).

Also not yet re-verified on a real device after committing, same
device_bash caveat as above.

## Etsy API access — path forward

Etsy's Open API v3 has three access tiers (source:
[developers.etsy.com](https://developers.etsy.com/documentation/),
[Seller App registration guide](https://help.etsy.com/hc/en-us/articles/41918478450967-How-to-Register-a-Seller-App-with-Etsy-s-API)):

1. **Seller App** — single shop only, read/write your own shop's data.
   Requires an active Etsy shop in good standing, no existing app already
   registered. Approval is near-instant ("usually within a few minutes").
   Cannot serve other sellers or be a commercial platform.
2. **Personal App** — beyond one shop, limited scale. No shop requirement.
   Goes through a deeper (manual) review than Seller App; no published SLA.
3. **Commercial Access** — required for MarginSnap's actual product (any
   seller connects their own shop via OAuth). Two-step: first get a Personal
   App approved, then request Commercial Access from "Apps You've Made" on
   that approved app. Reviewed manually; Etsy doesn't publish a timeline
   ("review time may vary"), and developer community reports (GitHub
   discussions on `etsy/open-api`, Etsy's own community forum) describe
   waits from a few days to several weeks under similar manual reviews —
   treat that as a rough, unofficial range, not a guarantee.

**What to do today:**
- Register a **Seller App** now, against the friend's real (already-active)
  shop with the two test purchases. This should approve in minutes and is
  enough to unblock the very first task from README.md: log a real
  `/receipts` response and fix whatever field names in `etsy.ts`/`sync.ts`
  don't match Etsy's actual response shape. This path is for verification
  only — it can never become the product's access, since it's single-shop.
- In parallel, register a **Personal App** under MarginSnap's own developer
  identity (not the friend's shop) with a clear description of the intended
  use (a profitability calculator for Etsy sellers). Avoid "Etsy" in the app
  name; review criteria mention trademark distinction, no screen-scraping,
  OAuth for private data, and proper naming/artwork.
- Once the Personal App is approved, request **Commercial Access** on it.
  Having the scaffold's existing `/privacy` and `/terms` pages live at a
  real, reachable URL before requesting this will help — commercial review
  looks for exactly that kind of thing.
- This Commercial Access request is the one to submit early and expect to
  wait on — it's the long pole, not the Seller App verification step.

### Personal App registration — exact form, and can it be submitted today

Yes — no live deployment is needed. Register at
[etsy.com/developers/register](https://www.etsy.com/developers/register)
(requires signing in with an Etsy account). Reported form fields (source:
third-party walkthroughs plus Etsy's own Quick Start Tutorial, since the live
form itself sits behind login and isn't fetchable directly):

- **App name** — avoid using "Etsy" in it (a common rejection reason).
- **App description** — short explanation of what it does.
- **Application website** — marked "if available," i.e. optional. Nothing
  here requires a deployed, publicly reachable site yet.
- **User type** — who will use it (e.g. "Just myself or colleagues"). For
  today's registration, answer this honestly as solo/development use — the
  separate Commercial Access request later is where the multi-seller product
  gets described.
- **App category** — e.g. "Seller Tools."
- **Commercial vs non-commercial** — mark non-commercial for this Personal
  App; commercial framing belongs in the later Commercial Access request,
  not here.
- A captcha.
- **Callback/redirect URI** — can be a `localhost` address (Etsy's own Quick
  Start Tutorial uses `http://localhost:3003/oauth/redirect`), and can be
  added or changed after initial registration. Whatever's registered must
  match the `redirect_uri` sent in the OAuth request character-for-character
  (protocol, trailing slash, everything) — the most common integration
  error is a mismatch here, not a registration problem.

What happens after submitting: a keystring and shared secret are typically
issued immediately, even while the app shows "Pending Personal Approval."
Based on developer reports (GitHub `etsy/open-api` discussions), full
OAuth-authenticated calls tend to start working somewhere between about a
week and two weeks after that — not an official SLA, just what people
report.

## In-app feedback (added 2026-10-28)

- Floating "Feedback" button on every dashboard and admin page (`src/components/FeedbackWidget.tsx`, mounted from `src/app/dashboard/layout.tsx` and `src/app/admin/layout.tsx`); the same form is also at `/dashboard/feedback`.
- Submissions go to `POST /api/feedback`: saved in the `feedback` table, then a best-effort notification email to `FEEDBACK_NOTIFY_EMAIL` (default hello@marginsnap.app) with Reply-To set to the user's address.
- Attachments: up to 5 images/videos, 25 MB each. The browser uploads straight to a PRIVATE Supabase Storage bucket `feedback-attachments` (created automatically on first use) through a signed upload URL from `POST /api/feedback/upload-url` - Vercel functions cannot take bodies over ~4.5 MB. Only paths are stored in `feedback.attachments`. Needs `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in Vercel (server-only); without them attachments are switched off and text feedback still works. Files are not deleted automatically.
- Admin: `/admin/feedback` - filter by status (Open = new + planned, New, Planned, Done, Dismissed, All) and type, per-item status dropdown, private note, attachment previews via one-hour signed links.
- Migrations: `20261028150000_add_feedback` (table, with RLS enabled) and `20261028180000_feedback_attachments_notes` (attachments + notes columns).



## Sign-up, checkout and invoicing changes (2026-10-28)

- The landing page's pricing card and sign-up form share one anchor (`#start`), with tighter spacing so the whole offer is visible after clicking "Start free trial". The form button says "Sign up".
- Sign-up vs sign-in: `sendVerificationRequest` in `src/lib/auth.ts` sends a "Welcome to MarginSnap - confirm your email" message (and `/auth/confirm?n=1` shows matching wording) when no user exists for the address; returning users get the normal sign-in email. It is still the same NextAuth email flow.
- `/auth/signin` has a header with a close (X) link and the standard footer.
- Stripe Checkout collects the billing address and optional business name + tax ID (`tax_id_collection`). Automatic tax is off until `STRIPE_AUTOMATIC_TAX=true` is set in Vercel (only after Stripe Tax and its registrations are configured in the Stripe dashboard).

## Closed beta and waiting list (2026-10-28)

- Automatic switch (src/lib/beta.ts, getBetaStatus). Sign-ups are open until the 5 Etsy Personal Access spots are taken (own shop included); then the site shows "beta full" and the waiting list. Taken = connected shops + non-admin sign-ups with a running trial and no connected shop + unused invitations. Env SIGNUPS_OPEN overrides: "true" always open, "false" always closed, unset = automatic.
- When full, the signIn callback in src/lib/auth.ts lets through existing users and emails whose waiting-list entry is "invited" or "joined"; everyone else gets AccessDenied, which SignInForm turns into the waiting-list form. Landing page and /auth/signin switch wording; the public nav says "Get started" in both states (static pages, no DB read).
- Public POST /api/waitlist (honeypot, 100 new entries per 10 min cap, always answers ok). Table "waitlist" (model WaitlistEntry): waiting / invited / joined; joined is set in events.createUser.
- Admin page /admin/waitlist: mode, spots taken with breakdown, invite by email, invite / re-send / remove per row.
- Commercial Access from Etsy is needed before more than 5 shops can connect; after approval set SIGNUPS_OPEN=true.

## Stripe tax, invoices and customer portal (2026-10-29)

- Seller: Lenis res, MB (company code 302896460, VAT LT100007253217), Antakalnio g. 17, Vilnius. Stripe Tax Basic, registration Lithuania, type VAT, "Small Seller (EU)" (home-country VAT for EU consumers under the EUR 10,000 cross-border limit), collecting since 2026-10-28. Not registered for OSS; revisit when non-Lithuanian EU consumer sales approach EUR 8,000 per year.
- Checkout uses automatic tax only when `STRIPE_AUTOMATIC_TAX=true` in Vercel (stored as Secret). Behaviour verified: Lithuanian consumer 21% VAT; EU business with a valid non-LT VAT ID and matching billing country 0% reverse charge; LT VAT ID with LT address 21%; non-EU no VAT. Stripe decides by billing address.
- Price: 9.99 USD per month excl. VAT. Invoices are in USD, the VAT amount is also shown in EUR (Stripe's own rate, close to the ECB rate; `filing_exchange_rate` is in the Tax itemized export).
- Invoice numbering: one account-wide series, prefix D80OZBD7 (D80OZBD7-0001 ...). Credit notes are `<invoice>-CN-01` and reference the original invoice. Account Tax ID (LT VAT) is set as default so the VAT number prints. Company code is printed through Settings > Business > Public details (customer support address, line 1).
- Refunds are issued as credit notes with a refund to the original payment method. The first three live invoices (D80OZBD7-0001 to -0003) were own test payments, all refunded with credit notes; they are real documents in the series and were sent to the accountant.
- Customer portal (billing.stripe.com) is configured: invoice history, payment methods, cancel at end of billing period (with reason), name, billing address and phone editable (enable Tax ID there too so business buyers can add a VAT ID), plan switching off. `/api/stripe/portal` sends subscribers there.
- Accounting: new Rivile project MSNAP. Each month send the accountant the Stripe Tax itemized export (Tax > Locations > Export transactions) by the 20th. VAT return FR0600 (line 11 and 29 for 21% sales, line 20 for supplies outside Lithuania); EU business buyers also go in FR0564 (line 18) by the 25th.
- Privacy: orders store only dates, items, amounts and fees. No buyer names, emails or addresses are stored (stated in /privacy).
