# Runner state: craft pressing-detail (`/pressings/[slug]`)

Command: `craft pressing-detail`. Target: `app/pressings/[slug]/page.tsx` wrapped in `<SiteChrome>`.
Coordination: mediated. Shape gate SATISFIED (briefs/pressing-detail.md CONFIRMED). Image gate SKIPPED
("no built-in image generation"; generative covers are build-as-css-svg via CoverTile).

## Decisions taken (all resolvable on disk, no Client round-trip needed)

Open Questions in briefs/pressing-detail.md §10 are all resolved here per the brief's own defaults:
- Variant inspector: CENTERED MODAL (brief default; built on components/ui/dialog.tsx Base UI primitive).
- Gallery perf: PAGED GRID, render a representative initial page (24) + "load more" + jump-to-number.
  NOT eager 300 live SVGs. The rendered sample is drawn to MATCH the rarity sheet trait distribution
  (honesty rule: scarce teal/foil copies appear at their real frequency, surfaced first).
- Rarity sheet: PAPER-STOCK printed insert (`.paper` scope), counts visibly sum to runSize.
- Floor currency: ETH primary + USD companion (matches the catalog intent).

## Data (READ-ONLY via getAdapter())

- getPressing(slug) -> Pressing | null (raritySheet, perks, royaltySplit, tokenIdRange, status, floor/last-sale).
- getDrop(slug) -> Drop | null (the mint/claim entry target lives at /drop/[slug]).
- NO per-token CoverVariant array in seed; synthesize deterministically (see _components/variants.ts),
  same approach as components/home/variants.ts (server + client agree, no hydration mismatch).

## Reuse (read-only, do NOT edit)

SiteChrome, components/ui/* (Button, Card, Container, Section, Dialog), CoverTile (motion ids baked),
JacketCard (not used directly here; gallery uses CoverTile), OnChainFact (mono only), ObiBand.

## Plan / chunks (committed incrementally)

1. _components/variants.ts (deterministic honest variant sampler) + types helpers. [pending]
2. page.tsx server shell: adapter awaits, not-found.tsx, error.tsx, loading.tsx, populated compose. [pending]
3. PressingHero (hero jacket + obi + fact strip + primary CTA + develop hooks). [pending]
4. CoverGallery (client: paged grid + jump-to-number + centered modal inspector). [pending]
5. RaritySheet (paper insert, sums to run, scarce rows marked). [pending]
6. EditionFacts (OnChainFact block + inline chain-error fallback). [pending]
7. ProvenancePanel + RoyaltyPanel + PerksList. [pending]
8. MintEntry (foot CTA, status-aware, sold-out/upcoming disabled warm-grey). [pending]
9. PressingScrollReveal (Framer Motion section-rise, page-local) + wire hero develop GSAP-ready markup. [pending]
10. typecheck clean; fidelity-floor self-check (no browser server per spec; static reasoning + tsc). [pending]

## Status: DONE.

All chunks built and committed to the tree:
- app/pressings/[slug]/page.tsx (server shell: getPressing + getDrop, notFound, populated/upcoming).
- app/pressings/[slug]/not-found.tsx, error.tsx, loading.tsx (the three route states).
- _components/variants.ts (honest deterministic sampler: distribution reproduces the rarity sheet,
  verified: every rarity category sums to its run size across all 11 pressings).
- _components/format.ts (label's-number + link helpers; mono confined to OnChainFact).
- _components/RevealSection.tsx (Framer Motion section-rise, reduced-motion safe).
- _components/PressingHero.tsx (hero jacket + ObiBand + fact strip + status CTA + data-motion="hero-develop").
- _components/CoverGallery.tsx (CLIENT: paged grid 24 + load-more + jump-to-number + centered modal inspector).
- _components/GallerySection.tsx (server wrapper; computes initial page server-side).
- _components/RaritySheet.tsx (paper-stock insert; counts sum to run per category, explicit total rows).
- _components/EditionFacts.tsx (CLIENT: OnChainFact block + facts-only error boundary with retry).
- _components/ProvenancePanel.tsx (archive-label provenance, no PII, secondary stats).
- _components/RoyaltyPanel.tsx (mission surface; artist cut surfaced large; ink-palette split bar).
- _components/PerksAndMint.tsx (perks list + foot mint/claim entry, status-aware, disabled=warm-grey).

VERIFY: `pnpm run typecheck` clean; `npx eslint app/pressings/[slug]` clean; em-dash hook scan clean.
Did NOT start a dev server (per spec). Fidelity floor self-checked statically (all 6 pass).

Non-blocking follow-up flagged (spawn_task task_5e091aa9): CoverTile's motion-contract DOM ids
(#platter-disc etc.) are not per-instance, so the gallery mounting many tiles emits duplicate ids.
Latent HTML-validity nit (does not break this page; tiles are decorative); fix before Phase 4.5 wires
motion. CoverTile is reuse-read-only so I did not edit it.
