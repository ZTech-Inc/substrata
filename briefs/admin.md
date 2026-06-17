# Shape Brief: Admin Hub (`/admin`)

**Status: CONFIRMED**

Discovery answered from on-disk context (PRODUCT.md, DESIGN.md, BRIEF.md "Surfaces" + "Must-have features" + "Content requirements", and `.portfolio-factory/client-decisions.md` Phase 2 rulings, especially item 9c "Admin panel balance", item 3 "Theme commitment", item 8 "Accessibility", item 9d "Monospace scope"). No Client round-trip required: purpose, audience, content ranges, color strategy, theme, scope, and anti-goals are all decided in those documents, and the assignment itself rules the admin is in-brand (warm-paper data surfaces, riso accents), NOT clinical white SaaS, but operable and scannable for a non-coder. Visual-direction probe gate: **skipped, reason "no built-in image generation"** (confirmed by `state.json` env `codexAvailable: false`, `imageryFallback: stock-and-css-svg`).

This brief also defines the **shared admin shell** (sidebar + topbar nav, the in-brand data-dense layout). The three admin sub-surfaces (`/admin/collections`, `/admin/allowlists`, and the sibling `/admin/royalties`, `/admin/verifications`) **inherit the shell defined in section 5 here**; their own briefs spec only their page body.

---

## 1. Feature Summary

The operator hub for Naomi Castille, the non-technical owner of Substrata Sound Works, and her ten-person crew. It is the back-office landing page: at a glance she sees whether anything is wrong (counterfeit clusters, an airdrop mid-send, royalties owed to an estate), and from here she steps into the four working surfaces (collections, allowlists/airdrops, royalties, verifications). It reads like a label's back office under a fluorescent tube, ink on warm ledger paper, not a payments dashboard. The whole machine is operated with no code and no Solidity.

## 2. Primary User Action

**Read the state of the operation in about five seconds, then step into the one surface that needs her.** Naomi arrives to answer "is anything on fire, and what do I do next?" The hub surfaces the one number per concern she actually cares about (she hates "the one number buried under twelve") and routes her into collections, allowlists, royalties, or verifications. Secondary: catch a flagged-counterfeit cluster fast enough to act on it.

## 3. Design Direction

**Color strategy: Committed** (the project default; not Drenched, the data must stay scannable; not Restrained, the riso warmth carries the brand). The two inks (marigold primary, coral secondary) do real work as fills and accents and status; teal is semantic-genuine only; running data is set in the warm text tokens, never in an ink (DESIGN.md "The Inks-Are-Not-Text Rule").

**Theme scene sentence:** *"Later, in the back office under a fluorescent tube, Naomi reconciles royalties and scans the verification log for a cluster of fakes."* The shell chrome (sidebar, topbar) stays **warm-dim espresso/oxblood** for continuity with the brand; the **data canvas inside each surface is the warm paper stock** (`--paper` `#EDE3CF`) for sustained legibility under shop light (client-decisions item 3 + 9c). The shift is a shift of *stock* (ink on warm ledger paper), never "white SaaS." Never `#FFFFFF`.

**Named anchor references (objects, not adjectives):** (1) a label's printed monthly royalty statement on warm manila stock, ink-ruled, hand-totalled; (2) the back wall of a record shop, a pegboard of jacket spines and a clipboard of consignment slips; (3) a riso-printed gig-poster's information block (the small-print "doors 8pm / $12 / 21+" footer), set in the condensed poster face. These anchor "warm, printed, operable," and pointedly NOT Stripe Dashboard / Mercury / Ramp / Notion-white / a Material or Carbon enterprise admin (the named rejects, client-decisions item 6).

No probe direction was run (gate skipped); direction is taken wholesale from DESIGN.md + the Client's confirmed rulings.

## 4. Scope

- **Fidelity:** production-ready (factory `mode: full`).
- **Breadth:** the whole `/admin` hub surface **plus the shared admin shell** (nav chrome reused by all five admin routes).
- **Interactivity:** shipped-quality. The hub is mostly a read surface (summary panels + navigation); the real forms live on the sub-surfaces. The hub's own interactions are: navigate, scan, expand a summary row, dismiss/acknowledge an alert, and one quick action ("Compose an airdrop", "New collection") that deep-links into a sub-surface.
- **Time intent:** polish until it ships.

## 5. Layout Strategy

### 5a. THE SHARED ADMIN SHELL (inherited by all admin routes)

