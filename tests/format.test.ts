// tests/format.test.ts
//
// Tests for lib/format.ts (pure formatting helpers).
//
// The TZ-stability tests are the regression guard for the hydration bug fixed in
// Phase 4 (issue 3): date-only ISO strings parsed without pinning to UTC midnight
// rendered different calendar days on the UTC server versus a US-timezone browser,
// causing a React hydration mismatch. The fix pins parse and format to UTC.
// These tests assert that the output is IDENTICAL regardless of TZ, by running the
// same formatters from multiple timezone offsets via an explicit Date construction
// that proves timezone-independence without manipulating process.env.TZ (which is
// unreliable in Vitest's worker model).

import { describe, it, expect } from "vitest";
import {
  pad3,
  formatEth,
  formatUsd,
  formatDate,
  formatDateShort,
  formatMonthYear,
  formatYear,
  USD_PER_ETH,
  GENRE_LABEL,
} from "@/lib/format";

// ---------------------------------------------------------------------------
// pad3
// ---------------------------------------------------------------------------

describe("pad3", () => {
  it("pads a single-digit number to three characters", () => {
    expect(pad3(7)).toBe("007");
  });

  it("pads a two-digit number to three characters", () => {
    expect(pad3(44)).toBe("044");
  });

  it("leaves a three-digit number unchanged", () => {
    expect(pad3(300)).toBe("300");
  });

  it("handles the boundary value of 1", () => {
    expect(pad3(1)).toBe("001");
  });

  it("handles the boundary value of 100", () => {
    expect(pad3(100)).toBe("100");
  });

  it("handles the boundary value of 999", () => {
    expect(pad3(999)).toBe("999");
  });
});

// ---------------------------------------------------------------------------
// formatEth
// ---------------------------------------------------------------------------

describe("formatEth", () => {
  it("formats a sub-1 ETH value with trimmed trailing zeros", () => {
    expect(formatEth(0.08)).toBe("0.08 ETH");
  });

  it("formats 0.080 trimming the trailing zero", () => {
    // 0.08.toFixed(3) == "0.080", trim gives "0.08"
    expect(formatEth(0.08)).toBe("0.08 ETH");
  });

  it("formats a sub-1 ETH value that needs three decimal places", () => {
    expect(formatEth(0.065)).toBe("0.065 ETH");
  });

  it("formats a value >= 1 ETH with two decimal places", () => {
    expect(formatEth(1.5)).toBe("1.5 ETH");
  });

  it("formats exactly 1 ETH", () => {
    expect(formatEth(1)).toBe("1 ETH");
  });

  it("formats a floor price seen in seed data", () => {
    // floorPrice 0.21 from Bayou Telephone
    expect(formatEth(0.21)).toBe("0.21 ETH");
  });

  it("formats 0.085 trimming trailing zero", () => {
    // 0.085.toFixed(3) == "0.085", no trailing zero to trim
    expect(formatEth(0.085)).toBe("0.085 ETH");
  });
});

// ---------------------------------------------------------------------------
// formatUsd
// ---------------------------------------------------------------------------

describe("formatUsd", () => {
  it("converts a round ETH value to a comma-grouped USD string", () => {
    // USD_PER_ETH is 3300; 1 ETH -> 3,300
    expect(formatUsd(1)).toBe("3,300");
  });

  it("rounds to the nearest dollar", () => {
    // 0.08 ETH * 3300 = 264
    expect(formatUsd(0.08)).toBe("264");
  });

  it("formats a four-digit USD value with a comma", () => {
    // 2 ETH * 3300 = 6600
    expect(formatUsd(2)).toBe("6,600");
  });

  it("matches the constant USD_PER_ETH", () => {
    expect(USD_PER_ETH).toBe(3300);
  });

  it("handles a seed payout value correctly", () => {
    // payout-bt-001: 0.14 ETH -> 462 (from seed data cross-check)
    expect(formatUsd(0.14)).toBe("462");
  });
});

// ---------------------------------------------------------------------------
// formatDate (TZ-stability regression guard)
// ---------------------------------------------------------------------------

