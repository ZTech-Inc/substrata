// lib/data/mock/data.ts
//
// Aggregates all seed resources from seed/* and re-exports them for
// mock-adapter.ts. Each resource lives in its own file for maintainability;
// this module is the single import point.
//
// Phase 4 content: full 11-pressing catalog, 56-entry verification log with
// 9-tap Houston cluster, 9 collectors' owned editions, 4 allowlists, 3 sent
// airdrops, royalty splits for all pressings. Phase 9 polishes wording.

export {
  pressings,
  drops,
  verificationLog,
  flaggedClusters,
  certificates,
  collectors,
  allowlists,
  airdrops,
  royaltySplits,
} from "./seed";
