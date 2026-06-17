// lib/data/mock/mock-adapter.ts
//
// Serves seed data from data.ts (which aggregates seed/*).
// Default data source: set DATA_SOURCE=mock (or omit) in .env.local.
// Every DataAdapter method is implemented here. Craft runners are pure
// READ-ONLY consumers: they call getAdapter().someMethod() and never write
// to the seed files.

import type { DataAdapter } from "../adapter";
import type { Certificate, Collector } from "../types";
import {
  pressings,
  drops,
  verificationLog,
  flaggedClusters,
  certificates,
  collectors,
  allowlists,
  airdrops,
  royaltySplits,
} from "./data";

const ARTIFICIAL_LATENCY_MS = 0; // bump to ~150 to exercise loading states in dev

async function settle<T>(value: T): Promise<T> {
  if (ARTIFICIAL_LATENCY_MS > 0) {
    await new Promise((r) => setTimeout(r, ARTIFICIAL_LATENCY_MS));
  }
  return value;
}

export const mockAdapter: DataAdapter = {
  // Pressings
  listPressings: () => settle(pressings),
  getPressing: (slug) => settle(pressings.find((p) => p.slug === slug) ?? null),

  // Drop
  getDrop: (slug) => settle(drops.find((d) => d.slug === slug) ?? null),

  // Verification
  verifyTag: (tagId): Promise<Certificate | null> =>
    settle(certificates.find((c) => c.tagId === tagId) ?? null),

  listVerifications: (filters) => {
    let results = [...verificationLog];
    if (filters?.result)     results = results.filter((v) => v.result === filters.result);
    if (filters?.pressingId) results = results.filter((v) => v.pressingId === filters.pressingId);
    if (filters?.location)   results = results.filter((v) => v.location.includes(filters.location!));
    if (filters?.days) {
      const cutoff = new Date(Date.now() - filters.days * 86400000).toISOString();
      results = results.filter((v) => v.timestamp >= cutoff);
    }
    return settle(results);
  },

  listFlaggedClusters: () => settle(flaggedClusters),

  // Collector
  getCollector: (walletAddress): Promise<Collector | null> =>
    settle(collectors.find((c) => c.walletAddress === walletAddress) ?? null),

  listOwned: (walletAddress) => {
    const collector = collectors.find((c) => c.walletAddress === walletAddress);
    return settle(collector?.ownedEditions ?? []);
  },

  claimPerk: async (_editionId, _perkId) => settle({ ok: true as const }),

  transferEdition: async (_editionId, _toAddress) =>
    settle({ ok: true as const, txHash: `0x${Math.random().toString(16).slice(2, 10)}...ffff` }),

  // Allowlists + airdrops
  listAllowlists: () => settle(allowlists),
  getAllowlist: (id) => settle(allowlists.find((a) => a.id === id) ?? null),
  listAirdrops: () => settle(airdrops),
  sendAirdrop: async (_airdropId) =>
    settle({ ok: true as const, txHash: `0x${Math.random().toString(16).slice(2, 10)}...aaaa` }),

  // Royalties
  listRoyalties: () => settle(royaltySplits),
  getRoyaltySplit: (pressingId) =>
    settle(royaltySplits.find((r) => r.pressingId === pressingId) ?? null),
  recordPayout: async (_pressingId, _recipientId, _amountEth) =>
    settle({ ok: true as const, txHash: `0x${Math.random().toString(16).slice(2, 10)}...beef` }),
};
