// lib/data/db/db-adapter.ts
//
// To use a database: wire a db client (Prisma, Drizzle, postgres, etc.) here,
// then set DATA_SOURCE=db in .env.local.
//
// Example wiring patterns:
//   import { db } from "@/lib/db-client";
//   listPressings: () => db.pressing.findMany({ orderBy: { releaseDate: "desc" } })
//   getPressing:   (slug) => db.pressing.findUnique({ where: { slug } })
//   verifyTag:     (tagId) => db.nfcTag.findUnique({ where: { tagId }, include: { pressing: true, perks: true } })
//
// Every method throws NotImplemented until it is wired.

import type { DataAdapter } from "../adapter";
import { NotImplemented } from "../adapter";

export const dbAdapter: DataAdapter = {
  listPressings:       () => { throw new NotImplemented("db.listPressings"); },
  getPressing:         () => { throw new NotImplemented("db.getPressing"); },
  getDrop:             () => { throw new NotImplemented("db.getDrop"); },
  verifyTag:           () => { throw new NotImplemented("db.verifyTag"); },
  listVerifications:   () => { throw new NotImplemented("db.listVerifications"); },
  listFlaggedClusters: () => { throw new NotImplemented("db.listFlaggedClusters"); },
  getCollector:        () => { throw new NotImplemented("db.getCollector"); },
  listOwned:           () => { throw new NotImplemented("db.listOwned"); },
  claimPerk:           () => { throw new NotImplemented("db.claimPerk"); },
  transferEdition:     () => { throw new NotImplemented("db.transferEdition"); },
  listAllowlists:      () => { throw new NotImplemented("db.listAllowlists"); },
  getAllowlist:         () => { throw new NotImplemented("db.getAllowlist"); },
  listAirdrops:        () => { throw new NotImplemented("db.listAirdrops"); },
  sendAirdrop:         () => { throw new NotImplemented("db.sendAirdrop"); },
  listRoyalties:       () => { throw new NotImplemented("db.listRoyalties"); },
  getRoyaltySplit:     () => { throw new NotImplemented("db.getRoyaltySplit"); },
  recordPayout:        () => { throw new NotImplemented("db.recordPayout"); },
};
