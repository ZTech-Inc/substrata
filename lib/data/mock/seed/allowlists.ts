// lib/data/mock/seed/allowlists.ts
//
// 4 named segments (past buyers, shop partners, presale signups).
// Member counts and tier breakdowns match the admin-allowlists brief.
// No em dashes.

import type { Allowlist, AirdropSchedule } from "../../types";

export const allowlists: Allowlist[] = [
  {
    id: "list-soul-brothers-buyers",
    name: "Soul Brothers reissue buyers",
    description: "Everyone who bought a copy of Bayou Telephone in the presale or primary sale.",
    memberCount: 184,
    entries: [
      { id: "entry-sbb-001", walletAddress: "0x9F2b44E1...77Ad", label: "Marcus Trahan, Houston TX, bought Apr 2025",     tier: "past-buyer",     addedAt: "2025-04-18" },
      { id: "entry-sbb-002", walletAddress: "0x4eA1C2D3...0c9D", label: "Marigny Records, shop partner",                  tier: "shop-partner",   addedAt: "2025-01-12" },
      { id: "entry-sbb-003", walletAddress: "0x7c30F1A9...Ee52", label: "Renata Diaz, the Marigny, bought Mar 2026",       tier: "past-buyer",     addedAt: "2026-03-04" },
      { id: "entry-sbb-004", walletAddress: "0xB2E9F4C1...3aD5", label: "Dwayne Arceneaux, New Orleans, bought Mar 2026", tier: "past-buyer",     addedAt: "2026-03-07" },
      { id: "entry-sbb-005", walletAddress: "0x5F1A3B9D...7cE2", label: "Kezia Okafor, Atlanta, bought Apr 2025",         tier: "past-buyer",     addedAt: "2025-04-22" },
      { id: "entry-sbb-006", walletAddress: "0xC4D7E0B2...9fA1", label: "Euclid Records NOLA, shop partner",              tier: "shop-partner",   addedAt: "2025-02-01" },
      { id: "entry-sbb-007", walletAddress: "0x3A8F5C1E...4bD9", label: "Lupe Herrera, Houston, bought May 2026",         tier: "past-buyer",     addedAt: "2026-05-14" },
      { id: "entry-sbb-008", walletAddress: "0x8E2B7D4A...1cF6", label: "Theo Beaumont, Baton Rouge, bought Mar 2026",    tier: "past-buyer",     addedAt: "2026-03-10" },
    ],
  },
  {
    id: "list-shop-partners",
    name: "Shop partners",
    description: "Record shops that stock Substrata pressings and have agreed to the partner terms.",
    memberCount: 22,
    entries: [
      { id: "entry-sp-001", walletAddress: "0x4eA1C2D3...0c9D", label: "Marigny Records, New Orleans",    tier: "shop-partner", addedAt: "2025-01-12" },
      { id: "entry-sp-002", walletAddress: "0xC4D7E0B2...9fA1", label: "Euclid Records NOLA, New Orleans",tier: "shop-partner", addedAt: "2025-02-01" },
      { id: "entry-sp-003", walletAddress: "0x1D9A6F3C...5bE8", label: "Heights Vinyl, Houston",          tier: "shop-partner", addedAt: "2025-03-15" },
      { id: "entry-sp-004", walletAddress: "0xF3B0D2E9...7cA4", label: "Wax Works, Baton Rouge",          tier: "shop-partner", addedAt: "2025-04-20" },
      { id: "entry-sp-005", walletAddress: "0x6C1A4B8E...2dF0", label: "Terminus Sound, Atlanta",         tier: "shop-partner", addedAt: "2025-05-08" },
    ],
  },
  {
    id: "list-presale-signups-lower-nine",
    name: "Presale signups, Pulse of the Lower Nine",
    description: "People who asked to be notified before the public sale of Pulse of the Lower Nine.",
    memberCount: 150,
    entries: [
      { id: "entry-pln-001", walletAddress: "0xA7E3C1B0...4fD2", label: "Nadine Thibeaux, New Orleans, signed up Feb 2025",  tier: "presale-signup", addedAt: "2025-02-14" },
      { id: "entry-pln-002", walletAddress: "0x2B9F7A4C...8eE5", label: "Remy Osei, Houston, signed up Mar 2025",             tier: "presale-signup", addedAt: "2025-03-02" },
      { id: "entry-pln-003", walletAddress: "0xD5E8C2A1...3bF9", label: "Cora Picard, Lafayette, signed up Feb 2025",         tier: "presale-signup", addedAt: "2025-02-27" },
      { id: "entry-pln-004", walletAddress: "0x7F0B3D6A...9cE1", label: "Marcus Trahan, Houston, signed up Jan 2025",         tier: "presale-signup", addedAt: "2025-01-19" },
    ],
  },
  {
    id: "list-second-line-sermon-buyers",
    name: "Second Line Sermon buyers",
    description: "Past buyers of the Treme Brass Collective pressing.",
    memberCount: 256,
    entries: [
      { id: "entry-slsb-001", walletAddress: "0x9F2b44E1...77Ad", label: "Marcus Trahan, Houston, bought Sep 2024",       tier: "past-buyer",   addedAt: "2024-09-15" },
      { id: "entry-slsb-002", walletAddress: "0x7c30F1A9...Ee52", label: "Renata Diaz, the Marigny, bought Sep 2024",     tier: "past-buyer",   addedAt: "2024-09-15" },
      { id: "entry-slsb-003", walletAddress: "0xE1C4A9B3...6dF7", label: "Isadora Melancon, New Orleans, bought Oct 2024",tier: "past-buyer",   addedAt: "2024-10-03" },
      { id: "entry-slsb-004", walletAddress: "0x4eA1C2D3...0c9D", label: "Marigny Records, shop copy, Sep 2024",          tier: "shop-partner", addedAt: "2024-09-14" },
      { id: "entry-slsb-005", walletAddress: "0x8A2F6B1E...4cD0", label: "Florent Guidry, Lafayette, bought Nov 2024",    tier: "past-buyer",   addedAt: "2024-11-17" },
    ],
  },
];

