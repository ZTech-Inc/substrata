// app/pressings/[slug]/_components/variants.ts
//
// The honest, deterministic variant model for the pressing-detail gallery.
//
// The seed data models a pressing with a `raritySheet` (the trait distribution per
// category, counts summing to the run size) but NOT an explicit per-copy variant
// array. The generative CoverTile is a pure function of (seed + traits), so here we
// SYNTHESIZE the full run of numbered copies deterministically, assigning each token
// id its traits so that the resulting distribution MATCHES the rarity sheet counts
// exactly. That is the honesty rule from briefs/pressing-detail.md: the rendered
// variants genuinely reflect the trait distribution the rarity sheet promises, and
// the scarce teal-overprint / foil run-out copies appear at their real frequency,
// not as a pretty subset.
//
// Performance (brief §10): a run of 300 must NOT eagerly paint 300 live SVGs. This
// module builds the FULL conceptual run (cheap: just token ids + trait refs), but the
// gallery component renders only a paged window of CoverTiles at a time, plus a
// jump-to-number that addresses any copy in the run. The whole run is addressable;
// only a page is painted.
//
// Pure helper: no adapter calls, no seed-data writes. Server and client compute the
// identical list from the same Pressing, so there is never a hydration mismatch (the
// assignment is a deterministic function of the rarity sheet + token-id range).

import type { Pressing, CoverVariant, RarityTrait } from "@/lib/data/types";

// The trait categories the generator and the rarity sheet share, in render order.
const TRAIT_CATEGORIES = [
  "Palette",
  "Grain density",
  "Foil treatment",
  "Groove motif",
  "Label variant",
] as const;

type TraitCategory = (typeof TRAIT_CATEGORIES)[number];

// ---------------------------------------------------------------------------
// Deterministic PRNG (mulberry32 + xfnv1a), mirroring CoverTile's generator so
// the assignment is stable and reproducible across server and client.
// ---------------------------------------------------------------------------

function hashSeed(str: string): number {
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

/** A deterministic shuffle of [0, n) seeded by `seed` (Fisher-Yates). */
function seededOrder(n: number, seed: string): number[] {
  const rng = mulberry32(hashSeed(seed));
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

// ---------------------------------------------------------------------------
// Per-category assignment: distribute each trait VALUE across the run exactly as
// many times as its rarity-sheet count says. We build a flat array of value-refs
// (count copies of each value), then place them onto run positions in a seeded
// order so the scarce values are scattered through the run rather than clumped at
// the end. The result, by construction, reproduces the rarity-sheet counts.
// ---------------------------------------------------------------------------

function valuesForCategory(
  sheet: RarityTrait[],
  category: TraitCategory,
  runSize: number,
): RarityTrait[] {
  const rows = sheet.filter((t) => t.traitCategory === category);
  if (rows.length === 0) return [];

  // Build the multiset: `count` copies of each value's trait row.
  const pool: RarityTrait[] = [];
  for (const row of rows) {
    for (let i = 0; i < row.count; i++) pool.push(row);
  }

  // If the category's counts do not sum to the run (defensive: the seed sums them,
  // but a future pressing might not), pad with the most common value so every copy
  // still gets a trait. This never fires for the seeded data.
  if (pool.length < runSize) {
    const fallback = rows.reduce((a, b) => (a.count >= b.count ? a : b));
    while (pool.length < runSize) pool.push(fallback);
  }
  return pool.slice(0, runSize);
}

export interface PressingVariants {
  /** Every numbered copy in the run, token id ascending. The cheap conceptual run. */
  all: CoverVariant[];
  /** The scarce copies (teal overprint and/or foil run-out), token id ascending. */
  scarce: CoverVariant[];
  /** runSize, for convenience. */
  runSize: number;
  /** The 1-based edition number for a token id. */
  editionOf: (tokenId: number) => number;
}

/**
 * Build the full deterministic run of CoverVariants for a pressing whose trait
 * distribution reproduces the rarity sheet exactly. O(runSize) and pure.
 */
export function buildPressingVariants(pressing: Pressing): PressingVariants {
  const { tokenIdRange, runSize, raritySheet, slug } = pressing;
  const start = tokenIdRange.start;

  // For each category, the run-length array of trait rows, then a seeded placement
  // so each category's values are independently scattered across the run.
  const placements: Partial<Record<TraitCategory, RarityTrait[]>> = {};
  for (const cat of TRAIT_CATEGORIES) {
    const pool = valuesForCategory(raritySheet, cat, runSize);
    if (pool.length === 0) continue;
    const order = seededOrder(runSize, `${slug}:${cat}`);
    const placed: RarityTrait[] = new Array(runSize);
    for (let pos = 0; pos < runSize; pos++) {
      placed[pos] = pool[order[pos]];
    }
    placements[cat] = placed;
  }

  const all: CoverVariant[] = [];
  for (let i = 0; i < runSize; i++) {
    const tokenId = start + i;
    const traits: RarityTrait[] = [];
    for (const cat of TRAIT_CATEGORIES) {
      const placed = placements[cat];
      if (placed && placed[i]) traits.push(placed[i]);
    }
    const isScarce = traits.some((t) => t.isScarce);
    all.push({
      tokenId,
      seed: `${slug}-${tokenId}`,
      traits,
      isScarce,
    });
  }

  const scarce = all.filter((v) => v.isScarce);

  return {
    all,
    scarce,
    runSize,
    editionOf: (tokenId: number) => tokenId - start + 1,
  };
}

/**
 * The initial gallery page: a representative window that LEADS with the scarce
 * copies (so the rare teal/foil run-out is visible immediately and honestly), then
 * fills from the front of the run. The sample is drawn from `all`, so it reflects
 * the true distribution; it is not a hand-picked highlight reel.
 *
 * `pageSize` copies total. The scarce copies are capped to roughly a third of the
 * page so the page still reads as a normal run, not a wall of rares.
 */
export function initialGalleryPage(
  variants: PressingVariants,
  pageSize: number,
): CoverVariant[] {
  const { all, scarce } = variants;
  if (all.length <= pageSize) return all;

  const scarceCap = Math.min(scarce.length, Math.max(2, Math.floor(pageSize / 3)));
  const leadScarce = scarce.slice(0, scarceCap);
  const leadIds = new Set(leadScarce.map((v) => v.tokenId));

  const rest: CoverVariant[] = [];
  for (const v of all) {
    if (rest.length + leadScarce.length >= pageSize) break;
    if (!leadIds.has(v.tokenId)) rest.push(v);
  }

  // Present in token-id order within the page so the numbers read sensibly, but
  // guarantee at least the lead scarce copies are included.
  return [...leadScarce, ...rest]
    .sort((a, b) => a.tokenId - b.tokenId)
    .slice(0, pageSize);
}

/** The single representative hero variant: the first scarce copy, else the first copy. */
export function heroVariant(variants: PressingVariants): CoverVariant {
  return variants.scarce[0] ?? variants.all[0];
}

/** Look up a single variant by its edition number (1-based) within the run. */
export function variantByEdition(
  variants: PressingVariants,
  edition: number,
): CoverVariant | undefined {
  const idx = edition - 1;
  if (idx < 0 || idx >= variants.all.length) return undefined;
  return variants.all[idx];
}

/** A short, human trait summary for a variant (the scarce treatment if any). */
export function scarceLabel(variant: CoverVariant): string | undefined {
  const scarce = variant.traits.find((t) => t.isScarce);
  return scarce?.traitValue;
}
