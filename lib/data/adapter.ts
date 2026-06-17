// lib/data/adapter.ts
//
// The DataAdapter interface: the contract every data source implements.
// Server components call getAdapter().someMethod() directly.
// Client components receive data as props from a server component.
// Forms submit through server actions that call the adapter.
// Nothing accesses data outside this adapter.

import type {
  Pressing,
  Drop,
  OwnedEdition,
  Collector,
  VerificationLogEntry,
  FlaggedCluster,
  Certificate,
  Allowlist,
  AirdropSchedule,
  RoyaltySplit,
} from "./types";

export interface DataAdapter {
  // Pressings (catalog)
  listPressings(): Promise<Pressing[]>;
  getPressing(slug: string): Promise<Pressing | null>;

  // Drop (mint + claim dApp)
  getDrop(slug: string): Promise<Drop | null>;

  // Verification
  verifyTag(tagId: string): Promise<Certificate | null>;
  listVerifications(filters?: {
    result?: string;
    pressingId?: string;
    location?: string;
    days?: number;
  }): Promise<VerificationLogEntry[]>;
  listFlaggedClusters(): Promise<FlaggedCluster[]>;

  // Collector
  getCollector(walletAddress: string): Promise<Collector | null>;
  listOwned(walletAddress: string): Promise<OwnedEdition[]>;
  claimPerk(editionId: string, perkId: string): Promise<{ ok: true }>;
  transferEdition(editionId: string, toAddress: string): Promise<{ ok: true; txHash: string }>;

  // Allowlists + airdrops
  listAllowlists(): Promise<Allowlist[]>;
  getAllowlist(id: string): Promise<Allowlist | null>;
  listAirdrops(): Promise<AirdropSchedule[]>;
  sendAirdrop(airdropId: string): Promise<{ ok: true; txHash: string }>;

  // Royalties
  listRoyalties(): Promise<RoyaltySplit[]>;
  getRoyaltySplit(pressingId: string): Promise<RoyaltySplit | null>;
  recordPayout(
    pressingId: string,
    recipientId: string,
    amountEth: number
  ): Promise<{ ok: true; txHash: string }>;
}

export class NotImplemented extends Error {
  constructor(method: string) {
    super(
      `${method} is not implemented for this data source yet. ` +
      `See lib/data/adapter.ts and the project CLAUDE.md for how to wire a real source.`
    );
    this.name = "NotImplemented";
  }
}
