# Code Review — Substrata Sound Works

Reviewer: code-reviewer (Phase 5). Read-only; detect-and-report, no fixes.
Scope per orchestrator: correctness, React/Next pitfalls, accessibility, smells.
Security (XSS/eval/links/debug-logs), production build, and runtime-cleanliness
across 16 routes were already cleared upstream and were not re-audited in depth.

Counts: **P0: 0 · P1: 2 · P2: 5 · P3: 6**

The codebase is genuinely strong: the adapter layer is disciplined (nothing
bypasses `getAdapter()`), the mock-adapter methods are correct, the verify
resolver is a clean discriminated union with honest error/flagged separation, the
GSAP layer uses `useGSAP` + `gsap.matchMedia` with proper context cleanup and
no un-driven `opacity:0`, and "color is never the only signal" is held everywhere
(VerdictMark shapes, StatusPill dots, EligibilityStrip word+icon+layout). The
findings below are real but localized; none block the build.

---

## P0 — none

No security, data-corruption, or throws-on-load defects found in the reviewed
surfaces. (Build + runtime were pre-cleared; this review adds no P0.)

---

## P1 — should fix (feeds the fix plan)

### P1-1 · Date-only strings formatted without a fixed timezone → hydration mismatch + wrong day
`lib/format.ts` is the canonical formatter module, yet date formatting is split
and inconsistent. The seed stores **date-only** strings (`releaseDate`,
`mintDate`, `addedAt`, e.g. `"2025-04-18"`; see `lib/data/mock/seed/allowlists.ts`).
`new Date("2025-04-18")` parses as **UTC midnight**, and `.toLocaleDateString()`
**without `timeZone: "UTC"`** renders in the runtime's local zone — so a server in
UTC and a browser in US time (UTC-5/-8) render the **previous day**, which is both
a wrong date and a **React hydration mismatch**. `VerifyResult.tsx` (lines 45-53,
184) and `drop-format`/`format.ts:formatMatic` already do this correctly
(`T00:00:00Z` + `timeZone:"UTC"`), proving the intended pattern. These do NOT:
- `app/pressings/[slug]/_components/format.ts:46` `formatReleaseDate` (and `:57` `formatReleaseMonth`)
- `app/collector/_components/CollectorShell.tsx:90` `formatDate` and `:95` `formatDateShort`
- `components/admin/AllowlistsClient.tsx:109` `formatDate`
- `app/admin/royalties/types.ts:67` (date helper)
- `app/admin/collections/collection-view.ts:260`
Fix: route all date-only formatting through one helper that does
`new Date(\`${iso}T00:00:00Z\`)` + `{ timeZone: "UTC", ... }` (extend `lib/format.ts`).
(Datetime ISO strings in the verification log are timestamps and may stay local;
the bug is specifically the date-only fields rendered inside components.)

### P1-2 · Collector "error" state is unreachable and its retry button is a no-op
`app/collector/_components/CollectorShell.tsx`. `ConnectionState` includes
`"error"` and there is a full error render (lines 988-1004), but **no code path
ever sets `connState` to `"error"`** (`handleConnect`/`handleDemoSwitch` only set
`loading`→`connected`), so the documented error state is dead. Worse, the retry
button (line 999) does `setConnState("loading"); setTimeout(() => setConnState("error"), 1000)`
— it loops back to error and **never recovers**, so if the state were ever
reached the user is stuck. Fix: either drive a real error path (e.g. a demo
wallet that fails) and make retry re-run `handleConnect`, or remove the dead
state. The brief lists `error` as a required state, so wiring it is preferable.

---

## P2 — fix when convenient

### P2-1 · Form errors not associated with their inputs (aria-describedby)
Only 4 `aria-describedby` links exist app-wide; several validated forms announce
an error visually/`role="alert"` but never tie it to the field, so AT users on the
field don't hear why it's invalid:
- `app/admin/royalties/SplitEditor.tsx` — the share `<input type=number>` (line 212)
  has no `aria-describedby` to the coral total/validation message (line 275).
- `components/admin/AllowlistsClient.tsx` — `AddAddressForm` input (line 615) sets
  `aria-invalid` but no `aria-describedby` to `FieldError` (line 655); the composer
  selects/inputs (lines 1082, 1162, 1176, 1197) likewise set `aria-invalid` with no
  link to their `FieldError`s.
Good reference: `ManualCodeForm.tsx` (lines 82-83) and `CollectorShell` TransferForm
(line 396) do this correctly. Fix: add an `id` to each error node and
`aria-describedby={err ? id : undefined}` on the control.

### P2-2 · Heading order skips a level (h1 → h3) in card grids
`components/JacketCard.tsx:197` titles are `<h3>`; on `/pressings` the page `<h1>`
is "Pressings" and the catalog jumps straight to card `<h3>` with no `<h2>`
(`app/pressings/page.tsx`, `CatalogClient`). Same on `/collector`: the populated
summary is `<h1>` (`CollectorShell.tsx:1136`) and `EditionCard` titles are `<h3>`
(line 518) with no intervening `<h2>`. `CatalogTeaser`/`FeaturedDrop` nest cards
under an `<h2>` so they're fine. Fix: demote card titles to `<h4>` under an h2/h3
section heading, or give each grid a (possibly visually-hidden) `<h2>` so the
outline doesn't skip.

