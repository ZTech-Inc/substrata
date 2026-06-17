// lib/verify-resolution.ts
//
// Read-only derivation helpers for the phygital verify flow (/verify, /verify/[tag]).
// This is pure resolution logic, NOT seed data: it never writes lib/data/mock/* and
// reads everything it needs through getAdapter(). It exists because the adapter's
// verifyTag(tagId) returns Certificate | null, and the verdict surface needs a few
// things the bare Certificate does not carry:
//
//   1. genuine-unclaimed vs already-claimed: a Certificate is returned for BOTH the
//      genuine and the already-claimed cases (the tag matches a real pressing either
//      way). The claimed twist is a property of the tag, so we classify by tag id
//      against the seed's known already-claimed tags (e.g. STX-SLS250-112), exactly
//      as lib/data/mock/seed/tags.ts and the verification log document them.
//   2. a cover seed: the genuine and claimed states render the exact numbered cover
//      variant via CoverTile. The Certificate carries the tokenId and the pressing,
//      so we derive the deterministic seed the same way the rest of the app does
//      (slug + tokenId), and read the scarce flag from the pressing's rarity sheet.
//   3. a network-error path that is honestly reachable and DISTINCT from flagged: a
//      sentinel tag shape (STX-ERR-*) models a verification-service outage so the
//      error state is demonstrable without faking a thrown adapter (and a genuinely
//      thrown adapter is also caught and mapped to the same error verdict).
//
// The verdict word, mark, and layout (not these helpers) carry meaning to the user;
// this module only resolves which honest state a tag is in.

import type { Certificate, Pressing, VerificationResult } from "@/lib/data/types";
import { getAdapter } from "@/lib/data";

// ---------------------------------------------------------------------------
// Tag-id shape. Real Substrata codes are printed on the foil obi strip and start
// with STX. We validate the shape plainly (the manual-entry fallback uses this to
// give an in-voice error), never with Solidity-grade strictness.
// ---------------------------------------------------------------------------

/** A Substrata tag id starts with STX and is followed by code groups, e.g. STX-BT300-044. */
const TAG_SHAPE = /^STX-[A-Z0-9]+(?:-[A-Z0-9]+)*$/;

/** Normalize raw manual input: trim, collapse inner whitespace, upper-case. */
export function normalizeTagInput(raw: string): string {
  return raw.trim().replace(/\s+/g, "").toUpperCase();
}

/** True when a normalized string has the shape of a Substrata obi code. */
export function isValidTagShape(normalized: string): boolean {
  return TAG_SHAPE.test(normalized) && normalized.length >= 7 && normalized.length <= 40;
}

// ---------------------------------------------------------------------------
// Already-claimed and error classification.
// ---------------------------------------------------------------------------

// Tags whose digital twin is already owned by someone else (genuine, but spoken for).
// Sourced from the seed: lib/data/mock/seed/tags.ts marks STX-SLS250-112 as the
// already-claimed example, and the verification log records the same tag with
// result "already-claimed". Kept here as a derivation input, not as seed data.
const CLAIMED_TAGS: ReadonlySet<string> = new Set([
  "STX-SLS250-112",
]);

/** A sentinel shape that models a verification-service outage (the error state). */
const ERROR_TAG_PREFIX = "STX-ERR-";

export function isErrorSentinel(tagId: string): boolean {
  return tagId.toUpperCase().startsWith(ERROR_TAG_PREFIX);
}

function isClaimedTag(tagId: string): boolean {
  return CLAIMED_TAGS.has(tagId.toUpperCase());
}

// ---------------------------------------------------------------------------
// Cover seed derivation. The catalog/collector derive a stable per-edition seed
// from the slug + token id; the verify result renders the SAME numbered variant,
// so it derives the identical seed. Scarcity is read from the pressing's rarity
// sheet (whether the run has a scarce trait that this token could carry); the
// CoverTile honors an explicit isScarce when present.
// ---------------------------------------------------------------------------

