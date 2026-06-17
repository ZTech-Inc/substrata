// lib/data/mock/seed/tags.ts
//
// NFC/QR tag-to-certificate mappings for verifyTag().
// Three states represented: genuine (STX-BT300-044), already-claimed (STX-SLS250-112),
// flagged/unknown (all STX-UNK-* tags). No em dashes.
//
// Cross-references:
//   STX-BT300-044  -> pressing-bayou-telephone, edition 44, tokenId 1044, collector 0x9F2b44E1...77Ad
//   STX-SLS250-112 -> pressing-second-line-sermon, edition 112, tokenId 2112, already claimed

import type { Certificate } from "../../types";
import { pressings } from "./pressings";

const bayouPressing = pressings.find((p) => p.id === "pressing-bayou-telephone")!;
const slsPressing   = pressings.find((p) => p.id === "pressing-second-line-sermon")!;

// verifyTag() returns Certificate | null.
// A null return from verifyTag indicates flagged (no matching tag).
// The certificates array covers the genuine and already-claimed cases.
// STX-UNK-* tags return null (flagged) because they have no certificate.

export const certificates: Certificate[] = [
  // --- Genuine (unclaimed digital twin) ---
  {
    tagId: "STX-BT300-044",
    tokenId: 1044,
    pressingId: "pressing-bayou-telephone",
    pressingTitle: "Bayou Telephone",
    pressingArtist: "The Soul Brothers Inc.",
    editionNumber: 44,
    runSize: 300,
    mintDate: "2026-03-02",
    contractAddress: "0x6B17D22...A0c2",
    royaltySplit: bayouPressing.royaltySplit,
    perks: bayouPressing.perks,
  },
  // --- Already-claimed (digital twin owned by Renata Diaz, owner withheld on verify) ---
  {
    tagId: "STX-SLS250-112",
    tokenId: 2112,
    pressingId: "pressing-second-line-sermon",
    pressingTitle: "Second Line Sermon",
    pressingArtist: "Treme Brass Collective",
    editionNumber: 112,
    runSize: 250,
    mintDate: "2024-09-14",
    contractAddress: "0x8A4E11F2...C9b7",
    royaltySplit: slsPressing.royaltySplit,
    perks: slsPressing.perks,
  },
  // More genuine tags to support the verification log entries
  {
    tagId: "STX-BT300-112",
    tokenId: 1112,
    pressingId: "pressing-bayou-telephone",
    pressingTitle: "Bayou Telephone",
    pressingArtist: "The Soul Brothers Inc.",
    editionNumber: 112,
    runSize: 300,
    mintDate: "2026-03-09",
    contractAddress: "0x6B17D22...A0c2",
    royaltySplit: bayouPressing.royaltySplit,
    perks: bayouPressing.perks,
  },
  {
    tagId: "STX-DFD400-099",
    tokenId: 3099,
    pressingId: "pressing-dub-for-the-drowned",
    pressingTitle: "Dub for the Drowned",
    pressingArtist: "King Hollow",
    editionNumber: 99,
    runSize: 400,
    mintDate: "2025-06-21",
    contractAddress: "0xC5B2990F...7aE3",
    royaltySplit: pressings.find((p) => p.id === "pressing-dub-for-the-drowned")!.royaltySplit,
    perks: pressings.find((p) => p.id === "pressing-dub-for-the-drowned")!.perks,
  },
];