### P2-3 · DemoSwitcher dropdown is `absolute` with no positioned ancestor
`app/collector/_components/CollectorShell.tsx:1348` — the empty-state demo dropdown
uses `absolute mt-8` but its parent chain has no `relative`, so it positions
against the nearest positioned ancestor (or the viewport), landing in the wrong
place. The populated-view demo dropdown (line 1173) avoids this by being in normal
flow. Fix: add `relative` to the `DemoSwitcher` wrapper (or make it flow like the
other one).

### P2-4 · `EditionFacts` retry re-mounts via `key` but cannot actually fail
`app/pressings/[slug]/_components/EditionFacts.tsx` wraps the on-chain pills in a
class error boundary (`FactsBoundary`) with a retry that bumps a `key` (lines 124,
174-175). The mechanism is correct, but nothing inside can throw (the values are
plain seed strings), so the entire boundary + retry is unreachable UX — fine as a
resilience contract, but note it is currently decorative. Not harmful; flagged so
the fix-plan knows it is not exercised. (No change strictly required.)

### P2-5 · `setQuantity` does not re-clamp if `maxQuantity` changes
`app/drop/[slug]/_components/drop-machine.ts:229` clamps to `[1, maxQuantity]` only
on user change. `maxQuantity` is static per drop today, so this never bites, but if
the cap ever became dynamic, an already-set `quantity` above a lowered cap would
persist. Low-risk; a derived clamp at read time would be safer.

---

## P3 — nits

- **P3-1 · Unused export.** `PUBLIC_NAV` is exported from
  `components/ui/nav-bar.tsx:289` but imported nowhere (only used internally).
  `isItemActive` is also exported but unused externally. Drop the exports (or the
  symbols) if not part of a public surface.
- **P3-2 · Duplicate ETH/USD formatters (copy-paste drift across surfaces).** Three
  near-identical money formatters exist: `lib/format.ts:formatEth`,
  `app/pressings/[slug]/_components/format.ts:ethToUsd` (rate 3300),
  `app/admin/royalties/types.ts:fmtEth`/`fmtUsd` (its own `USD_PER_ETH`). The USD
  reference rate is defined in two places and could drift. Consolidate into
  `lib/format.ts` (one `formatEth`, one `formatUsd(eth)`, one rate constant).
- **P3-3 · `pad3` redefined in ~5 files.** Identical `String(n).padStart(3,"0")`
  lives in `VerifyResult.tsx:40`, `CollectorShell.tsx:85`, `JacketCard.tsx:98`,
  `format.ts:18`, plus inline `padStart(3,"0")` elsewhere. Promote the one in
  `format.ts` and import it. (`reuse-hunter` may also catch this.)
- **P3-4 · Array-index `key` over real (reorderable) data.** Mostly benign
  (skeletons, static step lists), but `CollectorShell.tsx:279` (provenance entries)
  and `VerifyResult.tsx:341` (flagged steps) key by index; provenance especially is
  real data that could reorder. Prefer a stable field (e.g. `entry.txHash ?? \`${entry.event}-${entry.date}\``).
- **P3-5 · `error.tsx` console.error is fine; one boundary log is intentional.**
  `app/error.tsx:12`, `app/pressings/[slug]/error.tsx:30`, and
  `EditionFacts.tsx:64` (`componentDidCatch`) log errors — these are legitimate
  error-boundary diagnostics, NOT stray debug logs, and should stay. Listed only so
  the count of `console.*` (3) is not mistaken for the "0 debug logs" gate slipping.
- **P3-6 · `void allDrops` / dead intermediate.** `app/page.tsx:120` computes
  `allDrops` then `void allDrops` ("reserved for richer empty-state copy"). It is
  dead today; remove or use it. (`dead-code-hunter` territory.)

---

## Notably correct (spot-checked, no action)

- `lib/data/mock/mock-adapter.ts` — every method matches the `DataAdapter`
  contract; `getX(slug/id)` find-or-`null` is correct; filter predicates
  (`listVerifications`) are right; mock mint/transfer/payout/airdrop return the
  documented `{ ok: true, txHash }` shapes.
- `lib/verify-resolution.ts` — claimed-tag and error-sentinel classification,
  null/throw → error vs flagged separation, and the deterministic `coverSeed` are
  all sound; never throws.
- `useMintFlow` / `useVerifyReveal` / `useHeroDevelop` — timers cleared on unmount,
  `failNext` read via a live ref synced in an effect (not in render), GSAP cleanup
  via context, reduced-motion via `matchMedia`.
- Server/client boundaries — server pages await the adapter and pass plain props;
  `"use client"` is on the islands only; `useSearchParams` consumers
  (`CatalogClient`, verifications) sit under `<Suspense>` in their pages.
- Modals are all the Base UI `Dialog` (real focus trap, Escape, restore, scrim);
  no hand-rolled `role="dialog"` popovers. The wallet picker and destructive
  transfer/payout/airdrop confirms are correctly modal, not anchored popovers.
- `CatalogClient` derives filter state from the URL and uses the
  set-state-during-render reset pattern correctly (no effect, no cascade).
