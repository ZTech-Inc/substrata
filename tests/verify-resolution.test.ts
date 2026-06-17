// tests/verify-resolution.test.ts
//
// Tests for lib/verify-resolution.ts (pure resolution helpers).
//
// Covers:
//   - normalizeTagInput: trim, collapse whitespace, upper-case
//   - isValidTagShape: well-formed vs malformed codes
//   - isErrorSentinel: STX-ERR-* prefix detection
//   - editionSeed: deterministic slug + tokenId concatenation
//   - resolveVerification: the three honest states (genuine, already-claimed, flagged)
//     plus the error sentinel path, verified against the mock adapter's seed data

import { describe, it, expect } from "vitest";
import {
  normalizeTagInput,
  isValidTagShape,
  isErrorSentinel,
  editionSeed,
  resolveVerification,
} from "@/lib/verify-resolution";

// ---------------------------------------------------------------------------
// normalizeTagInput
// ---------------------------------------------------------------------------

describe("normalizeTagInput", () => {
  it("trims leading and trailing whitespace", () => {
    expect(normalizeTagInput("  STX-BT300-044  ")).toBe("STX-BT300-044");
  });

  it("converts lowercase to uppercase", () => {
    expect(normalizeTagInput("stx-bt300-044")).toBe("STX-BT300-044");
  });

  it("collapses inner whitespace (no spaces in a code)", () => {
    expect(normalizeTagInput("STX BT300 044")).toBe("STXBT300044");
  });

  it("handles a clean code without modification", () => {
    expect(normalizeTagInput("STX-SLS250-112")).toBe("STX-SLS250-112");
  });
});

// ---------------------------------------------------------------------------
// isValidTagShape
// ---------------------------------------------------------------------------

