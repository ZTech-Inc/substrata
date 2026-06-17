// lib/data/api/api-adapter.ts
//
// To use a real REST API: implement these methods against ${process.env.API_BASE_URL},
// then set DATA_SOURCE=api in .env.local.
//
// Example wiring patterns:
//   listPressings: () => fetch(`${base}/pressings`).then(r => r.json())
//   getPressing:   (slug) => fetch(`${base}/pressings/${slug}`).then(r => r.json())
//   verifyTag:     (tagId) => fetch(`${base}/verify/${tagId}`).then(r => r.json())
//
// Every method throws NotImplemented until it is wired.

import type { DataAdapter } from "../adapter";
import { NotImplemented } from "../adapter";

const base = process.env.API_BASE_URL ?? "";
void base; // referenced in comments above; suppresses unused-var lint

export const apiAdapter: DataAdapter = {
  listPressings:       () => { throw new NotImplemented("api.listPressings"); },
  getPressing:         () => { throw new NotImplemented("api.getPressing"); },
  getDrop:             () => { throw new NotImplemented("api.getDrop"); },
  verifyTag:           () => { throw new NotImplemented("api.verifyTag"); },
  listVerifications:   () => { throw new NotImplemented("api.listVerifications"); },
  listFlaggedClusters: () => { throw new NotImplemented("api.listFlaggedClusters"); },
  getCollector:        () => { throw new NotImplemented("api.getCollector"); },
  listOwned:           () => { throw new NotImplemented("api.listOwned"); },
  claimPerk:           () => { throw new NotImplemented("api.claimPerk"); },
  transferEdition:     () => { throw new NotImplemented("api.transferEdition"); },
  listAllowlists:      () => { throw new NotImplemented("api.listAllowlists"); },
  getAllowlist:         () => { throw new NotImplemented("api.getAllowlist"); },
  listAirdrops:        () => { throw new NotImplemented("api.listAirdrops"); },
  sendAirdrop:         () => { throw new NotImplemented("api.sendAirdrop"); },
  listRoyalties:       () => { throw new NotImplemented("api.listRoyalties"); },
  getRoyaltySplit:     () => { throw new NotImplemented("api.getRoyaltySplit"); },
  recordPayout:        () => { throw new NotImplemented("api.recordPayout"); },
};
