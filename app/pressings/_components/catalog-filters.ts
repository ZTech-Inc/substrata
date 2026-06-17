// app/pressings/_components/catalog-filters.ts
//
// Pure filter/sort logic for the pressings catalog.
// No React, no browser APIs; importable from both server and client.

import type { Pressing } from "@/lib/data/types";

// ---------------------------------------------------------------------------
// Filter axes (OR within axis, AND across axes) per briefs/pressings.md §7
// ---------------------------------------------------------------------------

export type GenreFilter = "deep-funk" | "gulf-coast-soul" | "second-line-brass" | "dub";
export type StatusFilter = "upcoming" | "minting" | "claimable" | "sold-out" | "secondary";
export type RunSizeFilter = "under-300" | "300-to-500";
export type ChainFilter = "polygon";
export type SortKey = "newest" | "floor-price" | "fewest-remaining";

export interface CatalogFilters {
  genres: GenreFilter[];
  statuses: StatusFilter[];
  runSizes: RunSizeFilter[];
  chains: ChainFilter[];
  sort: SortKey;
}

export const DEFAULT_FILTERS: CatalogFilters = {
  genres: [],
  statuses: [],
  runSizes: [],
  chains: [],
  sort: "newest",
};

// ---------------------------------------------------------------------------
// URL param helpers: read/write CatalogFilters to URLSearchParams
// ---------------------------------------------------------------------------

function splitParam(params: URLSearchParams, key: string): string[] {
  const val = params.get(key);
  return val ? val.split(",").filter(Boolean) : [];
}

export function filtersFromSearchParams(params: URLSearchParams): CatalogFilters {
  const sort = (params.get("sort") ?? "newest") as SortKey;
  return {
    genres: splitParam(params, "genre") as GenreFilter[],
    statuses: splitParam(params, "status") as StatusFilter[],
    runSizes: splitParam(params, "run") as RunSizeFilter[],
    chains: splitParam(params, "chain") as ChainFilter[],
    sort: ["newest", "floor-price", "fewest-remaining"].includes(sort) ? sort : "newest",
  };
}

export function filtersToSearchParams(filters: CatalogFilters): URLSearchParams {
  const p = new URLSearchParams();
  if (filters.genres.length) p.set("genre", filters.genres.join(","));
  if (filters.statuses.length) p.set("status", filters.statuses.join(","));
  if (filters.runSizes.length) p.set("run", filters.runSizes.join(","));
  if (filters.chains.length) p.set("chain", filters.chains.join(","));
  if (filters.sort !== "newest") p.set("sort", filters.sort);
  return p;
}

export function hasActiveFilters(filters: CatalogFilters): boolean {
  return (
    filters.genres.length > 0 ||
    filters.statuses.length > 0 ||
    filters.runSizes.length > 0 ||
    filters.chains.length > 0 ||
    filters.sort !== "newest"
  );
}

export function activeFilterCount(filters: CatalogFilters): number {
  return (
    filters.genres.length +
    filters.statuses.length +
    filters.runSizes.length +
    filters.chains.length +
    (filters.sort !== "newest" ? 1 : 0)
  );
}

// ---------------------------------------------------------------------------
// Run-size bucket
// ---------------------------------------------------------------------------

function matchesRunSize(pressing: Pressing, bucket: RunSizeFilter): boolean {
  if (bucket === "under-300") return pressing.runSize < 300;
  if (bucket === "300-to-500") return pressing.runSize >= 300 && pressing.runSize <= 500;
  return false;
}

// ---------------------------------------------------------------------------
// Filter + sort
// ---------------------------------------------------------------------------

export function applyFilters(pressings: Pressing[], filters: CatalogFilters): Pressing[] {
  let result = pressings;

  // Genre: OR within axis
  if (filters.genres.length) {
    result = result.filter((p) => filters.genres.includes(p.genre as GenreFilter));
  }

  // Status: OR within axis
  if (filters.statuses.length) {
    result = result.filter((p) => filters.statuses.includes(p.status as StatusFilter));
  }

  // Run size: OR within axis
  if (filters.runSizes.length) {
    result = result.filter((p) =>
      filters.runSizes.some((bucket) => matchesRunSize(p, bucket))
    );
  }

  // Chain: OR within axis
  if (filters.chains.length) {
    result = result.filter((p) => filters.chains.includes(p.chain as ChainFilter));
  }

  // Sort
  switch (filters.sort) {
    case "newest":
      result = [...result].sort(
        (a, b) => new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime()
      );
      break;
    case "floor-price":
      // Pressings without a floor (upcoming, minting) go to the back.
      result = [...result].sort((a, b) => {
        const aFloor = a.floorPrice ?? a.price;
        const bFloor = b.floorPrice ?? b.price;
        return bFloor - aFloor;
      });
      break;
    case "fewest-remaining":
      // Sold-out / secondary pressings have 0; put them last.
      result = [...result].sort((a, b) => {
        // Active pressings (> 0) sorted ascending; sold-out (0) last.
        const aR = a.remaining > 0 ? a.remaining : Infinity;
        const bR = b.remaining > 0 ? b.remaining : Infinity;
        return aR - bR;
      });
      break;
  }

  return result;
}