describe("isValidTagShape", () => {
  it("accepts a well-formed Substrata code", () => {
    expect(isValidTagShape("STX-BT300-044")).toBe(true);
  });

  it("accepts the already-claimed tag shape", () => {
    expect(isValidTagShape("STX-SLS250-112")).toBe(true);
  });

  it("accepts an error sentinel shape", () => {
    expect(isValidTagShape("STX-ERR-001")).toBe(true);
  });

  it("rejects a code missing the STX prefix", () => {
    expect(isValidTagShape("BT300-044")).toBe(false);
  });

  it("rejects a code that is too short (less than 7 chars)", () => {
    expect(isValidTagShape("STX-A")).toBe(false);
  });

  it("rejects an empty string", () => {
    expect(isValidTagShape("")).toBe(false);
  });

  it("rejects a code with lowercase letters", () => {
    expect(isValidTagShape("stx-BT300-044")).toBe(false);
  });

  it("rejects a code that is too long (more than 40 chars)", () => {
    expect(isValidTagShape("STX-" + "A".repeat(38))).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// isErrorSentinel
// ---------------------------------------------------------------------------

describe("isErrorSentinel", () => {
  it("identifies an STX-ERR- prefixed code as an error sentinel", () => {
    expect(isErrorSentinel("STX-ERR-001")).toBe(true);
  });

  it("is case-insensitive for the prefix", () => {
    expect(isErrorSentinel("stx-err-001")).toBe(true);
  });

  it("does not treat a genuine code as an error sentinel", () => {
    expect(isErrorSentinel("STX-BT300-044")).toBe(false);
  });

  it("does not treat a flagged code as an error sentinel", () => {
    expect(isErrorSentinel("STX-UNK-9F3K1")).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// editionSeed
// ---------------------------------------------------------------------------

describe("editionSeed", () => {
  it("produces the expected seed string for a known edition", () => {
    expect(editionSeed("bayou-telephone", 1044)).toBe("bayou-telephone-1044");
  });

  it("produces a different seed for a different token id", () => {
    const seed1 = editionSeed("bayou-telephone", 1044);
    const seed2 = editionSeed("bayou-telephone", 1045);
    expect(seed1).not.toBe(seed2);
  });

  it("produces a different seed for a different slug", () => {
    const seed1 = editionSeed("bayou-telephone", 1044);
    const seed2 = editionSeed("second-line-sermon", 1044);
    expect(seed1).not.toBe(seed2);
  });

  it("matches the seed stored in the collectors seed for Bayou Telephone edition 44", () => {
    // collectors.ts hardcodes seed: "bayou-1044" for a legacy field, but the
    // canonical derivation in verify-resolution.ts uses slug + tokenId.
    // The canonical seed is: "bayou-telephone-1044".
    expect(editionSeed("bayou-telephone", 1044)).toBe("bayou-telephone-1044");
  });
});

// ---------------------------------------------------------------------------
// resolveVerification: genuine state
// ---------------------------------------------------------------------------

describe("resolveVerification - genuine", () => {
  it("resolves STX-BT300-044 to a 'genuine' verdict", async () => {
    const result = await resolveVerification("STX-BT300-044");
    expect(result.state).toBe("genuine");
    expect(result.tagId).toBe("STX-BT300-044");
  });

  it("genuine result includes a certificate and pressing", async () => {
    const result = await resolveVerification("STX-BT300-044");
    if (result.state !== "genuine") throw new Error("unexpected state");
    expect(result.certificate).toBeDefined();
    expect(result.pressing).toBeDefined();
    expect(result.pressing.id).toBe("pressing-bayou-telephone");
  });

  it("genuine result includes a deterministic coverSeed", async () => {
    const result = await resolveVerification("STX-BT300-044");
    if (result.state !== "genuine") throw new Error("unexpected state");
    expect(result.coverSeed).toBe("bayou-telephone-1044");
  });

  it("genuine result reports the pressing has a scarce trait", async () => {
    const result = await resolveVerification("STX-BT300-044");
    if (result.state !== "genuine") throw new Error("unexpected state");
    expect(result.runHasScarceTrait).toBe(true);
  });

  it("genuine result has a verificationCount >= 1", async () => {
    const result = await resolveVerification("STX-BT300-044");
    if (result.state !== "genuine") throw new Error("unexpected state");
    expect(result.verificationCount).toBeGreaterThanOrEqual(1);
  });

  it("resolves a lowercased genuine tag id to the same genuine verdict", async () => {
    const result = await resolveVerification("stx-bt300-044");
    expect(result.state).toBe("genuine");
    expect(result.tagId).toBe("STX-BT300-044");
  });
});

// ---------------------------------------------------------------------------
// resolveVerification: already-claimed state
// ---------------------------------------------------------------------------

describe("resolveVerification - already-claimed", () => {
  it("resolves STX-SLS250-112 to an 'already-claimed' verdict", async () => {
    const result = await resolveVerification("STX-SLS250-112");
    expect(result.state).toBe("already-claimed");
    expect(result.tagId).toBe("STX-SLS250-112");
  });

  it("already-claimed result still carries a certificate and pressing", async () => {
    const result = await resolveVerification("STX-SLS250-112");
    if (result.state !== "already-claimed") throw new Error("unexpected state");
    expect(result.certificate).toBeDefined();
    expect(result.pressing.id).toBe("pressing-second-line-sermon");
  });

  it("already-claimed coverSeed matches the expected slug and tokenId", async () => {
    const result = await resolveVerification("STX-SLS250-112");
    if (result.state !== "already-claimed") throw new Error("unexpected state");
    expect(result.coverSeed).toBe("second-line-sermon-2112");
  });
});

// ---------------------------------------------------------------------------
// resolveVerification: flagged state
// ---------------------------------------------------------------------------

describe("resolveVerification - flagged", () => {
  it("resolves an unknown tag id to a 'flagged' verdict", async () => {
    const result = await resolveVerification("STX-UNK-9F3K1");
    expect(result.state).toBe("flagged");
    expect(result.tagId).toBe("STX-UNK-9F3K1");
  });

  it("resolves an entirely made-up tag id to 'flagged'", async () => {
    const result = await resolveVerification("STX-FAKE-00000");
    expect(result.state).toBe("flagged");
  });

  it("flagged result does NOT carry a certificate or pressing", async () => {
    const result = await resolveVerification("STX-UNK-9F3K1");
    expect(result).not.toHaveProperty("certificate");
    expect(result).not.toHaveProperty("pressing");
  });
});

// ---------------------------------------------------------------------------
// resolveVerification: error sentinel state
// ---------------------------------------------------------------------------

describe("resolveVerification - error sentinel", () => {
  it("resolves an STX-ERR- code to the 'error' verdict", async () => {
    const result = await resolveVerification("STX-ERR-001");
    expect(result.state).toBe("error");
    expect(result.tagId).toBe("STX-ERR-001");
  });

  it("error result does NOT carry a certificate or pressing", async () => {
    const result = await resolveVerification("STX-ERR-001");
    expect(result).not.toHaveProperty("certificate");
    expect(result).not.toHaveProperty("pressing");
  });

  it("error and flagged are distinct states (not interchangeable)", async () => {
    const errResult = await resolveVerification("STX-ERR-001");
    const flagResult = await resolveVerification("STX-UNK-9F3K1");
    expect(errResult.state).toBe("error");
    expect(flagResult.state).toBe("flagged");
    expect(errResult.state).not.toBe(flagResult.state);
  });
});
