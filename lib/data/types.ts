// lib/data/types.ts
//
// Real domain types derived from briefs/*.md (Phase 3.7, scaffold-finalize).
// All types are exact (no `any`). The mock data in mock/data.ts type-checks
// against these. Content phase (Phase 4+) expands the seed data.

// ---------------------------------------------------------------------------
// Shared enums
// ---------------------------------------------------------------------------

export type Chain = "polygon" | "ethereum" | "base";

export type Status =
  | "minting"    // live drop, primary mint open
  | "claimable"  // physical copies exist; digital twin can be claimed
  | "sold-out"   // run fully minted; secondary market only
  | "secondary"  // older pressing; primary mint closed, trades secondhand
  | "upcoming"   // announced, not yet minting
  | "draft";     // admin-only: not yet published

export type VerificationResult =
  | "genuine"        // matched; unclaimed or owned by viewer
  | "already-claimed" // genuine, but digital twin owned by someone else
  | "flagged"        // no match or non-resolving tag
  | "loading"        // resolve in progress
  | "error";         // network failure (distinct from flagged)

export type MintState =
  | "idle"      // connected, eligible, funded, on the right network
  | "approve"   // wallet prompt open
  | "pending"   // tx submitted
  | "success"   // tx confirmed
  | "error";    // tx failed

// ---------------------------------------------------------------------------
// Generative cover trait system (from briefs/pressing-detail.md, admin-collections.md)
// ---------------------------------------------------------------------------

export interface RarityTrait {
  traitCategory: string;    // e.g. "Palette", "Grain density", "Foil treatment"
  traitValue: string;       // e.g. "Marigold + Coral", "Teal overprint pass"
  count: number;            // copies with this trait
  percentOfRun: number;     // count / runSize * 100
  isScarce?: boolean;       // flagged scarce (e.g. teal overprint, foil)
}

export interface CoverVariant {
  tokenId: number;          // e.g. 44 (within 1001-1300 range for Bayou Telephone)
  seed: string;             // deterministic seed string for the SVG generator
  traits: RarityTrait[];
  isScarce: boolean;
}

// ---------------------------------------------------------------------------
// Pressing (the physical + digital edition record)
// From briefs/pressings.md, pressing-detail.md, admin-collections.md
// ---------------------------------------------------------------------------

export interface Perk {
  id: string;
  label: string;            // e.g. "Dub-plate cut of the A-side"
  description: string;
  claimed?: boolean;        // true if the collector has claimed this perk
}

export interface Pressing {
  id: string;
  slug: string;             // URL segment, e.g. "bayou-telephone"
  title: string;            // e.g. "Bayou Telephone"
  artist: string;           // e.g. "The Soul Brothers Inc."
  genre: "deep-funk" | "gulf-coast-soul" | "second-line-brass" | "dub";
  format: string;           // e.g. "1971 reissue" | "original pressing"
  year: number;             // year of original release or pressing
  releaseDate: string;      // ISO date of this edition's release, e.g. "2026-03-02"
  runSize: number;          // total copies, e.g. 300
  remaining: number;        // copies not yet minted (0 = sold out)
  price: number;            // mint price in MATIC (e.g. 0.08)
  status: Status;
  chain: Chain;
  contractAddress: string;  // e.g. "0x6B17...A0c2" (display-truncated)
  tokenIdRange: { start: number; end: number }; // e.g. { start: 1001, end: 1300 }
  tokenStandard: "ERC-1155";
  metadataUri?: string;     // IPFS/Arweave CID when pinned
  raritySheet: RarityTrait[];
  perks: Perk[];
  royaltySplit: RoyaltySplit;
  floorPrice?: number;      // secondary-market floor in ETH
  lastSalePrice?: number;   // most recent secondary-market sale in ETH
  // Admin-only status fields
  metadataPinned?: boolean;
  opensearRenderCheck?: "pass" | "fail" | "pending";
  magicEdenRenderCheck?: "pass" | "fail" | "pending";
}

// ---------------------------------------------------------------------------
// Drop lifecycle (from briefs/drop.md)
// ---------------------------------------------------------------------------

export interface Drop {
  id: string;
  slug: string;
  pressingId: string;
  pressingSlug: string;
  pressingTitle: string;
  pressingArtist: string;
  price: number;            // in MATIC
  runSize: number;
  remaining: number;
  mintState: MintState;
  allowlistWindowStart?: string;  // ISO date
  allowlistWindowEnd?: string;
  publicWindowStart?: string;
  txHash?: string;          // populated once tx is submitted
  mintedTokenId?: number;   // populated on success
}

