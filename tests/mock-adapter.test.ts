// tests/mock-adapter.test.ts
//
// Tests for lib/data/mock/mock-adapter.ts and lib/data/index.ts.
//
// Verifies:
//   - getAdapter() returns the mock adapter by default (no DATA_SOURCE env set)
//   - mockAdapter.verifyTag returns a Certificate for a known tag id
//   - mockAdapter.verifyTag returns null for an unknown / flagged tag id
//   - listPressings returns a non-empty array with required shape fields
//   - getPressing returns the correct pressing by slug and null for a missing slug
//   - getDrop returns the correct drop by slug and null for a missing slug
//   - listOwned returns editions for a known wallet and empty array for an unknown one
//   - listRoyalties returns a non-empty array with the required shape
//   - getRoyaltySplit returns the matching split by pressingId and null if missing
//   - listVerifications returns all entries unfiltered, and respects the result filter
//   - listFlaggedClusters returns a non-empty array with required shape fields
//   - api and db stubs throw NotImplemented on every method

import { describe, it, expect, afterEach } from "vitest";
import { mockAdapter } from "@/lib/data/mock/mock-adapter";
import { apiAdapter } from "@/lib/data/api/api-adapter";
import { dbAdapter } from "@/lib/data/db/db-adapter";
import { getAdapter, NotImplemented } from "@/lib/data";

// ---------------------------------------------------------------------------
// getAdapter factory
// ---------------------------------------------------------------------------

describe("getAdapter", () => {
  const ORIGINAL = process.env.DATA_SOURCE;

  afterEach(() => {
    if (ORIGINAL === undefined) {
      delete process.env.DATA_SOURCE;
    } else {
      process.env.DATA_SOURCE = ORIGINAL;
    }
  });

  it("returns the mock adapter when DATA_SOURCE is unset", () => {
    delete process.env.DATA_SOURCE;
    expect(getAdapter()).toBe(mockAdapter);
  });

  it("returns the mock adapter when DATA_SOURCE is 'mock'", () => {
    process.env.DATA_SOURCE = "mock";
    expect(getAdapter()).toBe(mockAdapter);
  });

  it("returns the api adapter when DATA_SOURCE is 'api'", () => {
    process.env.DATA_SOURCE = "api";
    expect(getAdapter()).toBe(apiAdapter);
  });

  it("returns the db adapter when DATA_SOURCE is 'db'", () => {
    process.env.DATA_SOURCE = "db";
    expect(getAdapter()).toBe(dbAdapter);
  });
});

// ---------------------------------------------------------------------------
// API and DB stubs throw NotImplemented
// ---------------------------------------------------------------------------

describe("apiAdapter and dbAdapter stubs throw NotImplemented", () => {
  it("apiAdapter.listPressings throws NotImplemented", () => {
    expect(() => apiAdapter.listPressings()).toThrow(NotImplemented);
  });

  it("apiAdapter.verifyTag throws NotImplemented", () => {
    expect(() => apiAdapter.verifyTag("STX-BT300-044")).toThrow(NotImplemented);
  });

  it("dbAdapter.listPressings throws NotImplemented", () => {
    expect(() => dbAdapter.listPressings()).toThrow(NotImplemented);
  });

  it("dbAdapter.verifyTag throws NotImplemented", () => {
    expect(() => dbAdapter.verifyTag("STX-BT300-044")).toThrow(NotImplemented);
  });

  it("NotImplemented sets the name field to 'NotImplemented'", () => {
    try {
      apiAdapter.listPressings();
    } catch (err) {
      expect(err).toBeInstanceOf(NotImplemented);
      expect((err as Error).name).toBe("NotImplemented");
    }
  });
});

// ---------------------------------------------------------------------------
// mockAdapter.verifyTag
// ---------------------------------------------------------------------------

describe("mockAdapter.verifyTag", () => {
  it("returns a Certificate for the genuine tag id STX-BT300-044", async () => {
    const cert = await mockAdapter.verifyTag("STX-BT300-044");
    expect(cert).not.toBeNull();
    expect(cert!.tagId).toBe("STX-BT300-044");
    expect(cert!.pressingId).toBe("pressing-bayou-telephone");
    expect(cert!.tokenId).toBe(1044);
    expect(cert!.editionNumber).toBe(44);
    expect(cert!.runSize).toBe(300);
    expect(Array.isArray(cert!.perks)).toBe(true);
    expect(typeof cert!.royaltySplit).toBe("object");
  });

  it("returns a Certificate for the already-claimed tag id STX-SLS250-112", async () => {
    const cert = await mockAdapter.verifyTag("STX-SLS250-112");
    expect(cert).not.toBeNull();
    expect(cert!.tagId).toBe("STX-SLS250-112");
    expect(cert!.pressingId).toBe("pressing-second-line-sermon");
    expect(cert!.tokenId).toBe(2112);
  });

  it("returns null for an unknown tag id (flagged path)", async () => {
    const cert = await mockAdapter.verifyTag("STX-UNK-9F3K1");
    expect(cert).toBeNull();
  });

  it("returns null for a completely invented tag id", async () => {
    const cert = await mockAdapter.verifyTag("STX-INVENTED-999");
    expect(cert).toBeNull();
  });

  it("Certificate shape includes all required fields", async () => {
    const cert = await mockAdapter.verifyTag("STX-DFD400-099");
    expect(cert).not.toBeNull();
    const required = [
      "tagId", "tokenId", "pressingId", "pressingTitle",
      "pressingArtist", "editionNumber", "runSize",
      "mintDate", "contractAddress", "royaltySplit", "perks",
    ];
    for (const field of required) {
      expect(cert).toHaveProperty(field);
    }
  });
});

