# Performance Pass: Phase 8

## What was changed

### 1. Spline Sans Mono italic removed

`app/layout.tsx`: dropped `style: ["normal", "italic"]` from `Spline_Sans_Mono`. Mono italic
is never used: `--font-mono` is scoped strictly to on-chain data primitives (token IDs, hashes,
addresses) via the single `OnChainFact` component and two admin fields, always upright. Removing
the italic variant eliminates one woff2 download (400-italic + 500-italic).

Approximate saving: 2 font files (~20-30KB combined at the latin subset).

### 2. Big Shoulders build warning resolved

Added `fallback: ["Impact", "Arial Narrow", "Arial", "sans-serif"]` and
`adjustFontFallback: false` to the `Big_Shoulders` config.

Root cause: Next.js computes fallback override metrics by looking up `formatName(fontFamily)` in
`capsize-font-metrics.json`. `"Big Shoulders"` camelCases to `"bigShoulders"`, which is absent
(the entry is `"bigShouldersDisplay"`). Turbopack's native font build path always attempts this
lookup regardless of `adjustFontFallback`; providing an explicit `fallback` array bypasses the
capsize lookup in both webpack and Turbopack paths. `adjustFontFallback: false` is retained as a
belt-and-suspenders guard for the webpack path.

CLS is verified 0 from the audit, so the absence of computed override metrics has no layout-shift
cost.

## What was already correct (no changes needed)

- `display: "swap"` on all three faces.
- `subsets: ["latin"]` on all three faces.
- Big Shoulders: weights 600/700/800 (semibold/bold/extrabold in Tailwind) match actual usage.
- Spectral: weights 400/600 + `style: ["normal", "italic"]` match actual usage (italic appears
  in 4 components: footer, WhyThisExists, about page pullquote, admin collections empty state).
- Spline Sans Mono: weights 400/500, normal only (corrected by this pass).
- All photographic images use `next/image` with `sizes` props (`"100vw"` for full-bleed).
- Covers are generative SVG, not rasters; no heavy below-the-fold images identified.
- GSAP and Framer Motion are already vendor-split by Next.js; no `next/dynamic` benefit for the
  motion layer (it is already deferred by the bundle split).
- `prefers-reduced-motion` is honored in both the GSAP timeline (via `gsap.matchMedia()`) and
  the Framer/CSS layer (`@media (prefers-reduced-motion: no-preference)` guards on all utility
  classes in `globals.css`).

## Deferred items (not worth doing now)

- `LazyMotion` + `m` from Framer Motion: would save ~10KB but requires auditing every `motion.*`
  usage across the codebase and testing every animation. The motion layer is verified working and
  reduced-motion-safe; the risk of regression outweighs the saving at this stage.
- Font payload from ~168KB to lower: the weights and italic variants are now trimmed to exactly
  what is used. Further reduction would require subsetting beyond `latin` (not applicable for
  this content) or switching to variable-weight fonts (Big Shoulders and Spectral support
  variable axes but next/font with `weight: "variable"` downloads the entire variable font,
  which is typically larger than 3 discrete weights).

## Build status

`pnpm run build`: pass, 0 warnings, 0 errors.
`pnpm run typecheck`: pass.
`pnpm run lint`: pass.
`node scripts/find-em-dashes.mjs .`: 0 occurrences.
