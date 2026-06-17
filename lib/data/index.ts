// lib/data/index.ts
//
// getAdapter() picks an implementation from process.env.DATA_SOURCE.
// Default is "mock" so the app is fully usable with zero env setup.
//
// To swap to a real source: set DATA_SOURCE=api or DATA_SOURCE=db in .env.local,
// then implement the stub methods in api/api-adapter.ts or db/db-adapter.ts.

import type { DataAdapter } from "./adapter";
import { mockAdapter } from "./mock/mock-adapter";
import { apiAdapter } from "./api/api-adapter";
import { dbAdapter } from "./db/db-adapter";

export function getAdapter(): DataAdapter {
  switch (process.env.DATA_SOURCE) {
    case "api":
      return apiAdapter;
    case "db":
      return dbAdapter;
    case "mock":
    default:
      return mockAdapter;
  }
}

export type { DataAdapter } from "./adapter";
export { NotImplemented } from "./adapter";
export * from "./types";
