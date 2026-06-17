// app/pressings/[slug]/_components/format.ts
//
// The label's numbers, formatted plainly in the body face (the caller sets Spectral
// + tabular figures). NEVER mono: prices, supply, counts, percentages, and dates are
// the label's numbers, not the chain's (the Mono-Is-On-Chain-Only Rule). Mono is
// confined to the OnChainFact component.
//
// Also the explorer / marketplace link builders, mirroring the home page's approach
// so the contract pill links to PolygonScan and the marketplace links are consistent.
//
// formatEth and GENRE_LABEL are shared via lib/format.ts; re-exported here so all
// existing imports from "./format" continue to work without any changes at call sites.

import type { Pressing } from "@/lib/data/types";
import { formatDate, formatMonthYear, formatUsd } from "@/lib/format";
export { formatEth, GENRE_LABEL, pad3 } from "@/lib/format";

/** Format the mint price in MATIC plainly (the drop is priced in MATIC). */
export function formatMatic(value: number): string {
  const fixed = value.toFixed(3).replace(/0+$/, "").replace(/\.$/, "");
  return `${fixed} MATIC`;
}

/**
 * A USD companion for an ETH figure, at the shared reference rate. Kept simple
 * and rounded; it is a companion, never the headline. The single rate lives in
 * lib/format.ts so the USD echo can never drift between surfaces.
 */
export function ethToUsd(value: number): string {
  return `$${formatUsd(value)}`;
}

/** A human percentage, trimming a trailing .0 (e.g. 73.3 stays, 70.0 -> 70). */
export function formatPercent(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? `${rounded}%` : `${rounded.toFixed(1)}%`;
}

/** A long, readable date for a release, e.g. "March 2, 2026" (UTC-pinned). */
export function formatReleaseDate(iso: string): string {
  return formatDate(iso);
}

/** A short month-year for a release, e.g. "March 2026" (UTC-pinned, eyebrows). */
export function formatReleaseMonth(iso: string): string {
  return formatMonthYear(iso);
}

/** The catalog / obi code for a pressing, e.g. "STX-BT300". */
export function obiCodeFor(pressing: Pressing): string {
  const initials = pressing.title
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();
  return `STX-${initials}${pressing.runSize}`;
}

/** PolygonScan address link for the contract (Polygon only). */
export function explorerHref(pressing: Pressing): string | undefined {
  if (pressing.chain !== "polygon") return undefined;
  return `https://polygonscan.com/address/${pressing.contractAddress.replace(/…|\.\.\./g, "")}`;
}

/** OpenSea collection link. */
export function openseaHref(pressing: Pressing): string {
  return `https://opensea.io/collection/${pressing.slug}`;
}

/** Magic Eden collection link. */
export function magicEdenHref(pressing: Pressing): string {
  return `https://magiceden.io/collections/polygon/${pressing.slug}`;
}

/** The IPFS gateway link for a metadata CID, if pinned. */
export function metadataHref(pressing: Pressing): string | undefined {
  if (!pressing.metadataUri) return undefined;
  const cid = pressing.metadataUri.replace(/^ipfs:\/\//, "").replace(/^ar:\/\//, "");
  if (pressing.metadataUri.startsWith("ar://")) {
    return `https://arweave.net/${cid}`;
  }
  return `https://ipfs.io/ipfs/${cid}`;
}