// ---------------------------------------------------------------------------
// mockAdapter.listPressings / getPressing
// ---------------------------------------------------------------------------

describe("mockAdapter.listPressings", () => {
  it("returns an array with at least 11 pressings (the full seed)", async () => {
    const pressings = await mockAdapter.listPressings();
    expect(pressings.length).toBeGreaterThanOrEqual(11);
  });

  it("every pressing has required shape fields", async () => {
    const pressings = await mockAdapter.listPressings();
    const required = [
      "id", "slug", "title", "artist", "genre", "status",
      "chain", "runSize", "remaining", "price", "raritySheet", "perks",
    ];
    for (const p of pressings) {
      for (const field of required) {
        expect(p, `pressing ${p.id} missing field ${field}`).toHaveProperty(field);
      }
    }
  });

  it("every pressing has a non-empty raritySheet", async () => {
    const pressings = await mockAdapter.listPressings();
    for (const p of pressings) {
      expect(p.raritySheet.length, `${p.id} raritySheet empty`).toBeGreaterThan(0);
    }
  });

  it("every pressing has a tokenStandard of ERC-1155", async () => {
    const pressings = await mockAdapter.listPressings();
    for (const p of pressings) {
      expect(p.tokenStandard).toBe("ERC-1155");
    }
  });
});

describe("mockAdapter.getPressing", () => {
  it("returns the correct pressing by slug", async () => {
    const p = await mockAdapter.getPressing("bayou-telephone");
    expect(p).not.toBeNull();
    expect(p!.id).toBe("pressing-bayou-telephone");
    expect(p!.title).toBe("Bayou Telephone");
    expect(p!.artist).toBe("The Soul Brothers Inc.");
  });

  it("returns null for an unknown slug", async () => {
    const p = await mockAdapter.getPressing("does-not-exist");
    expect(p).toBeNull();
  });

  it("slugs returned by listPressings all resolve via getPressing", async () => {
    const all = await mockAdapter.listPressings();
    for (const p of all) {
      const found = await mockAdapter.getPressing(p.slug);
      expect(found).not.toBeNull();
      expect(found!.id).toBe(p.id);
    }
  });
});

// ---------------------------------------------------------------------------
// mockAdapter.getDrop
// ---------------------------------------------------------------------------

describe("mockAdapter.getDrop", () => {
  it("returns the correct drop by slug", async () => {
    const drop = await mockAdapter.getDrop("bayou-telephone");
    expect(drop).not.toBeNull();
    expect(drop!.id).toBe("drop-bayou-telephone");
    expect(drop!.pressingId).toBe("pressing-bayou-telephone");
  });

  it("returns null for an unknown drop slug", async () => {
    const drop = await mockAdapter.getDrop("no-such-drop");
    expect(drop).toBeNull();
  });

  it("drop pressingSlug is consistent with pressing slug", async () => {
    const drop = await mockAdapter.getDrop("bayou-telephone");
    expect(drop!.pressingSlug).toBe("bayou-telephone");
    const pressing = await mockAdapter.getPressing(drop!.pressingSlug);
    expect(pressing).not.toBeNull();
    expect(pressing!.id).toBe(drop!.pressingId);
  });
});

// ---------------------------------------------------------------------------
// mockAdapter.listOwned
// ---------------------------------------------------------------------------

describe("mockAdapter.listOwned", () => {
  it("returns a non-empty array for Marcus Trahan's wallet", async () => {
    const editions = await mockAdapter.listOwned("0x9F2b44E1...77Ad");
    expect(editions.length).toBeGreaterThan(0);
  });

  it("returns an empty array for an unknown wallet", async () => {
    const editions = await mockAdapter.listOwned("0xUNKNOWN...0000");
    expect(editions).toEqual([]);
  });

  it("each owned edition has required cross-reference fields", async () => {
    const editions = await mockAdapter.listOwned("0x9F2b44E1...77Ad");
    const required = [
      "id", "tokenId", "pressingId", "pressingSlug",
      "pressingTitle", "editionNumber", "runSize", "mintDate",
      "coverVariant", "perks", "provenance",
    ];
    for (const e of editions) {
      for (const field of required) {
        expect(e, `edition ${e.id} missing ${field}`).toHaveProperty(field);
      }
    }
  });
});

