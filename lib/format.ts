// lib/format.ts
//
// Shared label-number formatters and genre lookup used across three or more
// surfaces. Pure module: no React, no data-layer imports, no side effects.
//
// The Mono-Is-On-Chain-Only Rule applies throughout. These are the label's
// numbers (prices, supply, genres) set in Spectral tabular figures by the
// caller, never in SplineSansMono.

import type { Pressing } from "@/lib/data/types";

/** Trim trailing zeros from a fixed decimal: "0.080" -> "0.08". */
function trimZeros(fixed: string): string {
  return fixed.replace(/0+$/, "").replace(/\.$/, "");
}

/** A 3-digit zero-padded edition/run number, e.g. 44 -> "044". */
export function pad3(n: number): string {
  return String(n).padStart(3, "0");
}

/**
 * A price in ETH, plain and warm: "0.08 ETH".
 * Trims trailing zeros and appends the unit. The caller sets Spectral
 * tabular-numeric figures; the unit is part of the returned string.
 *
 * Under 1 ETH: 3 decimal places (trimmed). At or above 1 ETH: 2.
 */
export function formatEth(value: number): string {
  const fixed = value < 1 ? value.toFixed(3) : value.toFixed(2);
  return `${trimZeros(fixed)} ETH`;
}

/**
 * The single USD reference rate for ETH companions across the app. One constant
 * so the secondary USD figure can never drift between surfaces. It is a plausible
 * fixed reference for this build, always a companion and never the headline.
 */
export const USD_PER_ETH = 3300;

/**
 * A whole-dollar USD companion for an ETH figure, grouped, no symbol decisions:
 * returns just the grouped number ("4,851"). Callers add the "$" / "about"
 * framing so a non-technical reader sees it as an estimate.
 */
export function formatUsd(eth: number): string {
  return Math.round(eth * USD_PER_ETH).toLocaleString("en-US");
}

// ---------------------------------------------------------------------------
// Dates. The seed stores DATE-ONLY strings ("2025-04-18"). Parsing those with
// new Date(iso) yields UTC midnight, and toLocaleDateString() WITHOUT a fixed
// timeZone renders in the runtime zone, so a UTC server and a US-time browser
// disagree on the day: a wrong date AND a React hydration mismatch. Every
// date-only field is routed through these helpers, which pin the parse to UTC
// (`${iso}T00:00:00Z`) and the format to `timeZone: "UTC"`, so server and client
// always render the same day. (Datetime timestamps with a time component are a
// separate concern and do not use these.)
// ---------------------------------------------------------------------------

/** Build a UTC-midnight Date from a date-only ISO string, or null if invalid. */
function utcDateOnly(iso: string): Date | null {
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** A long, human date, UTC-pinned: "March 2, 2026". Body face, never mono. */
export function formatDate(iso: string): string {
  const d = utcDateOnly(iso);
  if (!d) return iso;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

/** A short, human date, UTC-pinned: "Mar 2, 2026". Body face, never mono. */
export function formatDateShort(iso: string): string {
  const d = utcDateOnly(iso);
  if (!d) return iso;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

/** A short month-and-year, UTC-pinned: "March 2026". Used in eyebrows. */
export function formatMonthYear(iso: string): string {
  const d = utcDateOnly(iso);
  if (!d) return iso;
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    timeZone: "UTC",
  });
}

/** The 4-digit year only, UTC-pinned, for date-only strings: 2026. */
export function formatYear(iso: string): number | string {
  const d = utcDateOnly(iso);
  if (!d) return iso;
  return d.getUTCFullYear();
}

/**
 * Display label for a genre key. Title-case, as Substrata writes its catalog.
 * Used anywhere a genre slug is rendered as readable text.
 */
export const GENRE_LABEL: Record<Pressing["genre"], string> = {
  "deep-funk": "Deep funk",
  "gulf-coast-soul": "Gulf-coast soul",
  "second-line-brass": "Second-line brass",
  dub: "Dub",
};
