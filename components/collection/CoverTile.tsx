// components/collection/CoverTile.tsx
//
// CoverTile: the Substrata signature visual.
//
// A deterministic, seeded generative risograph-overprint SVG of a record cover.
// One numbered copy in a run = one stable variant, seeded by token id. Same seed
// always renders the same art (pure function of seed + traits + size + theme).
//
// Visual language (client-decisions.md item 9a, briefs/pressings.md + pressing-detail.md):
//   - A two-color riso overprint (the two inks) with an intentional 1 to 2px
//     misregistration baked as a STATIC offset on the second-pass layer.
//   - Visible grain + halftone (the through-line that ties every variant to the brand).
//   - Motifs drawn from sound and the physical object: concentric grooves, the run-out
//     spiral, a halftone portrait-ghost, the center-label disc, a coral obi band across
//     the lower third, and a foil accent on the scarce variants.
//   - Palette-disciplined within the two-ink-plus-rare-teal system, on the warm stock.
//   - Reads as an art-directed reissue sleeve, never PFP-generator soup.
//
// CRITICAL motion contract (.portfolio-factory/motion-plan.md §1):
//   The SVG stage groups carry STABLE data-stage attributes so the Phase 4.5 GSAP
//   verify-reveal timeline can target them WITHOUT restructuring. These are NOT global
//   ids (many tiles can mount on one page, e.g. the catalog/gallery, so global ids
//   would collide and be invalid HTML); the timeline scopes to the wrapper carrying
//   data-motion="verify-reveal" and selects the stages within it by data-stage:
//     [data-stage="base"]         the first-ink base print layer
//     [data-stage="second-pass"]  the second-ink overprint layer (misregistration baked in)
//     [data-stage="grain"]        the halftone / grain overlay (opacity-settled in)
//     [data-stage="disc"]         the center-label disc (also data-motion="platter"; spin target)
//     [data-stage="tonearm"]      the lowering cue element (optional; drawn here)
//   The internal <defs> ids (gradients/filters/clip) ARE namespaced per instance via
//   useLocalIds (React.useId + seed), so they never collide across mounted tiles.
//   The <g> stage groups are divided so the timeline reveals a stage without touching
//   siblings. This component renders the CORRECT STATIC END-STATE with NO JS animation
//   (every layer present, second pass fully laid down, disc seated, tonearm down).
//   Phase 4.5 attaches motion; prefers-reduced-motion shows exactly this static state.
//
// Theme-aware: `theme="dim"` (warm espresso ground, the canonical default) or
// `theme="paper"` (warm-paper newsprint counterpart). The tile recolors per stock so
// it never strands a light texture on dark (or the reverse).
//
// Prop-driven and typed against lib/data/types.ts (CoverVariant). It consumes NO seed
// data; the caller passes the seed + traits.

import * as React from "react";
import { cn } from "@/lib/utils";
import type { CoverVariant, RarityTrait } from "@/lib/data/types";

// ---------------------------------------------------------------------------
// Deterministic PRNG: mulberry32 seeded from a string hash (xfnv1a).
// Same seed string -> same sequence -> same art, on every render and machine.
// ---------------------------------------------------------------------------