**Pattern: a persistent left sidebar (primary nav) + a slim topbar (context + identity), wrapping a paper data canvas.** This is the standard operator-console pattern because Naomi navigates between five related surfaces repeatedly; a sidebar keeps all five one click away and always visible (a top-nav-only pattern would bury them). Decided per the assignment's mandate to "define the shared admin shell so the sub-pages inherit it" and client-decisions item 9c ("shell stays warm-dim; data canvas is paper").

- **Left sidebar (warm-dim, espresso `--ground` with an oxblood seam):** the Substrata wordmark/mark at top (links to public Home, so Naomi can always get back to the storefront), then the five nav items, each Label-type (Big Shoulders Display, uppercase, 0.14em tracking, `--text-mid` at rest, `--text-hi` on hover/active) with a small lucide icon:
  - **Hub** (`/admin`, `LayoutDashboard`)
  - **Collections** (`/admin/collections`, `Disc3`)
  - **Allowlists & airdrops** (`/admin/allowlists`, `Send`)
  - **Royalties** (`/admin/royalties`, `Coins`)
  - **Verifications** (`/admin/verifications`, `ScanLine`)
  The **active item** carries a **2px marigold underline/edge rule** (the overprint registration mark, per DESIGN.md Navigation), NOT a filled pill background. A small **alert pip** (coral dot) appears on a nav item when that surface needs attention (e.g. a flagged cluster on Verifications, royalties owed past 30 days). Sidebar foot: a low-emphasis "Operating as Naomi Castille" line and a "Back to the shop" link (to `/`).
- **Topbar (warm-dim, hairline rule beneath):** the current surface title in Title type (Spectral), a left-aligned **skip-to-content** link (first focusable element on every page), a breadcrumb only where the surface has a sub-route (e.g. Collections > Bayou Telephone), and right-aligned: an environment chip reading **"Polygon mainnet"** (plain, calm, not a flashing network badge) and a small avatar. No global theme toggle (client-decisions item 3).
- **Responsive:** at mid/narrow the sidebar collapses behind a hamburger in the topbar and opens as a **mobile sheet** (left-slide drawer with backdrop + focus trap + Escape + click-outside), never a clipped popover (DESIGN.md Navigation; client-decisions item 8). Touch targets >= 44px. Skip-to-content stays first in DOM order.
- **Canvas:** the page body sits on the paper stock as one or more **paper cards** (`--paper` ground, `--border-paper` `#C9BBA0` ink hairline, Paper Card shadow `0 1px 2px rgba(90,74,58,0.22)`, `--r-md` 8px corners, visible paper grain). Text on paper is `--text-on-paper` `#2B211B` (12.3:1), secondary `--text-on-paper-mid` `#5A4A3A`. The dim shell frames the paper canvas the way a dim room frames a lit worktable.
- **Reused primitives:** `components/ui/button.tsx`, `card.tsx`, `dialog.tsx` (the centered-modal primitive), `themed-image.tsx`. New shared pieces this shell introduces (note for Phase 5 `extract`): `AdminShell` (sidebar + topbar + mobile sheet), `AdminPageHeader` (the big one-number header pattern below), `StatusPill` (teal pass / coral fail / marigold-dim running, with an icon + word, reused across collections + verifications + airdrops), `OnChainFact` (the monospace pill, the single home of mono), `DataTable` (paper-stock table with ink-hairline rows), and `PaperCard`.

### 5b. THE HUB BODY

A header band then a responsive grid of summary panels, ordered by Naomi's priority (alarm first, mission second, routine last):

1. **Page header (the one-number pattern, reused on every admin surface):** an eyebrow Label ("OPERATOR HUB"), a Title-size plain-language greeting line with the date ("Thursday, June 14. Here is the shop."), and **the single most important number surfaced large in Spectral (Title/Display weight, NOT mono)**: the count of **flagged scans in the last 7 days** with a one-line plain read ("3 scans we could not verify, all near Houston, TX, in the last 2 days"). If that number is zero, the large number is the calm "All 312 scans this week came back genuine." This is the "one number Naomi cares about" rule (client-decisions item 9c).
2. **Summary grid (responsive: 1 col narrow, 2 col mid, 2-3 col wide; panels are paper cards of unequal weight, NOT an identical 3-stat-card row, which is a banned hero pattern):**
   - **Recent verifications** (spans wide): a compact 5-row preview of the latest scans (result pill, pressing, rough location, relative time), a small honest tally (genuine / already-claimed / flagged counts this week), and a **flagged-cluster callout** when >= 3 flags share a place+window. Footer link "Open the verification log".
   - **Active drops** (the mint/claim activity): per currently-minting pressing, a row with the pressing name, a plain-figures progress read ("184 of 300 claimed, 116 remaining"), and an inline progress bar in marigold on the paper. Footer link "Manage collections".
   - **Royalties: owed vs paid** (embodies the mission, client-decisions item 4): a small two-figure readout, **earned this quarter** and **owed out to artists and estates**, in Spectral tabular figures, with one line naming the largest single amount owed ("$1,420 owed to the estate of the Soul Brothers Inc."). Footer link "Review royalty splits".
   - **Quick shortcuts:** four tactile buttons into the sub-surfaces ("New collection", "Compose an airdrop", "Set a royalty split", "Export the log"), primary/ghost mix, each a verb+object.
