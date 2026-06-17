// lib/data/mock/seed/drops.ts
//
// One Drop per minting/claimable pressing. Cross-references pressingId/pressingSlug
// are consistent with pressings.ts. No em dashes.

import type { Drop } from "../../types";

export const drops: Drop[] = [
  {
    id: "drop-bayou-telephone",
    slug: "bayou-telephone",
    pressingId: "pressing-bayou-telephone",
    pressingSlug: "bayou-telephone",
    pressingTitle: "Bayou Telephone",
    pressingArtist: "The Soul Brothers Inc.",
    price: 0.08,
    runSize: 300,
    remaining: 116,
    mintState: "idle",
    allowlistWindowStart: "2026-02-23T10:00:00Z",
    allowlistWindowEnd: "2026-03-01T23:59:59Z",
    publicWindowStart: "2026-03-02T00:00:00Z",
  },
  {
    id: "drop-dub-for-the-drowned",
    slug: "dub-for-the-drowned",
    pressingId: "pressing-dub-for-the-drowned",
    pressingSlug: "dub-for-the-drowned",
    pressingTitle: "Dub for the Drowned",
    pressingArtist: "King Hollow",
    price: 0.06,
    runSize: 400,
    remaining: 93,
    mintState: "idle",
    allowlistWindowStart: "2025-06-14T10:00:00Z",
    allowlistWindowEnd: "2025-06-20T23:59:59Z",
    publicWindowStart: "2025-06-21T00:00:00Z",
  },
  {
    id: "drop-pulse-of-the-lower-nine",
    slug: "pulse-of-the-lower-nine",
    pressingId: "pressing-pulse-of-the-lower-nine",
    pressingSlug: "pulse-of-the-lower-nine",
    pressingTitle: "Pulse of the Lower Nine",
    pressingArtist: "Desmond Broussard",
    price: 0.075,
    runSize: 350,
    remaining: 48,
    mintState: "idle",
    allowlistWindowStart: "2025-04-12T10:00:00Z",
    allowlistWindowEnd: "2025-04-18T23:59:59Z",
    publicWindowStart: "2025-04-19T00:00:00Z",
  },
];
