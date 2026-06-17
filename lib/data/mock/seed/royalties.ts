// lib/data/mock/seed/royalties.ts
//
// Re-exports the royalty splits already embedded in pressings.ts.
// This keeps a single source of truth: the split lives on the Pressing object,
// and this module derives the flat list for adapter.listRoyalties() and
// adapter.getRoyaltySplit().

import { pressings } from "./pressings";
import type { RoyaltySplit } from "../../types";

export const royaltySplits: RoyaltySplit[] = pressings.map((p) => p.royaltySplit);