3. **A thin operational status strip** (optional, low-emphasis): "Metadata pinned for 14 of 14 published editions. Magic Eden render-check passed on all." in teal where all-pass, marigold-dim where a check is running, coral where one failed, with a deep-link.

Hierarchy: the alarm number is the loudest thing on the page; the mission readout is second; routine activity and shortcuts are calm. Density is "comfortable-dense": this is a scan surface, not a spreadsheet, so the hub leans a little more generous than the deep data tables on the sub-surfaces.

## 6. Key States

The shell and every panel specify: **empty, loading, populated, error**, plus the dismiss/acknowledge micro-states.

- **Empty (a brand-new label, nothing operated yet):** no published collections, no scans, no royalties. The hub does not show zeroes in a grid of dead cards; it shows a warm first-run state: header reads "The shop is set up. Press your first edition." and the summary grid collapses to a single guidance card with acknowledge + value + action copy ("No collections yet. A collection is a pressing's digital edition, its rarity sheet, its metadata. Start one and it shows up here." + "New collection" button). The empty admin is friendly, not a clinical "no data".
- **Loading:** the shell (sidebar + topbar) renders instantly (it is static chrome); the data panels show **paper-toned skeleton rows** (hairline placeholders on the paper stock, not spinners), respecting the warm surface. The big header number shows a brief skeleton bar. Skeletons settle, they do not pulse-shimmer (banned motion).
- **Populated (the realistic default):** the full grid with real figures (see Content Requirements). The flagged-cluster callout is present because the seed data includes a Houston cluster (BRIEF.md requires "at least one visible flagged cluster").
- **Error (a data panel failed to load):** the affected panel (not the whole hub) shows an in-voice error in the panel's footer region with a retry: "We could not pull this week's scans just now. The rest of the hub is fine. Try again." (what happened + reassurance + how to fix). Coral is the error semantic; the message is plain, never a stack trace, never "Error 500".
- **Alert / acknowledge micro-states:** a flagged-cluster callout and a nav alert pip can be **acknowledged** (Naomi has seen it). Acknowledged = the pip clears and the callout moves to a calmer "Acknowledged, 2 hours ago" treatment; it does not delete the underlying flags. This is a small read-state toggle, not a form.

