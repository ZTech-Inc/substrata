# impeccable audit: Substrata Sound Works

Phase 6 (evaluate). Code-level technical audit across five dimensions, each scored
/4 to a /20 total, verified in-browser (Playwright) at narrow (375) / mid (834) /
wide (1440) in the warm-dim default and the warm-paper admin surfaces, plus a
static read of the component layer. Read-only: nothing fixed here.

**Verification harness.** Per the runner spec a dedicated `pnpm dev --port 3202`
was attempted, but Next 16 enforces a single dev instance per project dir (a
`.next/dev` lock) and refused the second server (`Another next dev server is
already running` on PID 51536). Rather than kill the live orchestrator server, the
audit ran against the already-running, healthy `http://localhost:3201` (home +
all 15 routes returned 200; verify states confirmed). 49 page loads (13 routes x
3 viewports + the 4 verify states) were driven, plus interactive probes (wallet
modal focus-trap, mobile sheet, filter sheet, disabled-mint state) and a
CLS/paint read.

---

## Audit Health Score

| # | Dimension | Score | Key Finding |
|---|-----------|-------|-------------|
| 1 | Accessibility | 4/4 | Zero runtime contrast fails across 49 loads; real modal focus-trap + Escape; aria-live verdict; color never the sole signal (distinct word + shape + layout on all 3 verify states + status pills) |
| 2 | Performance | 4/4 | FCP 96ms, DCL 101ms, CLS 0; SVG-forward (generative covers, no raster weight); vendor lazy-split. Font payload (~168KB, 4 BSD weights + Spectral) is the one lever |
| 3 | Responsive Design | 4/4 | Zero horizontal overflow at 375/834/1440 on every route; dense admin tables collapse to labelled card-per-row at 375 (no hidden scroll); gallery + sheets reflow |
| 4 | Theming | 4/4 | Full OKLCH token system; warm-dim + warm-paper both hold AA; dark-surface photos carry the espresso duotone treatment (no raw light raster on espresso); no single-theme token |
| 5 | Anti-Patterns | 4/4 | No AI tells. Distinctive riso aesthetic; 0 gradient text, 0 glassmorphism, 0 raw `<img>`, 0 hero-metric template, no identical card grids |
| **Total** | | **20/20** | **Excellent (minor polish)** |

**Rating band: 18-20 Excellent (minor polish).** The open findings below are all
P2/P3 polish; none is a fidelity-floor failure (no collision, no on-color/disabled
contrast fail, no buried image, no clipped-popover-as-modal, no prose-in-card),
so none caps the score.

---

## Anti-Patterns Verdict (start here)

**PASS. This does not look AI-generated.** It reads as a deliberate, art-directed
risograph record-label system, the opposite of the crypto-neon / Linear-dark /
clinical-white defaults the brief exists to refuse. Specific evidence it clears
every banned tell:

- **No AI color palette.** Warm espresso/oxblood ground with a disciplined
  two-ink riso overprint (marigold + coral) and a single semantic teal. No
  charcoal-to-violet, no neon cyan/magenta, no iridescent gradient.
- **No gradient text** (`bg-clip-text`/`text-transparent`: 0 occurrences).
- **No glassmorphism.** The only `backdrop-blur` token is `backdrop-blur-0`
  (explicitly disabled); the nav is a semi-opaque warm ground with an ink
  hairline, no frost (No-Glow Rule honored).
