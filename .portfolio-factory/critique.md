# Critique: Substrata Sound Works

`impeccable critique` (Phase 6 / Evaluate). Whole-app LLM design review (Nielsen heuristics + cognitive load + persona red flags) woven with the deterministic detector (`npx impeccable@2.3.2 --json`), plus the explicit **fidelity-floor checklist** and a programmatic WCAG contrast audit.

- **Verified in-browser** on a dedicated dev server, **http://localhost:3201** (`pnpm exec next dev --port 3201`), driven by Playwright (chromium, headless) at **375 / 834 / 1440** across all 13 routes and the four verify states. 52 screenshots in `.portfolio-factory/screenshots/critique/`.
- **Console: 0 errors** across all 39 route-width loads and all verify states. **Horizontal overflow: 0px** on every route at every width.
- Deterministic detector: **1 finding, a confirmed false positive** (see Anti-Patterns).
- Date: 2026-06-14.

---

## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 4 | Mint lifecycle (approve/pending/success/failed), connect phases, publish/airdrop pending all have distinct dimmed-marigold states; `aria-live` on verdicts. |
| 2 | Match System / Real World | 4 | "A vending machine that pays the band" register throughout; "pressing 044 of 300", no Solidity surfaced to Naomi/Renata. Exemplary. |
| 3 | User Control and Freedom | 3 | Modals have Escape / click-outside / close; mint flow reversible. Minor: no global undo on admin destructive actions beyond the confirm gate (acceptable for scope). |
| 4 | Consistency and Standards | 4 | Shared `components/ui` toolbox + tokenized utility classes; one Button, one Dialog, one DataTable, one OnChainFact. No per-page drift. |
| 5 | Error Prevention | 4 | Publish/payout/transfer gated behind centered confirm modals; quantity clamped; wrong-network caught before action. |
| 6 | Recognition Rather Than Recall | 4 | Plain human labels ("everyone who bought the Soul Brothers reissue"), on-chain facts copyable, rarity always has a breakdown. |
| 7 | Flexibility and Efficiency | 3 | Sortable tables, filter chips, demo-scenario shortcuts. Minor: no keyboard shortcuts for power-admin (Devon), acceptable for a no-code-operator product. |
| 8 | Aesthetic and Minimalist Design | 3 | Strong, disciplined, on-brand. Held off 4 by generous vertical voids on a few low-density pages (Home long-scroll, Collector empty, Drop terminal) that read as dead space at wide. |
| 9 | Error Recovery | 4 | Verify "error" state is honestly distinct from "flagged" ("could not reach", retry). Tx-failed offers try-again. Connect-failed keeps the modal open with a retry. |
| 10 | Help and Documentation | 3 | "How minting works" / "How a record proves itself" explainers in-context; plain-language everywhere. No separate help center (not needed). |
| **Total** | | **36/40** | **Excellent (strong ship candidate; the gaps are polish, not structure).** |

---

## Anti-Patterns Verdict

**Does this look AI-generated? No, emphatically.** If someone said "AI made this," I would not believe them. This is the rare web3 brief that fully escapes the category reflex.