/** The deterministic CoverTile seed for a specific numbered edition. */
export function editionSeed(pressingSlug: string, tokenId: number): string {
  return `${pressingSlug}-${tokenId}`;
}

// ---------------------------------------------------------------------------
// The resolved verdict the result page renders. A discriminated union so each
// state carries exactly the data it honestly can (and no more, e.g. the claimed
// state never carries owner identity).
// ---------------------------------------------------------------------------

export interface ResolvedGenuine {
  state: Extract<VerificationResult, "genuine" | "already-claimed">;
  tagId: string;
  certificate: Certificate;
  pressing: Pressing;
  /** Deterministic seed for the numbered cover variant (CoverTile). */
  coverSeed: string;
  /** Whether this run carries a scarce trait (drives the cover treatment). */
  runHasScarceTrait: boolean;
  /** How many times this exact copy has been verified (the label's number, plain). */
  verificationCount: number;
  /** Pressing slug for the claim hand-off (genuine-unclaimed routes to /drop/[slug]). */
  pressingSlug: string;
}

export interface ResolvedFlagged {
  state: Extract<VerificationResult, "flagged">;
  tagId: string;
}

export interface ResolvedError {
  state: Extract<VerificationResult, "error">;
  tagId: string;
}

export type ResolvedVerification = ResolvedGenuine | ResolvedFlagged | ResolvedError;

// ---------------------------------------------------------------------------
// The resolve. All data through the adapter. Returns a discriminated verdict;
// never throws (a thrown adapter is caught and mapped to the error verdict, which
// is kept DISTINCT from flagged so a network blip never reads as "not genuine").
// ---------------------------------------------------------------------------

export async function resolveVerification(rawTagId: string): Promise<ResolvedVerification> {
  // Codes are printed in upper case on the foil obi strip; a tap or a hand-typed
  // lowercase code should still match. Normalize once and resolve on that, so the
  // verdict never turns on letter case. The normalized id is what we display.
  const tagId = normalizeTagInput(rawTagId);

  // Honest, reachable network-error demonstration, kept distinct from flagged.
  if (isErrorSentinel(tagId)) {
    return { state: "error", tagId };
  }

  const adapter = getAdapter();

  let certificate: Certificate | null;
  try {
    certificate = await adapter.verifyTag(tagId);
  } catch {
    // The verification service was unreachable. This is NOT a flagged verdict:
    // telling a holder their genuine record "cannot be verified" on a blip would
    // be a trust failure (verify brief, Key State E).
    return { state: "error", tagId };
  }

  // null = no matching tag -> flagged / cannot-verify (never "FAKE").
  if (!certificate) {
    return { state: "flagged", tagId };
  }

  // Matched. Resolve the pressing for the cover, provenance, and royalty surface.
  let pressing: Pressing | null = null;
  try {
    const pressings = await adapter.listPressings();
    pressing = pressings.find((p) => p.id === certificate!.pressingId) ?? null;
  } catch {
    return { state: "error", tagId };
  }

  // A matched tag whose pressing record cannot be loaded is a service problem, not
  // a counterfeit; keep it in the error lane rather than alarming the holder.
  if (!pressing) {
    return { state: "error", tagId };
  }

  // The label's plain "verified N times" number comes from the verification log
  // (the honest source), read through the adapter. Fall back to 1 (this tap).
  let verificationCount = 1;
  try {
    const log = await adapter.listVerifications({});
    const match = log.find((entry) => entry.tagId === tagId);
    if (match?.verificationCount && match.verificationCount > 0) {
      verificationCount = match.verificationCount;
    }
  } catch {
    // A missing log is not fatal to the verdict; keep the conservative count.
  }

  const runHasScarceTrait = pressing.raritySheet.some((t) => t.isScarce);

  return {
    state: isClaimedTag(tagId) ? "already-claimed" : "genuine",
    tagId,
    certificate,
    pressing,
    coverSeed: editionSeed(pressing.slug, certificate.tokenId),
    runHasScarceTrait,
    verificationCount,
    pressingSlug: pressing.slug,
  };
}