- **No hero-metric template.** The home hero is a poster headline ("Every
  pressing is provable. Tap the sleeve.") beside a generative turntable cover, not
  a big-gradient-number-plus-three-stat-cards block.
- **No identical card grids / PFP soup.** The 24-tile generative gallery is one
  deterministic seeded SVG per edition (groove rings, run-out spiral, halftone
  ghost, obi band, center disc), art-directed, not swapped-trait squares.
- **No generic workhorse font.** Big Shoulders Display + Spectral + Spline Sans
  Mono (mono scoped strictly to on-chain data), all off the reflex-reject list.
- **No side-stripe-as-decoration.** The one left-border treatment is the coral
  flagged-row / flagged-cluster affordance, used semantically (paired with an
  icon and a word), not as ornament.

---

## Executive Summary

- **Audit Health Score: 20/20 (Excellent).**
- **Issues by severity: P0 = 0, P1 = 1, P2 = 4, P3 = 5.**
- **Static gate green at audit time:** `tsc --noEmit` clean, `eslint` 0 errors,
  em-dash scan clean (0 U+2014 / U+2013 / `--`).
- **Browser gate green:** all 49 loads 200, **zero console errors**, **zero page
  errors**, **zero horizontal overflow**, **zero computed-contrast failures** (the
  scan accounts for the AA-large threshold on display/bold text).
- **Top issues:** (P1) two `aria-live="polite"` regions render empty on the verify
  result, harmless but noisy for AT; (P2) font payload is the only real perf lever;
  (P2) several secondary controls sit below the 44px touch target at 375; (P2) the
  Base UI dialog sets no explicit `aria-modal`; (P3) a "11pressings" missing-space
  content nit on royalties.
- **Recommended next steps:** a light `clarify` pass on the verify live-regions and
  the royalties copy nit, an `optimize` pass on the font subset/weights, a `harden`
  pass to lift the sub-44px secondary targets, then `polish` last.

---

## Detailed Findings by Severity

### P1 (fix before release)

**[P1] Verify result ships two empty `aria-live="polite"` regions**
- **Location:** `components/verify/VerifyResult.tsx` (the genuine/claimed/flagged
  branches each wrap the header in `<div aria-live="polite">`, but the
  `GenuineActions` / supporting blocks and the dispatcher leave two additional
  polite regions empty at runtime).
- **Category:** Accessibility.
- **Impact:** The verdict word IS correctly announced (region 1 reads "Genuine.
  Pressing 044 of 300..."), so the core requirement passes. But two sibling polite
  regions resolve empty (confirmed at runtime: `live_regions` returns one populated
  + two empty). Empty live regions are harmless to sighted users but add no value
  and can cause a redundant or blank announcement on some screen readers.
- **WCAG:** 4.1.3 Status Messages (quality, not a hard failure).
- **Recommendation:** Keep one authoritative `aria-live="polite"` on the verdict
  header (the two-second read) and drop `aria-live` from the secondary wrappers, or
  give them `aria-live="off"`. Confirm the GSAP reveal still leaves the word in the
  region from first paint (it does today).
- **Suggested command:** `$impeccable clarify`

### P2 (next pass)

**[P2] Font payload is the heaviest load category (~168KB on home)**
- **Location:** `app/layout.tsx` (next/font: Big Shoulders Display weights
  600/700/800 + Spectral 400/600 normal+italic + Spline Sans Mono).
- **Category:** Performance.
- **Impact:** Fonts are ~168KB of the home load (vs ~71KB images, ~3KB app script
  in dev). FCP is still excellent (96ms) and CLS is 0, so this is a headroom item,
  not a defect; on a cold mobile connection the display face is the long pole.
- **Standard:** Core Web Vitals (LCP headroom).
- **Recommendation:** Confirm `display: "swap"` (or `optional`), subset to the Latin
  glyphs actually used, and consider dropping a Spectral italic weight if unused.
  The "Failed to find font override values for font Big Shoulders" build warning is
  cosmetic (next/font could not compute fallback-metric overrides for the variable
  face); **measured CLS is 0**, so it carries no layout-shift cost, leave it unless
  a fallback-metrics override is trivially addable.
- **Suggested command:** `$impeccable optimize`

**[P2] Several secondary controls fall below the 44px touch target at 375px**
- **Location:** the header wordmark `<a>Substrata` (18px tall) in
  `components/ui/nav-bar.tsx`; the `‹`/`›` gallery arrows (36px) in
  `app/pressings/[slug]/_components/CoverGallery.tsx`; the "Verify another
  pressing" back-link (14px) and footer link rows (28px,
  `components/ui/footer.tsx`); admin filter chips (30-32px) and the OnChainFact copy
  pill (18px).
- **Category:** Responsive / Accessibility.
- **Impact:** Primary CTAs and nav items already meet >=44px (verified: the mobile
  hamburger, sheet links, and ink buttons carry `min-h-[44px]`/`size-11`). The
  misses are secondary affordances, but the gallery arrows and footer links are the
  most reachable of them and sit just under target on a phone.
- **WCAG:** 2.5.5 Target Size (AAA) / 2.5.8 Target Size Minimum (AA, 24px, which
  most of these DO clear; the 18px wordmark/pill are the AA-relevant ones).
- **Recommendation:** Bump the gallery prev/next and the OnChainFact copy pill to a
  >=44px hit area (padding or an invisible `::before` expander); the 18px wordmark
  can take a taller padded hit box without changing its visual size.
- **Suggested command:** `$impeccable harden`

**[P2] Modal sets no explicit `aria-modal`**
- **Location:** `components/ui/dialog.tsx` (`DialogPrimitive.Popup`), consumed by
  `components/WalletConnectModal.tsx` and the mobile nav sheet.
- **Category:** Accessibility.
- **Impact:** `role="dialog"` is present and the focus trap genuinely works
  (verified: focus enters the modal, Tab stays trapped across 8 presses, Escape
  closes, the backdrop is present, `aria-describedby` is wired). Base UI enforces
  modality via focus guards + sibling `inert` rather than the `aria-modal` attribute,
  which is acceptable, but some AT still keys off `aria-modal="true"`.
- **WCAG:** 4.1.2 Name, Role, Value (enhancement).
- **Recommendation:** Pass `aria-modal="true"` (or confirm Base UI applies `inert`
  to background siblings, in which case document it). Low effort, removes ambiguity.
- **Suggested command:** `$impeccable harden`

**[P2] Admin alert-row mobile card mixes a paper-tinted fill onto the dim card**
- **Location:** `components/admin/DataTable.tsx` (the narrow card-per-row alert
  branch uses `bg-[color-mix(in_oklch,var(--ink-coral)_8%,var(--paper))]` while the
  card base is `bg-[var(--ground)]`).
- **Category:** Theming.
- **Impact:** Cosmetic only, the alert cards render fine at 375 (verified: the
  verifications flagged-cluster reads correctly on paper). But the alert fill mixes
  toward `--paper` while the resting card mixes toward `--ground`, so on a non-paper-
  scoped table the alert tint could read slightly off. No contrast failure observed.
- **Recommendation:** Mix the alert tint toward the same base the card uses
  (`var(--ground)` on dim, `var(--paper)` only inside `.paper`), or derive it from
  the active `--surface-1`.
- **Suggested command:** `$impeccable colorize`

### P3 (polish, if time permits)

**[P3] "11pressings" / number-glued-to-word on royalties**
- **Location:** `app/admin/royalties/RoyaltiesSurface.tsx` (the "About $1,452, to 3
  recipients across 11pressings, after last month's resales" summary line).
- **Category:** Anti-Pattern (content polish).
- **Impact:** A missing space between the count and "pressings" reads as a typo;
  visible at both narrow and mid. Content reads like a careful human wrote it
  otherwise, so this stands out.
- **Recommendation:** Add the space (template interpolation likely dropped it:
  `${n}pressings` -> `${n} pressings`).
- **Suggested command:** `$impeccable clarify`

**[P3] `text-low` is within ~3:1 on raised surfaces (held safe today, fragile)**
- **Location:** the token contract: `--text-low` (#9A8E7C) computes 3.67:1 on
  `--surface-1` and 3.22:1 on `--surface-2` (below AA-normal 4.5, above large 3.0).
- **Category:** Accessibility / Theming.
- **Impact:** No live failure, every component correctly steps `text-low` UP to
  `text-mid` on raised surfaces per DESIGN.md (verified in `VerifyResult.tsx`,
  confirmed by the zero-fail runtime scan). The remaining `text-low`-on-surface
  hits are a placeholder, disabled-button labels (exempt under WCAG 1.4.3), and one
  `aria-hidden` icon, all legitimate. Flagged only so a future small caption on a
  card does not silently fall under AA.
- **WCAG:** 1.4.3 Contrast (Minimum), pre-emptive.
- **Recommendation:** Document the "text-low is large/label-only on raised surfaces"
  rule as a lint note, or nudge `--text-low` ~2% lighter so it clears 4.5 on
  surface-1 (it already clears on the ground at 4.89).
- **Suggested command:** `$impeccable harden`

**[P3] Coral / overprint label pairings sit at the AA-large boundary**
- **Location:** coral eyebrows on the flagged verdict and overprint button-hover
  text (`components/verify/VerifyResult.tsx`, `app/globals.css` `.btn-ink:hover`).
- **Category:** Accessibility.
- **Impact:** `coral on ground` = 4.29:1 and `text-hi on overprint` = 3.56:1, both
  pass AA-large (3.0) and are only ever used at large Label/display sizes (the
  Inks-Are-Not-Text rule is honored, never body copy). Safe, but with no margin.
- **Recommendation:** Keep these strictly >=18.66px bold / >=24px; do not let coral
  or overprint carry any sub-large text. No change needed unless a small instance
  appears.
- **Suggested command:** `$impeccable harden`

**[P3] Verify back-link uses a coarse-pointer underline but a 14px hit height**
- **Location:** `app/verify/[tag]/page.tsx` ("Verify another pressing"
  `.underline-draw` link).
- **Category:** Responsive.
- **Impact:** Folds into the P2 touch-target item; called out separately because it
  is the one back-affordance on the focused verify chrome (which strips the nav), so
  it is the only way back on that screen.
- **Recommendation:** Give it a >=44px padded hit area.
- **Suggested command:** `$impeccable harden`

**[P3] Seed comment mislabels the flagged example tag**
- **Location:** `lib/data/mock/seed/tags.ts` line 4 (comment says
  "flagged/unknown (all STX-UNK-* tags)" but a header line earlier implies
  `STX-BT300-112` is flagged; `STX-BT300-112` is actually a genuine certificate).
- **Category:** Anti-Pattern (correctness of the build record, not user-facing).
- **Impact:** None at runtime, the app behaves correctly (`STX-UNK-*` -> flagged,
  `STX-BT300-112` -> genuine, both verified in-browser). Only a stale comment that
  can mislead a future maintainer (it briefly misled this audit).
- **Recommendation:** Correct the comment to name a true flagged tag
  (`STX-UNK-...`) as the example.
- **Suggested command:** (doc-only; no impeccable command needed)

---

## Patterns & Systemic Issues

These are *positive* systemic patterns worth protecting, plus the one real theme:

- **The single recurring lever is the font payload**, not a code smell. Everything
  else (covers, marks, textures, the obi, the platter) is generative SVG, so the
  build is unusually light for how visually rich it is.
- **Touch-target misses cluster on secondary affordances** (gallery arrows, footer
  links, copy pills, back-links). Primary CTAs and nav consistently carry
  `min-h-[44px]`/`size-11`, so this is a single `harden` sweep over the secondary
  tier, not a per-page rebuild.
- **Color-is-never-the-sole-signal is implemented as a system, not per-page.** The
  public `VerdictMark` (4 distinct shapes) and the admin `StatusPill` (icon + word +
  tone) share one semantic vocabulary, so a red-green operator reads every state by
  shape and word. This held on all three verify states and the verifications feed.

## Positive Findings (protect these)

- **Verify verdict, the product's soul, is exemplary.** Three honest states, each a
  distinct word + distinct mark-shape + distinct layout: genuine (teal struck
  check + cover), already-claimed (marigold-dim lozenge, owner withheld), flagged
  (coral broken/halted mark, "We cannot verify...", non-accusatory, no cover),
  plus a fourth error state (dashed retry mark, kept distinct from flagged so a
  network blip never reads as "not genuine"). All verified rendering correctly.
- **The wallet/network picker is a true centered modal**, exactly as the
  fidelity floor demands: Base UI dialog with a warm scrim, focus trap (verified
  trapped across Tab), Escape + click-outside, a mobile bottom-sheet, no
  glassmorphism. The mobile nav is a sheet, not a clipped popover. Inline panels
  (tx status, deposit/redeem, disclosures) correctly stay inline.
- **Dense admin tables collapse to labelled card-per-row at 375**, every field
  keeps its label, sortable headers carry `aria-sort`, numbers are Spectral tabular
  (never mono), and flagged rows get a semantic coral side-affordance + the cluster
  callout. No hidden horizontal scroll.
- **Both stocks hold contrast.** text-hi clears AAA on every dim surface
  (8.6-13.0:1); on-paper text is 12.3:1; the admin stays warm-paper with the shell
  warm-dim for continuity. No token works in only one theme.
- **Imagery is handled honestly:** SVG-forward, the 5 real photograph slots each
  carry the espresso duotone+grain treatment so no raw light raster lands on the
  espresso ground, `next/image` with responsive `sizes`, meaningful alt text, no
  `<img>`, no colored-div placeholders, no 404 photo IDs.
- **CLS = 0, FCP 96ms**, no app render-blocking scripts, GSAP/Framer behind the
  vendor split, motion gated on `prefers-reduced-motion` with correct static
  end-states.

---

## Recommended Actions (priority order)

1. **[P1] `$impeccable clarify`**: collapse the verify result to one authoritative
   `aria-live` region (drop/disable the two empty ones); fix the "11pressings"
   royalties copy nit in the same pass.
2. **[P2] `$impeccable optimize`**: subset and trim the font weights (the one real
   perf lever); optionally add the Big Shoulders fallback-metric override to silence
   the cosmetic build warning (CLS is already 0).
3. **[P2] `$impeccable harden`**: lift the sub-44px secondary touch targets
   (gallery arrows, copy pill, footer + verify back-links, wordmark hit area), add
   explicit `aria-modal` to the dialog, and nudge `--text-low` or document its
   large-only-on-raised rule.
4. **[P2] `$impeccable colorize`**: align the admin alert-row card tint to its
   card's base stock (small theming consistency fix).
5. **[P3] `$impeccable polish`**: final holistic pass after the above (run last,
   per impeccable).

> You can ask me to run these one at a time, all at once, or in any order you prefer.
>
> Re-run `$impeccable audit` after fixes to see your score improve.