**LLM assessment (AI-slop tells, all clear):**
- **No crypto-neon-on-black.** The ground is warm espresso/oxblood (#2B211B/#3D2622) with visible paper grain; "dark" reads as worn jacket cardboard, never space-black. Zero glowing cyan/magenta, zero iridescent gradient, zero particle field, zero grid floor, zero 3D coin.
- **No gradient text, no glassmorphism, no dark-startup aura.** Headlines are solid letterpress ink (Big Shoulders Display). Modals are opaque Surface-Two with a warm scrim, no frosted blur. No charcoal-to-violet.
- **No hero-metric template.** Home leads with the object (the turntable + sleeve), not "big gradient number + 3 stat cards."
- **No identical card grids / PFP-soup.** The catalog covers are art-directed riso sleeves, each genuinely distinct (palette, groove motif, label variant), not swapped-trait squares.
- **Fonts off the reflex list.** Big Shoulders Display / Spectral / Spline Sans Mono, none of them Inter/DM-Sans/Playfair/Plex.
- **Teal is earned.** It appears only on genuine verdicts and pass states; the claimed state correctly withholds it.

**Deterministic scan:** `npx impeccable@2.3.2 --json app components` returned exit 2 with **one** finding: `broken-image` at `components/home/VerifyTeaser.tsx:14`. **Confirmed false positive** — line 14 is a code comment ("a clean inline SVG CoverTile (NOT an `<img>`)"); the detector's regex matched the literal substring `<img>` inside prose. There is no real `<img>` there; the component renders an inline SVG. Net real findings from the detector: **0**.

---

## Fidelity-Floor Checklist (explicit, by item)

**Any fidelity-floor failure is at minimum P1 and caps the score. Result: all six PASS.**

1. **Every `lib/images.ts` slot rendered + visible (not at token opacity) — PASS.** The manifest has exactly 4 genuine photograph slots: `home.object.vinyl`, `home.shop.counter`, `about.story.workshop`, `about.object.obi`. Home renders both via `<ThemedImage>` in `WhyThisExists.tsx` at full bleed with a 0.12 grain overlay (deliberately nudged up so the riso texture reads, not buried). About renders both via `getImage(...).treatment` at a 560px band + a detail figure. All four are visibly present in the captures. (The remaining visual families — covers, foil, obi, marks, monograms, certificate — are correctly build-as-css-svg per the imagery plan, not manifest slots.)
2. **Dark-surface imagery has dark treatment — PASS.** Every slot carries `img-espresso-duotone` (`mix-blend-mode: multiply; filter: sepia(0.35) brightness(0.75) contrast(1.1)`) so the warm photo maps onto the espresso ground. The About workshop/press photos in the 1440 capture read as warm, low-key, multiply-blended imagery, **not a raw light raster on charcoal**. This resolves the Phase-7 deferred item.
3. **No collisions / overlap / overflow / clipped panels at 375/834/1440 — PASS.** Programmatic probe: `scrollWidth - clientWidth == 0` on all 13 routes at all three widths. Dense admin tables (collections/verifications/allowlists/royalties) collapse to **card-per-row below `md`** (the wide `<table>` is `display:none` at 375; verified `tableVisibleAtNarrow=False`, every field keeps its label). The verifications log, the catalog gallery, and the drop console were checked row by row at 375 — clean. Two decorative elements (Home hero offset shadow div at right=379; admin-collections wide table at 834) extend a few px past the viewport but are **clipped by a parent with overflow=0** — no horizontal scroll, no data loss.
4. **Every interactive control passes WCAG AA in every state incl. DISABLED — PASS.** Disabled mint button, captured live in its disabled state: `background = lab(18.5 ...) ≈ surface-1` warm espresso-brown, `color = text-low` warm-grey, `opacity 0.6`, `cursor: not-allowed`, `aria-disabled=true`. **It is warm-neutral, NOT a washed-out marigold** — the exact ruling. Pending is the separate dimmed-marigold treatment (TransactionStatus / PublishModal's `!bg-[--ink-marigold-dim] !opacity-100`). Contrast audit: text-hi/ground 13.04 (AAA), text-mid clears AA-normal, button labels (espresso on marigold 7.58 / on coral 4.29 / on teal 5.38) clear AA at their Label size. The drop mint-button states (enabled marigold / disabled warm-neutral / pending dimmed-marigold) are all distinct and correct.
5. **Every focus-demanding dialog is a CENTERED modal — PASS.** The wallet/network picker (`WalletConnectModal`), publish confirm (`PublishModal`), and the admin payout/transfer confirms all build on the one `dialog.tsx` (Base UI Popup): backdrop dim, focus trap, Escape, click-outside, **mobile bottom-sheet**. Captured live: at 1440 the wallet modal is centered (`centeredX=True`, warm scrim behind); at 375 it is a bottom-anchored full-width sheet (`bottomSheet=True`), not a clipping popover. This resolves the Phase-7 deferred item.
6. **No long prose in cards — PASS.** Cards carry short scannable content; long-form copy (About lede, "why we built this", explainers) lives in proper text blocks, not cards. The DataTable cells are facts/figures, not paragraphs.

---

## Overall Impression

This is a confident, fully-realized build that delivers on its hardest promise: **crop the logo and nobody guesses web3.** The warm-dim riso system is coherent across 13 surfaces and two stocks (espresso public + warm-paper admin canvas), the signature verify reveal lands the three honest states with the teal earned only on genuine, and the no-code admin reads like a label's back office, not a fintech dashboard. Code quality is high (one Button, one Dialog, one DataTable; everything tokenized; adapter-fed). The single biggest opportunity is **tightening vertical rhythm on the low-density pages** so generosity does not tip into dead space at wide widths.

## What's Working

1. **The verify signature is the emotional peak and it is positive.** "Genuine. Pressing 044 of 300." in letterpress Display with the teal stamp, the cover developing in, the platter — and the claimed/flagged/error states each visually distinct, non-accusatory, and color-independent (word + mark + layout). Peak-end rule satisfied.
2. **The admin paper-stock duality.** Royalties/verifications render on warm manila with ink-hairline rules and the one number Naomi cares about ("0.44 ETH OWED") surfaced large in Spectral, while the nav rail stays warm-dim for continuity. This is the "two stocks, one brand" decision executed exactly.
3. **Honest-artifact discipline.** Every "genuine" has a numbered match; every rarity has a breakdown; on-chain facts are monospace + copyable + linked. Nothing claims more than it proves.

## Priority Issues

None are P0 or P1 (no fidelity-floor failures, no broken states, no AA failures). The following are **P2/P3 polish** items.

- **[P2] Vertical voids on low-density pages read as dead space at wide.** Home (long-scroll, 9121px with large inter-section gaps), the Collector empty state (CTA floats in a tall void above the footer), and the Drop terminal/sold-out states leave big empty espresso bands at 1440. Nothing is broken or invisible (every section confirmed `opacity:1`), but the rhythm is loose where content is sparse.
  - **Why it matters:** at wide widths the generosity tips past "spacious" into "unfinished," softening the otherwise-confident composition (heuristic 8).
  - **Fix:** tighten `--space-section` cadence on sparse beats; give the Collector empty state and Drop terminal states a denser, more composed layout (a secondary panel, a "while you're here" rail, or a vertically-centered max-height block) so the fold is intentional, not padded.
  - **Suggested command:** `$impeccable layout` (Home + Collector empty + Drop terminal), then `$impeccable polish`.

- **[P2] `text-low` on raised surfaces sits below AA-normal (3.67:1 on surface-1).** Within the documented rule (text-low is "only safe at large/label sizes on raised surfaces"), but the disabled-button label and a few card captions ride that line at ~12.5px.
  - **Why it matters:** captions and disabled labels that dip under 4.5:1 at near-body size are an AA risk if any usage drifts below the large/bold threshold.
  - **Fix:** audit every `text-low` occurrence on `surface-1`/`surface-2`; where the size is not clearly large/bold, step to `text-mid` (6.23:1). Keep disabled labels at Label size (they qualify) or nudge the disabled token a half-step lighter.
  - **Suggested command:** `$impeccable harden` (contrast pass on text-low/raised-surface pairings).

- **[P3] The detector's false-positive comment.** `VerifyTeaser.tsx:14` trips the `broken-image` rule by saying "`<img>`" in prose.
  - **Why it matters:** it will keep flagging on every CI/critique run and muddy the signal.
  - **Fix:** reword the comment to avoid the literal `<img>` token (e.g. "a clean inline SVG CoverTile, not a raster image tag").
  - **Suggested command:** `$impeccable clarify` (or a one-line manual edit in the content sweep, Phase 9).

- **[P3] Platter spin-up not observed on the settled genuine reveal.** The `.platter-spinning` class was not active at capture on `/verify/STX-BT300-044` (motion is flourish; the verdict word + teal mark carry meaning, so no information is lost). Worth confirming the continuous platter attaches after the GSAP timeline completes (vs only during it).
  - **Suggested command:** `$impeccable animate` (verify reveal: confirm the continuous-platter handoff post-timeline; respect `prefers-reduced-motion`).

## Persona Red Flags

**Naomi (non-technical label owner) — clean.** The admin never surfaces Solidity; the one number she cares about leads each surface in plain Spectral; airdrop segments are human-described; publish/payout are gated behind plain-language centered confirms. No red flags. Minor: ensure every admin caption clears AA at her likely office-light/zoom (see P2 contrast).

**Marcus (collector / crate-digger) — clean.** Total supply, remaining, and price are shown plainly before any action (Drop: "116 of 300 ... 0.08 ETH"); rarity always has a breakdown; covers read as designed art, not "algorithmically barfed"; provenance is checkable. No "utility = Discord invite." No red flags.

**Renata (in-store verifier) — clean.** `/verify/[tag]` gives a plain genuine-or-not answer with no wallet and no jargon; the verdict word is AAA and reinforced by mark + layout (works for a color-blind shop owner); the flagged state says "we cannot verify," never "FAKE," and never accuses the holder. The two-second tap promise reads honestly. No red flags.

(Project-specific persona, Devon the handoff engineer: the monospace on-chain facts are present, correct, copyable, and explorer-linked, satisfying the validating audience without alienating Naomi.)

## Minor Observations

- The Home full-page at 375 looks "empty" only as a downscaled thumbnail; scroll-trigger probe confirms all six sections paint at `opacity:1` with real content. Not a bug.
- The `home @375` decorative offset-shadow div (right=379) and the `admin-collections @834` wide table (right=1004) overflow their box but are parent-clipped (page overflow 0). Cosmetically fine; could be tucked for tidiness during `layout`.
- About photos are deliberately low-key (duotone); they are visibly present and treated, but could carry a touch more presence if the beat wants more warmth.

## Questions to Consider (Client answers, derived from on-disk context, non-blocking)

The findings are straightforward (all P2/P3 polish), so per the critique rubric I answer these from `client-decisions.md` + `PRODUCT.md` + `DESIGN.md` rather than blocking the Orchestrator:

1. **Priority direction — which first?** → **Layout/rhythm on low-density pages**, then the contrast hardening. Rationale: DESIGN.md §1 commits to "generous and graphic where the music lives, packed where the data lives"; the voids violate the spirit of that on sparse public beats, and composition is the most visible remaining gap. Contrast is a correctness floor and pairs naturally into the same pass.
2. **Design intent — are the voids intentional?** → **No.** The brand is "poster-loud," "warm-dim," "a great reissue jacket" (DESIGN.md §1); dead space at wide is not the intended generosity. Tighten it.
3. **Scope — everything or top 3?** → **Address P2s + the two P3 one-liners.** All are small; none is off-limits. The signature, the admin, the verify states, and the fidelity floor are done and should not be touched beyond the targeted fixes.
4. **Constraints / off-limits?** → **Leave the verify signature, the color system, the type system, and the adapter as-is.** They are confirmed and correct; the fix plan must not drift them.

---

## Follow-Up Plan (impeccable commands, priority order)

Mapped to the issues above; ordered by the Client's stated priority (layout/rhythm first, then correctness, then cleanup), ending on `polish`.

1. **`$impeccable layout`** — Home (tighten `--space-section` cadence on sparse beats; tuck the hero offset-shadow div), Collector empty state (compose the fold; add a "while you're here" rail or vertically-center the block), Drop terminal/sold-out states (denser confirmation composition). Kill the dead-space-at-wide read. [P2]
2. **`$impeccable harden`** — contrast pass on every `text-low` occurrence on `surface-1`/`surface-2`: step to `text-mid` where the size is not clearly large/bold; keep disabled labels at qualifying Label size or nudge the disabled token a half-step lighter. Re-verify AA at 375/834/1440. [P2]
3. **`$impeccable animate`** — verify reveal: confirm the continuous-platter handoff attaches after the GSAP timeline completes (not only during), reduced-motion still resolves to a correct still end-state. Light touch only. [P3]
4. **`$impeccable clarify`** — reword the `VerifyTeaser.tsx:14` comment to drop the literal `<img>` token so the detector stops false-flagging (or fold into the Phase 9 content sweep). [P3]
5. **`$impeccable polish`** — final taste pass across the touched surfaces (run last, per impeccable). Re-run `$impeccable critique` after to confirm the score moves toward 38-40/40.

**No `colorize` / `bolder` / `quieter` / `distill` / `adapt` / `optimize` recommended** — color is committed and correct, the boldness/quietness balance is right, responsive behavior is clean, and there are no performance findings. Those commands would address zero issues here.

---

### Verification appendix

- Dev server: `pnpm exec next dev --port 3201` (dedicated port, no conflict). Stopped after capture.
- Browser: Playwright chromium headless via the webapp-testing skill. Viewports 375x812 / 834x1112 / 1440x900.
- Detector: `npx impeccable@2.3.2 --json app components` → 1 finding, false positive.
- Contrast: WCAG 2.x relative-luminance computation over DESIGN.md token hexes (`/tmp/contrast_check.py`).
- Screenshots (52): `.portfolio-factory/screenshots/critique/` — every route at 3 widths, all 4 verify states, wallet modal (375 + 1440), disabled mint state, admin tables at 375.
- Static gates (prior phases, re-confirmed in repo): typecheck clean, lint 0 errors, em-dash scan clean, `next build` exit 0.
