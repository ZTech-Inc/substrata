// components/home/variants.ts
//
// Derive a small, STABLE set of CoverVariant objects for a pressing from its
// token-id range and rarity sheet. The seed data models pressings with a
// raritySheet (the trait distribution) but not an explicit per-copy variant list;
// the generative CoverTile is a pure function of (seed + traits), so here we
// synthesize a few representative numbered copies deterministically. Same pressing
// -> same variants on every render (server and client agree), so there is no
// hydration mismatch.
//
// This is a pure helper (no seed-data writes, no adapter calls); the server page
// feeds these into the hero stepper, the featured tile, and the verify teaser.

import type { Pressing, CoverVariant, RarityTrait } from "@/lib/data/types";

/** Pick the rarity traits that name a scarce treatment (teal / foil), if any. */
function scarceTraits(pressing: Pressing): RarityTrait[] {
  return pressing.raritySheet.filter((t) => t.isScarce);
}

/** A representative trait bundle for a copy: one palette, one grain, one motif. */
function traitBundle(pressing: Pressing, scarce: boolean): RarityTrait[] {
  const sheet = pressing.raritySheet;
  const byCat = (cat: string, wantScarce: boolean) =>
    sheet.find((t) => t.traitCategory === cat && Boolean(t.isScarce) === wantScarce) ??
    sheet.find((t) => t.traitCategory === cat);

  const palette = byCat("Palette", scarce);
  const grain = byCat("Grain density", false);
  const foil = byCat("Foil treatment", scarce);
  const motif = byCat("Groove motif", false);
  const label = byCat("Label variant", false);

  return [palette, grain, foil, motif, label].filter(
    (t): t is RarityTrait => Boolean(t),
  );
}

/**
 * A deterministic set of numbered variants spread across the run.
 * `count` representative copies; the first is forced to a scarce treatment so the
 * hero/teaser can show a visibly special copy when scarce traits exist.
 */
export function deriveVariants(pressing: Pressing, count = 5): CoverVariant[] {
  const { start, end } = pressing.tokenIdRange;
  const span = Math.max(1, end - start);
  const hasScarce = scarceTraits(pressing).length > 0;

  const variants: CoverVariant[] = [];
  for (let i = 0; i < count; i++) {
    // spread token ids across the run deterministically
    const tokenId = start + Math.round((span * i) / Math.max(1, count - 1));
    const scarce = hasScarce && i === 0; // the lead copy is the scarce one
    variants.push({
      tokenId,
      seed: `${pressing.slug}-${tokenId}`,
      traits: traitBundle(pressing, scarce),
      isScarce: scarce,
    });
  }
  return variants;
}

/** The single representative variant for a pressing (a stable scarce-or-standard copy). */
export function representativeVariant(pressing: Pressing): CoverVariant {
  return deriveVariants(pressing, 5)[0];
}

/** The 1-based edition number of a token id within the run. */
export function editionNumberOf(pressing: Pressing, tokenId: number): number {
  return ((tokenId - pressing.tokenIdRange.start) % pressing.runSize) + 1;
}