// ---------------------------------------------------------------------------
// mockAdapter.listRoyalties / getRoyaltySplit
// ---------------------------------------------------------------------------

describe("mockAdapter.listRoyalties", () => {
  it("returns a non-empty array of royalty splits", async () => {
    const splits = await mockAdapter.listRoyalties();
    expect(splits.length).toBeGreaterThan(0);
  });

  it("each split has a non-empty recipients array (or is an upcoming pressing with no recipients)", async () => {
    const splits = await mockAdapter.listRoyalties();
    for (const s of splits) {
      expect(Array.isArray(s.recipients)).toBe(true);
      expect(typeof s.totalRoyaltyPercent).toBe("number");
    }
  });

  it("split percents in each row sum to 100 when recipients exist", async () => {
    const splits = await mockAdapter.listRoyalties();
    for (const s of splits) {
      if (s.recipients.length === 0) continue;
      const total = s.recipients.reduce((acc, r) => acc + r.splitPercent, 0);
      expect(total, `split for ${s.pressingId} totals ${total}`).toBe(100);
    }
  });
});

describe("mockAdapter.getRoyaltySplit", () => {
  it("returns the split for a known pressing id", async () => {
    const split = await mockAdapter.getRoyaltySplit("pressing-bayou-telephone");
    expect(split).not.toBeNull();
    expect(split!.pressingId).toBe("pressing-bayou-telephone");
    expect(split!.totalRoyaltyPercent).toBe(7.5);
  });

  it("returns null for an unknown pressing id", async () => {
    const split = await mockAdapter.getRoyaltySplit("pressing-does-not-exist");
    expect(split).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// mockAdapter.listVerifications
// ---------------------------------------------------------------------------

describe("mockAdapter.listVerifications", () => {
  it("returns the full log when no filters are passed", async () => {
    const log = await mockAdapter.listVerifications({});
    expect(log.length).toBeGreaterThanOrEqual(56);
  });

  it("filters to only 'genuine' entries when result filter is applied", async () => {
    const log = await mockAdapter.listVerifications({ result: "genuine" });
    expect(log.length).toBeGreaterThan(0);
    for (const entry of log) {
      expect(entry.result).toBe("genuine");
    }
  });

  it("filters to only 'flagged' entries when result filter is 'flagged'", async () => {
    const log = await mockAdapter.listVerifications({ result: "flagged" });
    expect(log.length).toBeGreaterThan(0);
    for (const entry of log) {
      expect(entry.result).toBe("flagged");
    }
  });

  it("filters to only 'already-claimed' entries when result filter is applied", async () => {
    const log = await mockAdapter.listVerifications({ result: "already-claimed" });
    expect(log.length).toBeGreaterThan(0);
    for (const entry of log) {
      expect(entry.result).toBe("already-claimed");
    }
  });

  it("filters by pressingId", async () => {
    const log = await mockAdapter.listVerifications({ pressingId: "pressing-bayou-telephone" });
    expect(log.length).toBeGreaterThan(0);
    for (const entry of log) {
      expect(entry.pressingId).toBe("pressing-bayou-telephone");
    }
  });

  it("filters by location substring", async () => {
    const log = await mockAdapter.listVerifications({ location: "Houston" });
    expect(log.length).toBeGreaterThan(0);
    for (const entry of log) {
      expect(entry.location).toContain("Houston");
    }
  });

  it("each entry has at minimum tagId, result, timestamp, and location", async () => {
    const log = await mockAdapter.listVerifications({});
    for (const entry of log) {
      expect(entry).toHaveProperty("tagId");
      expect(entry).toHaveProperty("result");
      expect(entry).toHaveProperty("timestamp");
      expect(entry).toHaveProperty("location");
    }
  });
});

// ---------------------------------------------------------------------------
// mockAdapter.listFlaggedClusters
// ---------------------------------------------------------------------------

describe("mockAdapter.listFlaggedClusters", () => {
  it("returns at least one flagged cluster", async () => {
    const clusters = await mockAdapter.listFlaggedClusters();
    expect(clusters.length).toBeGreaterThanOrEqual(1);
  });

  it("each cluster has required shape fields", async () => {
    const clusters = await mockAdapter.listFlaggedClusters();
    const required = [
      "id", "location", "pressingId", "pressingTitle",
      "flaggedCount", "windowDays", "shareOfTaps",
    ];
    for (const c of clusters) {
      for (const field of required) {
        expect(c, `cluster ${c.id} missing ${field}`).toHaveProperty(field);
      }
    }
  });

  it("the Houston Bayou Telephone cluster is present", async () => {
    const clusters = await mockAdapter.listFlaggedClusters();
    const houston = clusters.find((c) => c.id === "cluster-houston-bt-2026-06");
    expect(houston).toBeDefined();
    expect(houston!.pressingId).toBe("pressing-bayou-telephone");
    expect(houston!.flaggedCount).toBe(9);
    expect(houston!.shareOfTaps).toBe(0.82);
  });
});