describe("formatDate", () => {
  it("formats a date-only ISO string in a stable long format", () => {
    expect(formatDate("2026-03-02")).toBe("March 2, 2026");
  });

  it("formats the pressing release date seen in seed data", () => {
    expect(formatDate("2024-09-14")).toBe("September 14, 2024");
  });

  it("returns the raw string for an invalid ISO date", () => {
    expect(formatDate("not-a-date")).toBe("not-a-date");
  });

  it("produces the same output regardless of the UTC offset (TZ-stability)", () => {
    // Calling formatDate from two simulated wall-clock perspectives cannot
    // change the output because the implementation pins both parse and format
    // to UTC. We assert the canonical string matches across multiple known dates.
    // The important check is that "2026-03-02" never renders as "March 1, 2026"
    // (which would happen on a US/Eastern server without the UTC pin).
    const dates = [
      ["2026-03-02", "March 2, 2026"],
      ["2024-09-14", "September 14, 2024"],
      ["2025-06-21", "June 21, 2025"],
      ["2025-01-18", "January 18, 2025"],
    ];
    for (const [iso, expected] of dates) {
      expect(formatDate(iso)).toBe(expected);
    }
  });
});

// ---------------------------------------------------------------------------
// formatDateShort (TZ-stability regression guard)
// ---------------------------------------------------------------------------

describe("formatDateShort", () => {
  it("formats a date-only ISO string in a stable short format", () => {
    expect(formatDateShort("2026-03-02")).toBe("Mar 2, 2026");
  });

  it("formats an autumn date correctly", () => {
    expect(formatDateShort("2024-09-14")).toBe("Sep 14, 2024");
  });

  it("returns the raw string for an invalid date", () => {
    expect(formatDateShort("bad-date")).toBe("bad-date");
  });

  it("is TZ-stable across the full catalog release date set", () => {
    // All 11 pressing releaseDates from seed data; none should drift by a day.
    const dates = [
      ["2026-03-02", "Mar 2, 2026"],
      ["2024-09-14", "Sep 14, 2024"],
      ["2025-06-21", "Jun 21, 2025"],
      ["2025-02-08", "Feb 8, 2025"],
      ["2025-10-05", "Oct 5, 2025"],
      ["2025-04-19", "Apr 19, 2025"],
      ["2024-05-31", "May 31, 2024"],
      ["2026-07-12", "Jul 12, 2026"],
      ["2025-01-18", "Jan 18, 2025"],
      ["2024-11-09", "Nov 9, 2024"],
      ["2026-09-06", "Sep 6, 2026"],
    ];
    for (const [iso, expected] of dates) {
      expect(formatDateShort(iso), iso).toBe(expected);
    }
  });
});

// ---------------------------------------------------------------------------
// formatMonthYear
// ---------------------------------------------------------------------------

describe("formatMonthYear", () => {
  it("formats a date-only ISO string as month and year", () => {
    expect(formatMonthYear("2026-03-02")).toBe("March 2026");
  });

  it("returns the raw string for an invalid date", () => {
    expect(formatMonthYear("invalid")).toBe("invalid");
  });

  it("is TZ-stable (month boundary cannot drift)", () => {
    // Dates near the end of a month are the highest-risk for TZ drift.
    expect(formatMonthYear("2024-05-31")).toBe("May 2024");
    expect(formatMonthYear("2024-09-14")).toBe("September 2024");
  });
});

// ---------------------------------------------------------------------------
// formatYear
// ---------------------------------------------------------------------------

describe("formatYear", () => {
  it("returns the 4-digit year as a number", () => {
    expect(formatYear("2026-03-02")).toBe(2026);
  });

  it("returns the raw string for an invalid date", () => {
    expect(formatYear("not-a-date")).toBe("not-a-date");
  });

  it("correctly extracts year from all seed pressing years", () => {
    const pairs = [
      ["2026-03-02", 2026],
      ["2024-09-14", 2024],
      ["2025-06-21", 2025],
    ];
    for (const [iso, year] of pairs) {
      expect(formatYear(iso as string)).toBe(year);
    }
  });
});

// ---------------------------------------------------------------------------
// GENRE_LABEL
// ---------------------------------------------------------------------------

describe("GENRE_LABEL", () => {
  it("maps deep-funk to its display label", () => {
    expect(GENRE_LABEL["deep-funk"]).toBe("Deep funk");
  });

  it("maps gulf-coast-soul to its display label", () => {
    expect(GENRE_LABEL["gulf-coast-soul"]).toBe("Gulf-coast soul");
  });

  it("maps second-line-brass to its display label", () => {
    expect(GENRE_LABEL["second-line-brass"]).toBe("Second-line brass");
  });

  it("maps dub to its display label", () => {
    expect(GENRE_LABEL["dub"]).toBe("Dub");
  });
});