(The hub has no heavy form, so the idle/saving/saved/error *form* lifecycle is specified in full on the three form-bearing sub-surface briefs. The hub's only write-shaped action is "acknowledge", covered above.)

## 7. Interaction Model

- **Navigate:** clicking a sidebar item routes to that surface; the active item gets the marigold edge rule; the topbar title and breadcrumb update. Keyboard: full tab order, sidebar items are real links, focus ring is the 2px marigold outline with ground-colored offset (client-decisions item 8). On mobile, the hamburger opens the sheet; Escape and click-outside close it; focus is trapped while open and returns to the hamburger on close.
- **Scan a panel:** summary rows are calm and static; hovering a row gives a Resting -> Raised Sleeve lift only on the public-feeling cards, but admin rows stay flat (data does not bounce). The flagged-cluster callout is visually loud (coral mark + word, a distinct halted treatment echoing the verify "flagged" language) so it reads instantly even to a red-green color-blind operator (word + mark + layout, never color alone).
- **Quick action:** "Compose an airdrop" etc. deep-link into the sub-surface with the relevant composer/editor pre-opened. "Export the log" triggers the verifications export (a CSV download, confirmed with a small mechanical stamp toast).
- **Acknowledge:** clicking "Acknowledge" on a cluster callout fires a small mechanical "stamp" confirmation (the same stamp motion as the on-chain-fact copy), the pip clears, the callout calms.
- **Feedback:** every action gives weighted, mechanical feedback (220-420ms ease-out, no bounce). Reduced motion collapses all of this to instant state with at most a 120ms opacity settle (client-decisions item 5 + 8).

## 8. Content Requirements

All real, plausible, internally consistent, in Naomi's plainspoken register ("everyone who bought the Soul Brothers reissue", not "users"; "a vending machine that pays the band", never Solidity). No em dashes. No Lorem ipsum. Numbers in Spectral tabular figures; **monospace ONLY for addresses/hashes/token IDs/URIs** inside the OnChainFact pill (client-decisions item 9d).

- **Header:** date line "Thursday, June 14"; the alarm number, e.g. **3** flagged scans / 7 days, plain read "3 scans we could not verify, all near Houston, TX, since Tuesday."
- **Recent verifications preview (5 rows from the 40-120-entry log):** each row = result (Genuine / Already claimed / Flagged), pressing name, rough location + relative time. Examples:
  - Genuine, *Bayou Telephone* (the Soul Brothers Inc.), New Orleans, LA, 14 min ago
  - Already claimed, *Second Line Sermon* (Tremé Brass Collective), Austin, TX, 1 hr ago
  - Flagged, *Bayou Telephone*, Houston, TX, 2 hr ago
  - Flagged, *Bayou Telephone*, Houston, TX, 3 hr ago
  - Genuine, *Dub for the Drowned* (King Hollow), Lafayette, LA, 5 hr ago
  - Weekly tally: **312 genuine, 18 already claimed, 3 flagged.** Cluster callout: "3 flagged scans of *Bayou Telephone* near Houston, TX in 48 hours. Worth a look."
- **Active drops:** *Bayou Telephone* 184 of 300 claimed (116 remaining); *Second Line Sermon* 92 of 250 claimed; *Pulse of the Lower Nine* (Cleotha Reed) presale, 40 of 150 allowlisted to mint.
- **Royalties owed vs paid:** earned this quarter **$8,640**; owed out to artists and estates **$3,210**; largest owed "$1,420 to the estate of the Soul Brothers Inc." (resale royalty rates per pressing live on the royalties surface; here it is just the two summary figures + the one named amount).
- **Operational status strip:** "Metadata pinned for 14 of 14 published editions. OpenSea and Magic Eden render-check passed on all 14." (teal); if one is mid-build, "Metadata building for *Pulse of the Lower Nine*" (marigold-dim).
- **Quick shortcuts:** "New collection", "Compose an airdrop", "Set a royalty split", "Export the log".
- **Empty-state copy:** header "The shop is set up. Press your first edition."; card "No collections yet. A collection is a pressing's digital edition, its rarity sheet, its metadata. Start one and it shows up here." + "New collection".
- **Error copy:** "We could not pull this week's scans just now. The rest of the hub is fine. Try again."
- **Identity:** "Operating as Naomi Castille". Crew names available for attribution elsewhere: Wendell Boes (mastering, partner), plus a sleeve designer, a lacquer cutter, a licensing lead (named in the About content).
- **On-chain facts that legitimately appear here** (Devon, the handoff engineer, must find them correct): the collection contract address shown in the OnChainFact pill on deep-links, e.g. `0x6B17…A0c2` on Polygon, copyable with a stamp, linking to Polygonscan. These render in mono; everything else (counts, prices, dates, percentages) is Spectral.

## 9. Recommended References

- `spatial-design.md` (the summary grid of unequal-weight panels; avoiding the identical-3-card hero).
- `typography.md` (the one-number header in Spectral not mono; the Mono-Is-On-Chain-Only and Hand-Set rules; Label-type nav).
- `color-and-contrast.md` (paper-stock contrast: text-on-paper AA/AAA; the teal/coral/marigold-dim status semantics; disabled-as-warm-neutral).
- `interaction-design.md` (the sidebar nav model, the mobile sheet, acknowledge micro-state, deep-link quick actions).
- `motion-design.md` (weighted mechanical settle, the stamp confirmation, reduced-motion collapse).
- `responsive-design.md` (sidebar -> mobile sheet; panel reflow narrow/mid/wide).
- `ux-writing.md` (the plain-language register; empty/error copy patterns; verb+object buttons).

## 10. Open Questions

- **Hub panel count at wide width:** 2 vs 3 columns for the summary grid is left to the craft runner to settle against the real seeded data so panels do not look sparse or cramped; the priority order (alarm > mission > routine) is fixed.
- **Acknowledge persistence:** whether "acknowledged" is per-session or written through the adapter is an adapter-shape decision for Phase 3.7; the UI behavior (pip clears, callout calms) is fixed here.
- **Crew sign-in:** the shell shows "Operating as Naomi Castille"; whether other crew identities are switchable is out of scope for the build (single operator assumed) unless Phase 3.7 adds it.
