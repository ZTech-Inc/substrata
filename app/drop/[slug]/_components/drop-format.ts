// app/drop/[slug]/_components/drop-format.ts
//
// Number + label formatting for the mint and claim console. These are the LABEL'S
// numbers (price, supply, remaining, edition numbers, royalty splits): they are set
// in Spectral with tabular figures, NEVER in monospace (the on-chain-fact component
// owns the only monospace on the platform). See DESIGN.md "The Mono-Is-On-Chain-Only
// Rule" and briefs/drop.md §8.
//
// The USD companion is the anchor; the edition is on Polygon so a MATIC equivalent is
// defensible and shown plainly alongside, but it never replaces the USD read.
//
// Pure module, no React, no seed-data writes. No em dashes.
//
// formatEth is shared via lib/format.ts; re-exported here so all existing imports
// from "./drop-format" continue to work without any changes at call sites.

import { formatEth } from "@/lib/format";
export { formatEth };

/** ETH per the seed (price is stored in MATIC; the brief shows ETH with a USD companion). */
const USD_PER_ETH = 2630; // the rate the USD companions in the seed payouts imply, held steady here
const MATIC_PER_ETH = 2750; // a plain MATIC equivalent for the Polygon note; USD stays the anchor

/** The plain USD companion, e.g. "about $210". Rounded to a readable figure. */
export function formatUsd(ethValue: number): string {
  const usd = ethValue * USD_PER_ETH;
  // Round to the nearest 5 dollars so it reads like a label's plain price, not a quote.
  const rounded = Math.round(usd / 5) * 5;
  return `about $${rounded.toLocaleString("en-US")}`;
}

/** The plain MATIC equivalent for the Polygon note, e.g. "220 MATIC". */
export function formatMatic(ethValue: number): string {
  const matic = ethValue * MATIC_PER_ETH;
  const rounded = Math.round(matic);
  return `${rounded.toLocaleString("en-US")} MATIC`;
}

/**
 * The edition number, zero-padded to the run's width, e.g. 44 of 300 -> "044".
 * The brief writes claim copy as "Claim pressing 044", so editions read as the
 * foil-numbered obi number, padded to the run size's digit count.
 */
export function padEdition(editionNumber: number, runSize: number): string {
  const width = String(runSize).length;
  return String(editionNumber).padStart(width, "0");
}

/**
 * The supply readout line, plain and warm:
 *   "187 of 300 pressed, 113 left at 0.08 ETH."
 * Sold out collapses to "Sold out, 300 of 300 pressed."
 */
export function supplySentence(
  minted: number,
  runSize: number,
  remaining: number,
  priceEth: number,
): string {
  if (remaining <= 0) {
    return `Sold out, ${runSize} of ${runSize} pressed.`;
  }
  return `${minted} of ${runSize} pressed, ${remaining} left at ${formatEth(priceEth)}.`;
}

/** A short total-cost line for the quantity stepper, e.g. "0.16 ETH for 2 (about $420)". */
export function totalCostSentence(priceEth: number, quantity: number): string {
  const total = priceEth * quantity;
  return `${formatEth(total)} for ${quantity} (${formatUsd(total)})`;
}