function hashSeed(str: string): number {
  // xfnv1a string hash -> 32-bit unsigned seed
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A small deterministic RNG helper bound to a seed. */
function makeRng(seed: string) {
  const rng = mulberry32(hashSeed(seed));
  return {
    /** float in [0, 1) */
    next: rng,
    /** float in [min, max) */
    range: (min: number, max: number) => min + rng() * (max - min),
    /** int in [min, max] inclusive */
    int: (min: number, max: number) => Math.floor(min + rng() * (max - min + 1)),
    /** pick one of the items */
    pick: <T,>(items: readonly T[]): T => items[Math.floor(rng() * items.length)],
    /** true with probability p */
    chance: (p: number) => rng() < p,
  };
}

// ---------------------------------------------------------------------------
// Palette: the two-ink-plus-rare-teal riso system, per stock.
// Colors are concrete hex companions of the design tokens so the SVG is
// self-contained art (an inline SVG cannot reliably read CSS vars inside
// gradients/filters across all engines). They mirror .impeccable/design.json.
// ---------------------------------------------------------------------------

type Theme = "dim" | "paper";

interface Stock {
  /** the sleeve board the inks print on */
  board: string;
  /** a slightly deeper board edge for the jacket frame */
  boardEdge: string;
  /** the run-out / negative space at the sleeve heart */
  void: string;
  /** ink: marigold */
  marigold: string;
  /** ink: coral (the obi red + second pass on most variants) */
  coral: string;
  /** the overprint overlap color (marigold over coral) */
  overprint: string;
  /** rare teal (scarce variants only) */
  teal: string;
  /** foil accent (scarce variants only) */
  foil: string;
  /** center-label disc face */
  labelFace: string;
  /** grain/halftone ink */
  grainInk: string;
}

const STOCKS: Record<Theme, Stock> = {
  // Warm-dim espresso/oxblood ground (canonical default).
  dim: {
    board: "#3D2622", // oxblood raise
    boardEdge: "#2B211B", // espresso
    void: "#241A15",
    marigold: "#F0A52B",
    coral: "#E5563D",
    overprint: "#C7592A",
    teal: "#5FA39A",
    foil: "#E8C66A",
    labelFace: "#EDE3CF",
    grainInk: "#1B120D",
  },
  // Warm-paper newsprint counterpart.
  paper: {
    board: "#EDE3CF",
    boardEdge: "#DACEB3",
    void: "#E2D6BE",
    marigold: "#E08A1E",
    coral: "#D2452C",
    overprint: "#B14E25",
    teal: "#3E847B",
    foil: "#B8923A",
    labelFace: "#FBF6EA",
    grainInk: "#5A4A3A",
  },
};

// ---------------------------------------------------------------------------
// Trait resolution: derive the cover's visual traits from the variant's rarity
// traits where present, else deterministically from the seed. The generator and
// the rarity sheet agree because both read the same trait vocabulary; here we
// honor the variant's declared traits (palette pairing, motif, foil, teal) when
// the caller supplies them, and fill the rest from the seed.
// ---------------------------------------------------------------------------

type GrooveMotif = "concentric" | "runout-spiral" | "waveform";
type PalettePair = "marigold-coral" | "coral-marigold" | "marigold-teal";

interface ResolvedTraits {
  palette: PalettePair;
  motif: GrooveMotif;
  grainDensity: number; // 0..1
  misregistration: number; // px, 1..2 (the signature offset)
  hasFoil: boolean;
  hasTeal: boolean;
  hasObi: boolean;
  hasPortraitGhost: boolean;
  labelHue: "marigold" | "coral" | "teal";
  ringCount: number;
}

const GROOVE_MOTIFS: readonly GrooveMotif[] = [
  "concentric",
  "runout-spiral",
  "waveform",
];

function traitText(traits: RarityTrait[] | undefined): string {
  if (!traits || traits.length === 0) return "";
  return traits
    .map((t) => `${t.traitCategory}:${t.traitValue}`)
    .join("|")
    .toLowerCase();
}

function resolveTraits(
  seed: string,
  variant: CoverVariant | undefined,
): ResolvedTraits {
  const rng = makeRng(seed);
  const declared = traitText(variant?.traits);
  const declaredScarce = variant?.isScarce ?? false;

  // Scarce variants visibly earn it: a teal overprint pass and/or a foil run-out.
  // Honor explicit trait values when the rarity sheet names them.
  const declaresTeal =
    declared.includes("teal") || (declaredScarce && rng.chance(0.5));
  const declaresFoil =
    declared.includes("foil") ||
    declared.includes("gold") ||
    (declaredScarce && rng.chance(0.6));

  let palette: PalettePair;
  if (declaresTeal) {
    palette = "marigold-teal";
  } else if (declared.includes("coral + marigold") || declared.includes("coral+marigold")) {
    palette = "coral-marigold";
  } else {
    palette = rng.pick<PalettePair>(["marigold-coral", "coral-marigold"]);
  }

  let motif: GrooveMotif;
  if (declared.includes("waveform")) motif = "waveform";
  else if (declared.includes("spiral") || declared.includes("run-out") || declared.includes("runout"))
    motif = "runout-spiral";
  else if (declared.includes("groove") || declared.includes("concentric"))
    motif = "concentric";
  else motif = rng.pick(GROOVE_MOTIFS);

  return {
    palette,
    motif,
    grainDensity: rng.range(0.4, 0.85),
    misregistration: rng.range(1, 2),
    hasFoil: declaresFoil,
    hasTeal: declaresTeal,
    hasObi: rng.chance(0.72),
    hasPortraitGhost: motif !== "waveform" && rng.chance(0.5),
    labelHue: declaresTeal ? "teal" : rng.pick(["marigold", "coral"] as const),
    ringCount: rng.int(7, 13),
  };
}

// Map a palette pair to the two working inks (base ink, then second-pass ink).
function inksFor(t: ResolvedTraits, stock: Stock): { base: string; second: string } {
  switch (t.palette) {
    case "marigold-coral":
      return { base: stock.coral, second: stock.marigold };
    case "coral-marigold":
      return { base: stock.marigold, second: stock.coral };
    case "marigold-teal":
      return { base: stock.marigold, second: stock.teal };
  }
}

// ---------------------------------------------------------------------------
// Geometry helpers (deterministic; no animation).
// ---------------------------------------------------------------------------

const VB = 100; // square viewBox 0 0 100 100
const CENTER = 50;

/** A waveform polyline path string derived from the seed. */
function waveformPath(seed: string, baselineY: number, amp: number): string {
  const rng = makeRng(`${seed}:wave`);
  const bars = 28;
  const left = 16;
  const right = 84;
  const step = (right - left) / (bars - 1);
  // mirrored bars around a baseline -> a printed A-side waveform
  let d = "";
  for (let i = 0; i < bars; i++) {
    const x = left + i * step;
    const h = amp * (0.25 + rng.next() * 0.75);
    d += `M ${x.toFixed(2)} ${(baselineY - h).toFixed(2)} L ${x.toFixed(2)} ${(baselineY + h).toFixed(2)} `;
  }
  return d.trim();
}

/** A run-out spiral path (Archimedean) for the spiral motif. */
function spiralPath(turns: number, maxR: number): string {
  const pts: string[] = [];
  const steps = Math.round(turns * 40);
  for (let i = 0; i <= steps; i++) {
    const frac = i / steps;
    const angle = frac * turns * Math.PI * 2;
    const r = frac * maxR;
    const x = CENTER + Math.cos(angle) * r;
    const y = CENTER + Math.sin(angle) * r;
    pts.push(`${x.toFixed(2)} ${y.toFixed(2)}`);
  }
  return "M " + pts.join(" L ");
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export interface CoverTileProps {
  /** Deterministic seed string (per token id / edition). Same seed -> same art. */
  seed: string;
  /** The cover variant traits (palette, motif, foil, teal). Optional; derived from seed if absent. */
  variant?: CoverVariant;
  /** Rendered pixel size (square). The SVG itself is a unitless 0 0 100 100 viewBox. */
  size?: number;
  /** Stock to recolor for. Default "dim" (the canonical warm-dim ground). */
  theme?: Theme;
  /** Accessible label. Decorative tiles (e.g. inside a labeled card) should pass `decorative`. */
  alt?: string;
  /** When true the SVG is aria-hidden (the parent supplies the label, e.g. a JacketCard). */
  decorative?: boolean;
  /** Optional stable id suffix so multiple mounted tiles keep unique gradient/filter ids. */
  idSuffix?: string;
  className?: string;
}

/**
 * Generate a stable id namespace per mounted tile. The motion-contract ids
 * (#cover-base etc.) are STABLE and UNIQUE per mounted reveal: only one reveal
 * tile is mounted at a time on /verify/[tag], so they stay un-suffixed there.
 * Internal gradient/filter/clip ids ARE suffixed to avoid collisions when many
 * tiles paint on a catalog wall.
 */
function useLocalIds(seed: string, idSuffix?: string) {
  const reactId = React.useId().replace(/[:]/g, "");
  const ns = `${idSuffix ?? reactId}-${hashSeed(seed).toString(36)}`;
  return {
    grain: `grain-${ns}`,
    halftone: `halftone-${ns}`,
    foilGrad: `foil-${ns}`,
    sleeveClip: `sleeveclip-${ns}`,
    boardGrad: `board-${ns}`,
  };
}

export function CoverTile({
  seed,
  variant,
  size = 320,
  theme = "dim",
  alt,
  decorative = false,
  idSuffix,
  className,
}: CoverTileProps) {
  const stock = STOCKS[theme];
  const t = React.useMemo(() => resolveTraits(seed, variant), [seed, variant]);
  const inks = inksFor(t, stock);
  const ids = useLocalIds(seed, idSuffix);

  // The misregistration is a STATIC offset baked onto #cover-second-pass so the
  // Phase 4.5 timeline animates only its REVEAL (opacity/clip), never its position.
  const dx = Number((t.misregistration * 0.9).toFixed(2));
  const dy = Number((t.misregistration * 0.6).toFixed(2));

  // Concentric grooves: a set of rings from the seed.
  const grooveRings = React.useMemo(() => {
    const rng = makeRng(`${seed}:rings`);
    const rings: { r: number; w: number }[] = [];
    const maxR = 30;
    for (let i = 0; i < t.ringCount; i++) {
      const r = ((i + 1) / (t.ringCount + 1)) * maxR + rng.range(-0.6, 0.6);
      rings.push({ r: Number(r.toFixed(2)), w: Number(rng.range(0.4, 1.1).toFixed(2)) });
    }
    return rings;
  }, [seed, t.ringCount]);

  const wave = React.useMemo(
    () => (t.motif === "waveform" ? waveformPath(seed, CENTER, 18) : ""),
    [seed, t.motif],
  );
  const spiral = React.useMemo(
    () => (t.motif === "runout-spiral" ? spiralPath(6.5, 30) : ""),
    [t.motif],
  );

  const a11y = decorative || !alt
    ? { "aria-hidden": true as const, role: "presentation" as const }
    : { role: "img" as const, "aria-label": alt };

  return (
    <svg
      viewBox={`0 0 ${VB} ${VB}`}
      width={size}
      height={size}
      className={cn("block h-full w-full select-none", className)}
      preserveAspectRatio="xMidYMid meet"
      data-cover-seed={seed}
      data-cover-theme={theme}
      {...a11y}
    >
      <defs>
        {/* Board gradient: a subtle warm vignette so the sleeve reads as cardboard. */}
        <radialGradient id={ids.boardGrad} cx="50%" cy="42%" r="72%">
          <stop offset="0%" stopColor={stock.board} />
          <stop offset="100%" stopColor={stock.boardEdge} />
        </radialGradient>

        {/* Grain: monochrome fractal noise, recolored per stock via the layer's fill/blend. */}
        <filter id={ids.grain} x="0" y="0" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="3"
            stitchTiles="stitch"
            result="noise"
          />
          <feColorMatrix in="noise" type="saturate" values="0" />
        </filter>

        {/* Halftone: a riso dot screen tile. */}
        <pattern
          id={ids.halftone}
          width="3"
          height="3"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(18)"
        >
          <circle cx="1.5" cy="1.5" r={0.5 + t.grainDensity * 0.55} fill={stock.grainInk} />
        </pattern>

        {/* Foil: a soft metallic band gradient (built in SVG, never a glow). */}
        <linearGradient id={ids.foilGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={stock.foil} stopOpacity="0.35" />
          <stop offset="45%" stopColor={stock.labelFace} stopOpacity="0.9" />
          <stop offset="55%" stopColor={stock.foil} stopOpacity="0.95" />
          <stop offset="100%" stopColor={stock.foil} stopOpacity="0.4" />
        </linearGradient>

        {/* Sleeve clip: keeps every layer inside the soft-square jacket. */}
        <clipPath id={ids.sleeveClip}>
          <rect x="2" y="2" width="96" height="96" rx="3.5" ry="3.5" />
        </clipPath>
      </defs>

      {/* The whole sleeve is clipped to soft-square jacket corners. */}
      <g clipPath={`url(#${ids.sleeveClip})`}>
        {/* ----------------------------------------------------------------
            STAGE 1: #cover-base, the first-ink base print.
            The board + the base-ink motif. This is what lays down first.
           ---------------------------------------------------------------- */}
        <g data-stage="base">
          {/* Jacket board */}
          <rect x="2" y="2" width="96" height="96" fill={`url(#${ids.boardGrad})`} />

          {/* Base-ink field block: an asymmetric editorial color field, not a full flood. */}
          <rect
            x="2"
            y="2"
            width="96"
            height="62"
            fill={inks.base}
            opacity="0.92"
          />

          {/* The groove / waveform motif printed in the base ink's negative (the void). */}
          <g stroke={stock.void} fill="none" opacity="0.55">
            {t.motif === "concentric" &&
              grooveRings.map((ring, i) => (
                <circle
                  key={i}
                  cx={CENTER}
                  cy={CENTER}
                  r={ring.r}
                  strokeWidth={ring.w}
                />
              ))}
            {t.motif === "runout-spiral" && (
              <path d={spiral} strokeWidth="0.7" />
            )}
            {t.motif === "waveform" && (
              <path d={wave} stroke={stock.void} strokeWidth="1.1" opacity="0.7" />
            )}
          </g>

          {/* Halftone portrait-ghost: a soft elliptical screen mass in the upper field. */}
          {t.hasPortraitGhost && (
            <ellipse
              cx="34"
              cy="30"
              rx="20"
              ry="24"
              fill={`url(#${ids.halftone})`}
              opacity="0.5"
            />
          )}
        </g>

        {/* ----------------------------------------------------------------
            STAGE 2: #cover-second-pass, the second riso ink pass.
            Misregistration is a STATIC transform offset baked here; the
            Phase 4.5 timeline animates only its reveal (opacity / clip-path),
            never this transform. End-state: fully laid down (opacity 1).
           ---------------------------------------------------------------- */}
        <g
          data-stage="second-pass"
          transform={`translate(${dx} ${dy})`}
          style={{ mixBlendMode: "multiply" }}
        >
          {/* Second-ink type-block band: the overprint where it crosses the base reads as overprint-orange. */}
          <rect x="2" y="40" width="96" height="30" fill={inks.second} opacity="0.9" />

          {/* A second motif pass slightly offset, so grooves show the riso doubling. */}
          <g stroke={inks.second} fill="none" opacity="0.5">
            {t.motif === "concentric" &&
              grooveRings
                .filter((_, i) => i % 2 === 0)
                .map((ring, i) => (
                  <circle
                    key={i}
                    cx={CENTER}
                    cy={CENTER}
                    r={ring.r}
                    strokeWidth={ring.w * 0.8}
                  />
                ))}
            {t.motif === "waveform" && (
              <path d={wave} stroke={inks.second} strokeWidth="0.7" opacity="0.85" />
            )}
            {t.motif === "runout-spiral" && (
              <path d={spiral} stroke={inks.second} strokeWidth="0.4" opacity="0.7" />
            )}
          </g>

          {/* The overprint accent stripe (the deepened oxblood-orange the brand signs with). */}
          <rect x="2" y="58" width="96" height="4" fill={stock.overprint} opacity="0.85" />
        </g>

        {/* ----------------------------------------------------------------
            Coral obi band across the lower third (the foil-numbered obi motif).
            Part of the printed object; not a motion stage of its own.
           ---------------------------------------------------------------- */}
        {t.hasObi && (
          <g data-stage="obi">
            <rect x="2" y="80" width="96" height="13" fill={stock.coral} opacity="0.95" />
            {/* obi tick marks (the numbered foil run reads as a printed strip) */}
            <g stroke={stock.boardEdge} strokeWidth="0.5" opacity="0.6">
              {Array.from({ length: 9 }).map((_, i) => (
                <line key={i} x1={10 + i * 9} y1="82" x2={10 + i * 9} y2="91" />
              ))}
            </g>
            {t.hasFoil && (
              <rect x="2" y="80" width="96" height="2" fill={`url(#${ids.foilGrad})`} />
            )}
          </g>
        )}

        {/* ----------------------------------------------------------------
            STAGE 3: #platter-disc, the literal circular center-label disc.
            The ONLY full-round element; the spin target for the timeline.
            End-state: seated, not rotating (the .platter-spinning class +
            GSAP add the rotation in Phase 4.5).
           ---------------------------------------------------------------- */}
        <g
          data-stage="disc"
          data-motion="platter"
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
        >
          {/* vinyl ring behind the label */}
          <circle cx={CENTER} cy={CENTER} r="20" fill={stock.void} opacity="0.55" />
          {/* faint groove ring on the vinyl */}
          <circle cx={CENTER} cy={CENTER} r="20" fill="none" stroke={stock.boardEdge} strokeWidth="0.4" opacity="0.5" />
          {/* the label disc face */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r="13"
            fill={stock.labelFace}
            stroke={stock.boardEdge}
            strokeWidth="0.4"
          />
          {/* label ink ring in the variant hue */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r="11"
            fill="none"
            stroke={
              t.labelHue === "teal"
                ? stock.teal
                : t.labelHue === "coral"
                  ? stock.coral
                  : stock.marigold
            }
            strokeWidth="1.4"
          />
          {/* a deterministic label sweep so each label reads distinct */}
          <path
            d={`M ${CENTER} ${CENTER} L ${(CENTER + 11 * Math.cos((hashSeed(seed) % 360) * (Math.PI / 180))).toFixed(2)} ${
              (CENTER + 11 * Math.sin((hashSeed(seed) % 360) * (Math.PI / 180))).toFixed(2)
            } A 11 11 0 0 1 ${CENTER} ${CENTER + 11}`}
            fill={
              t.labelHue === "teal"
                ? stock.teal
                : t.labelHue === "coral"
                  ? stock.coral
                  : stock.marigold
            }
            opacity="0.18"
          />
          {/* spindle hole */}
          <circle cx={CENTER} cy={CENTER} r="1.4" fill={stock.boardEdge} />
        </g>

        {/* ----------------------------------------------------------------
            STAGE 4: #cover-grain, the halftone / grain overlay.
            Opacity-settled in by the timeline; end-state at the trait density.
            Visible (not buried at 2%), per the fidelity floor.
           ---------------------------------------------------------------- */}
        <g data-stage="grain" style={{ mixBlendMode: "overlay" }}>
          <rect
            x="2"
            y="2"
            width="96"
            height="96"
            fill={stock.grainInk}
            filter={`url(#${ids.grain})`}
            opacity={(0.1 + t.grainDensity * 0.16).toFixed(3)}
          />
        </g>

        {/* Foil run-out accent on scarce variants (a metallic-reading SVG band, never a glow). */}
        {t.hasFoil && (
          <g data-stage="foil" style={{ mixBlendMode: "screen" }}>
            <circle
              cx={CENTER}
              cy={CENTER}
              r="20.5"
              fill="none"
              stroke={`url(#${ids.foilGrad})`}
              strokeWidth="0.8"
              opacity="0.85"
            />
          </g>
        )}

        {/* Jacket frame: the soft-square sleeve edge with a faint riso misregistration echo. */}
        <rect
          x="2"
          y="2"
          width="96"
          height="96"
          rx="3.5"
          ry="3.5"
          fill="none"
          stroke={stock.boardEdge}
          strokeWidth="1.2"
        />
        <rect
          x="2"
          y="2"
          width="96"
          height="96"
          rx="3.5"
          ry="3.5"
          fill="none"
          stroke={inks.second}
          strokeWidth="0.5"
          opacity="0.35"
          transform={`translate(${dx * 0.6} ${dy * 0.6})`}
        />
      </g>

      {/* --------------------------------------------------------------------
          #tonearm: the lowering cue element (optional per the motion plan).
          Drawn here in its settled DOWN position so the static end-state is
          correct; Phase 4.5 animates it from a raised angle to this rest.
          It sits above the sleeve, reaching toward the disc.
         -------------------------------------------------------------------- */}
      <g
        data-stage="tonearm"
        aria-hidden="true"
        style={{ transformBox: "fill-box", transformOrigin: "92px 12px" }}
      >
        {/* pivot mount (top-right, like a turntable) */}
        <circle cx="92" cy="12" r="3" fill={stock.boardEdge} opacity="0.9" />
        <circle cx="92" cy="12" r="1.4" fill={stock.labelFace} opacity="0.6" />
        {/* the arm, lowered toward the label disc */}
        <line
          x1="92"
          y1="12"
          x2={CENTER + 9}
          y2={CENTER - 5}
          stroke={stock.boardEdge}
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.92"
        />
        {/* headshell / cartridge resting on the run-out */}
        <rect
          x={CENTER + 7}
          y={CENTER - 7}
          width="4"
          height="2.4"
          rx="0.6"
          fill={stock.marigold}
          transform={`rotate(28 ${CENTER + 9} ${CENTER - 5})`}
          opacity="0.95"
        />
      </g>
    </svg>
  );
}

export default CoverTile;
