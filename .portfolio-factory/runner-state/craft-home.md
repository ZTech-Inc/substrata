# Runner state: craft home

Command: `craft` / Target: Home (`app/page.tsx`, wrapped in `<SiteChrome>`). Coordination: mediated.
Shape gate SATISFIED by `briefs/home.md` (CONFIRMED). Image gate SKIPPED (no built-in image gen).

## Plan (sections, in build order)
1. Hero (object-first, Drenched oxblood): live cover + obi + headline + 2 CTAs + platter; `data-motion="home-load"` scope, `data-load-step="1..5"`, `data-motion="platter"`. CLIENT island (HomeHero).
2. Three honest moves (Numbered / Chipped / Provable), differentiated, not 3 equal cards. SERVER.
3. Featured drop anchor (Bayou Telephone via getDrop+getPressing): cover, facts in Spectral tabular, perks, OnChainFact, CTAs. SERVER, with loading + populated + empty + error states.
4. Verify teaser (genuine-only): CoverTile named ids + `data-motion="verify-reveal"` `data-verdict="genuine"`, teal VerdictMark, tap affordance. CLIENT island (VerifyTeaser).
5. Why this exists (pay the artist): editorial + home.object.vinyl + home.shop.counter via ThemedImage (espresso-duotone), collector note. SERVER.
6. Catalog teaser: 3-4 JacketCards into /pressings. SERVER.

## Data (READ-ONLY via getAdapter())
- Featured drop: getDrop("bayou-telephone") + getPressing("bayou-telephone"). remaining 116 / run 300, price 0.08 MATIC, floor 0.21 ETH.
- Catalog teaser: listPressings() -> pick a varied 3-4 (e.g. dub-for-the-drowned [minting], pulse-of-the-lower-nine [claimable], second-line-sermon [sold-out], crescent-city-crossroads [secondary]).

## Components reused (read-only)
SiteChrome (wrap), ui/{button,card,section,container,themed-image}, collection/CoverTile (named ids), JacketCard (.hover-lift), OnChainFact (mono only). NavBar already wires WalletConnectModal (centered connect picker) — not my concern.

## New components built (Home-local, in components/home/)
- HomeHero.tsx (client), VerifyTeaser.tsx (client), VerdictMark.tsx (build-as-css-svg teal stamp), ObiBand.tsx (foil-numbered obi SVG/CSS), and small server section components inline in page.tsx or components/home/*.

## Motion markup contract (motion-plan.md §1, §2)
- Hero: `data-motion="home-load"` on wrapper, children `data-load-step="1".."5"`, disc `data-motion="platter"` (CoverTile already exposes #platter-disc + data-motion=platter internally).
- Verify teaser: wrapper `data-motion="verify-reveal"` + `data-verdict="genuine"`; CoverTile gives #cover-base/#cover-second-pass/#cover-grain/#platter-disc/#tonearm; VerdictMark `data-motion="verdict-mark"` `data-verdict-state="genuine"`; verdict word server-rendered text in aria-live region. KEEP CONTENT VISIBLE (no CSS hidden-initial; Phase 4.5 sets from-state in JS gated on matchMedia).

## Status: COMPLETE
- [x] page.tsx server shell + data wiring (getDrop/getPressing/listPressings; loading via Suspense, populated/empty/error branches)
- [x] HomeHero client island (data-motion=home-load, data-load-step 1-4, live cover stepper, obi, 2 CTAs)
- [x] three honest moves (differentiated: ordinal number / NFC+obi glyph / teal VerdictMark)
- [x] featured drop section + 4 states (FeaturedDrop + Skeleton + Empty + Error; data-load-step=5 figures; OnChainFact)
- [x] VerifyTeaser (data-motion=verify-reveal, data-verdict=genuine; reuses components/verify/VerdictMark, NOT a dup) + ObiBand
- [x] why-this-exists + imagery (home.object.vinyl + home.shop.counter via ThemedImage, espresso-duotone + grain, visible)
- [x] catalog teaser (4 varied JacketCards)
- [x] typecheck clean, lint clean (mine), no em/en/double-dash

## Notes
- Deleted my components/brand/VerdictMark.tsx (duplicate); reused the canonical components/verify/VerdictMark.tsx (state genuine|already-claimed|flagged, decorative).
- ObiBand deepened to coral->overprint mix so espresso label clears AA-normal.
- Pre-existing lint warning in components/verify/VerdictMark.tsx (`fill` dead var) is NOT mine; flagged as a background task.
- Motion: light pass only; markup laid for Phase 4.5 (no GSAP written here). Content visible by default (reduced-motion/no-JS safe).
