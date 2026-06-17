// app/admin/royalties/types.ts
//
// View-model shapes shared between the server page (which reads the adapter) and
// the client surface (which holds the interactive state). Kept exact, no `any`.

import type { RoyaltySplit, RecipientRole } from "@/lib/data/types";
import { USD_PER_ETH, formatUsd } from "@/lib/format";

/** The stated ETH -> USD rate the surface shows its companion figures at. It is
 *  the same rate the seeded payouts were recorded at, so every figure on the
 *  page is internally consistent (a payout of 0.14 ETH reads as about $462).
 *  Re-exported from lib/format so the single rate can never drift between
 *  surfaces; existing `./types` importers are unchanged. */
export { USD_PER_ETH };

/** A royalty split joined to the human pressing facts Naomi reads (title, artist,
 *  format), so the surface never shows a raw pressing id. */
export interface PressingRoyalty {
  pressingId: string;
  /** e.g. "Bayou Telephone". */
  title: string;
  /** e.g. "The Soul Brothers Inc." */
  artist: string;
  /** e.g. "1971 reissue". */
  format: string;
  /** e.g. "deep-funk" (for a quiet genre caption). */
  genre: string;
  split: RoyaltySplit;
}

/** The aggregate the headline statement reads, computed from every split. */
export interface RoyaltyAggregate {
  totalOwedEth: number;
  totalPaidToDateEth: number;
  /** How many distinct recipients are owed money right now (owed-now > 0). */
  owedRecipientCount: number;
  /** How many pressings have a configured split (recipients length > 0). */
  pressingsWithSplit: number;
  /** Total pressings on the surface (incl. brand-new, no-split ones). */
  pressingCount: number;
}

/** Roles -> the plain word shown beside a recipient. The display name already
 *  carries the role in parentheses for most rows; this is the short Label-type
 *  tag in the ROLE column, in Naomi's register (no "rights-holder" jargon). */
export const roleLabel: Record<RecipientRole, string> = {
  artist: "Artist",
  estate: "Estate",
  "arranger-estate": "Arranger's estate",
  label: "Label",
  "licensing-partner": "Licensing partner",
};

/** ETH formatter: two decimals, tabular-friendly, never mono (the label's
 *  number, set in Spectral). Returns the digits only; the unit is rendered
 *  separately so it can be styled down. */
export function fmtEth(value: number): string {
  return value.toFixed(2);
}

/** USD companion at the stated rate. Whole dollars, grouped, "about" framing is
 *  added by the caller so a non-technical owner reads it as an estimate.
 *  Delegates to the shared formatter so the rate stays single-sourced. */
export function fmtUsd(eth: number): string {
  return formatUsd(eth);
}

/** A short, recent, human date for the payout history ("8 May 2026"). Pinned to
 *  UTC so a date-only seed string renders the same day on server and client (no
 *  hydration mismatch); en-GB keeps the "D Month YYYY" order. */
export function fmtDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