// ---------------------------------------------------------------------------
// Collector + OwnedEdition (from briefs/collector.md)
// ---------------------------------------------------------------------------

export interface OwnedEdition {
  id: string;
  tokenId: number;
  pressingId: string;
  pressingSlug: string;
  pressingTitle: string;
  pressingArtist: string;
  editionNumber: number;    // e.g. 44 (of 300)
  runSize: number;
  mintDate: string;         // ISO date
  coverVariant: CoverVariant;
  perks: Perk[];            // with claimed status per perk
  provenance: ProvenanceEntry[];
}

export interface ProvenanceEntry {
  date: string;             // ISO date
  event: "minted" | "transferred" | "verified" | "perk-claimed";
  from?: string;            // wallet address (truncated), omitted for minted
  to?: string;              // wallet address (truncated), omitted for verified
  txHash?: string;
  note?: string;
}

export interface Collector {
  walletAddress: string;    // truncated display, e.g. "0x9F2b...77Ad"
  ownedEditions: OwnedEdition[];
  totalPerksUnclaimed: number;
}

// ---------------------------------------------------------------------------
// Verification log (from briefs/verify.md, admin-verifications.md)
// ---------------------------------------------------------------------------

export interface VerificationLogEntry {
  id: string;
  tagId: string;            // e.g. "STX-BT300-044"
  tokenId?: number;         // populated if matched
  pressingId?: string;
  pressingTitle?: string;
  editionNumber?: number;
  result: VerificationResult;
  timestamp: string;        // ISO datetime
  location: string;         // rough city/region, e.g. "New Orleans, LA"
  verificationCount?: number; // how many times this tag has been verified
}

export interface FlaggedCluster {
  id: string;
  location: string;
  pressingId: string;
  pressingTitle: string;
  flaggedCount: number;
  windowDays: number;
  shareOfTaps: number;      // percentage of taps at this location that came back flagged
}

export interface Certificate {
  tagId: string;
  tokenId: number;
  pressingId: string;
  pressingTitle: string;
  pressingArtist: string;
  editionNumber: number;
  runSize: number;
  mintDate: string;
  contractAddress: string;
  royaltySplit: RoyaltySplit;
  perks: Perk[];
}

// ---------------------------------------------------------------------------
// Allowlists and airdrops (from briefs/admin-allowlists.md)
// ---------------------------------------------------------------------------

export type AllowlistTier = "past-buyer" | "shop-partner" | "presale-signup";

export interface AllowlistEntry {
  id: string;
  walletAddress: string;    // full, stored; display-truncated via OnChainFact
  label: string;            // plain human label, e.g. "Bought Bayou Telephone, Apr 2025"
  tier: AllowlistTier;
  addedAt: string;          // ISO date
}

export interface Allowlist {
  id: string;
  name: string;             // e.g. "Soul Brothers reissue buyers"
  description: string;
  memberCount: number;
  entries: AllowlistEntry[];
}

export type AirdropStatus = "draft" | "sending" | "sent" | "failed";

export interface AirdropSegment {
  allowlistId: string;
  allowlistName: string;
  tier?: AllowlistTier;     // optionally scoped to a tier within the list
  recipientCount: number;
}

export interface AirdropSchedule {
  id: string;
  title: string;            // e.g. "The dub-plate cut"
  note: string;             // one or two line composer note
  perkId: string;
  perkLabel: string;
  segment: AirdropSegment;
  status: AirdropStatus;
  sentAt?: string;          // ISO datetime when sent
  txHash?: string;          // populated on sent
}

// ---------------------------------------------------------------------------
// Royalty splits (from briefs/admin-royalties.md)
// ---------------------------------------------------------------------------

export type RecipientRole =
  | "artist"
  | "estate"
  | "arranger-estate"
  | "label"
  | "licensing-partner";

export interface Recipient {
  id: string;
  name: string;             // e.g. "The Soul Brothers Inc. (estate)"
  role: RecipientRole;
  walletAddress: string;    // full; display-truncated via OnChainFact
  splitPercent: number;     // e.g. 60 (percent of the resale royalty)
}

export interface Payout {
  id: string;
  recipientId: string;
  pressingId: string;
  pressingTitle: string;
  amountEth: number;        // e.g. 0.21
  amountUsd: number;        // USD companion at stated rate
  paidAt: string;           // ISO datetime
  txHash: string;           // monospace on-chain-fact
}

export interface RoyaltySplit {
  pressingId: string;
  totalRoyaltyPercent: number;  // e.g. 7.5
  recipients: Recipient[];
  earnedThisPeriodEth: number;
  paidToDateEth: number;
  owedNowEth: number;
  payouts: Payout[];
}