export const airdrops: AirdropSchedule[] = [
  {
    id: "airdrop-001",
    title: "The dub-plate cut",
    note: "Because you bought Bayou Telephone, here is the 24-bit dub-plate transfer of the A-side. Yours to download.",
    perkId: "perk-bt-dub-cut",
    perkLabel: "Dub-plate cut of the A-side",
    segment: {
      allowlistId: "list-soul-brothers-buyers",
      allowlistName: "Soul Brothers reissue buyers",
      recipientCount: 184,
    },
    status: "sent",
    sentAt: "2026-03-05T10:00:00Z",
    txHash: "0x7e4a1c3b...cc12",
  },
  {
    id: "airdrop-002",
    title: "The Treme stems",
    note: "The isolated horn stems from the Second Line Sermon session. You bought the record; here is what was inside it.",
    perkId: "perk-sls-stems",
    perkLabel: "Unreleased horn stems",
    segment: {
      allowlistId: "list-second-line-sermon-buyers",
      allowlistName: "Second Line Sermon buyers",
      recipientCount: 256,
    },
    status: "sent",
    sentAt: "2026-05-02T14:00:00Z",
    txHash: "0xf1b9c4d2...7a08",
  },
  {
    id: "airdrop-003",
    title: "Presale pass, Lower Nine",
    note: "Your presale window for Pulse of the Lower Nine opens April 12. Mint before the public sale opens April 19.",
    perkId: "perk-pln-early",
    perkLabel: "Early access to the next Broussard pressing",
    segment: {
      allowlistId: "list-presale-signups-lower-nine",
      allowlistName: "Presale signups, Pulse of the Lower Nine",
      recipientCount: 150,
    },
    status: "sent",
    sentAt: "2025-04-10T09:00:00Z",
    txHash: "0x3d8a5f1e...b224",
  },
];
