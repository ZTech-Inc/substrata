// app/admin/collections/collection-view.ts
//
// Pure view-model transforms for the collection builder. Everything here is a
// READ-ONLY derivation from the adapter's Pressing records (briefs/admin-collections.md);
// nothing mutates seed data. The client surface (CollectionsClient) holds the
// editable working copy of a rarity sheet in component state, seeded from these.
//
// The single platform status semantic (teal pass / coral fail / marigold-dim
// running) maps here so a pass anywhere always reads teal (DESIGN.md "Teal-Means-
// Genuine Rule"; client-decisions item 9c). Counts / percentages / run sizes are
// the label's numbers (Spectral tabular figures), never mono.

import type { Pressing, RarityTrait } from "@/lib/data/types";
import type { StatusPillStatus } from "@/components/admin/StatusPill";
import { formatDate as formatDateUtc } from "@/lib/format";

/* -------------------------------------------------------------------------- */
/* Publish status (the list "Status" column + the builder readiness read)     */
/* -------------------------------------------------------------------------- */

/**
 * A collection is "published" when its edition is live to mint/claim (minting,
 * claimable, sold-out, or secondary all mean the edition shipped). "upcoming"
 * and "draft" are not yet published: they are the in-progress editions Naomi is
 * still preparing.
 */
export function isPublished(p: Pressing): boolean {
  return (
    p.status === "minting" ||
    p.status === "claimable" ||
    p.status === "sold-out" ||
    p.status === "secondary"
  );
}

export function publishPillStatus(p: Pressing): StatusPillStatus {
  return isPublished(p) ? "published" : "draft";
}

export function publishPillLabel(p: Pressing): string {
  return isPublished(p) ? "Published" : "Draft";
}

/* -------------------------------------------------------------------------- */
/* Metadata-pin + marketplace render-check -> StatusPill semantics            */
/* -------------------------------------------------------------------------- */

type CheckState = "pass" | "fail" | "pending" | undefined;

export interface PillSpec {
  status: StatusPillStatus;
  label: string;
}

export function metadataPill(p: Pressing): PillSpec {
  if (p.metadataPinned) return { status: "pinned", label: "Pinned" };
  // Not yet pinned: an in-progress edition reads as building (marigold-dim).
  return { status: "building", label: "Building" };
}

/** A longer, plain-language line for the builder's metadata panel. */
export function metadataLine(p: Pressing): string {
  return p.metadataPinned
    ? "Pinned to IPFS"
    : "Pinning the art and the JSON to IPFS";
}

function renderPill(state: CheckState): PillSpec {
  switch (state) {
    case "pass":
      return { status: "renders", label: "Renders" };
    case "fail":
      return { status: "failed", label: "Did not render" };
    case "pending":
    default:
      return { status: "checking", label: "Checking" };
  }
}

export function openSeaPill(p: Pressing): PillSpec {
  return renderPill(p.opensearRenderCheck);
}

export function magicEdenPill(p: Pressing): PillSpec {
  return renderPill(p.magicEdenRenderCheck);
}

/* -------------------------------------------------------------------------- */
/* Readiness: what is left before this edition can publish                    */
/* -------------------------------------------------------------------------- */

export interface ReadinessItem {
  id: "rarity" | "metadata" | "opensea" | "magiceden";
  label: string;
  done: boolean;
  /** A plain line shown when the item is not done. */
  todo: string;
}

/**
 * The builder readiness checklist. `raritySums` is passed in from the live,
 * possibly-edited working copy so the read updates as Naomi edits counts.
 */
export function readinessItems(p: Pressing, raritySums: boolean): ReadinessItem[] {
  return [
    {
      id: "rarity",
      label: "Rarity sheet sums to the run",
      done: raritySums,
      todo: "The trait counts do not add up to the run yet",
    },
    {
      id: "metadata",
      label: "Metadata pinned",
      done: Boolean(p.metadataPinned),
      todo: "The art and JSON are not pinned to IPFS yet",
    },
    {
      id: "opensea",
      label: "Renders on OpenSea",
      done: p.opensearRenderCheck === "pass",
      todo: "OpenSea has not confirmed the sample mint yet",
    },
    {
      id: "magiceden",
      label: "Renders on Magic Eden",
      done: p.magicEdenRenderCheck === "pass",
      todo: "Magic Eden has not confirmed the sample mint yet",
    },
  ];
}

export function isReadyToPublish(items: ReadinessItem[]): boolean {
  return items.every((i) => i.done);
}

/** The count of items still left (for the "2 things left" header read). */
export function thingsLeft(items: ReadinessItem[]): number {
  return items.filter((i) => !i.done).length;
}

/* -------------------------------------------------------------------------- */
/* Rarity sheet: group the flat trait list by category, with live sums        */
/* -------------------------------------------------------------------------- */

export interface RarityRow extends RarityTrait {
  /** Stable key for React + the editable working copy. */
  rowId: string;
}

export interface RarityCategory {
  category: string;
  rows: RarityRow[];
  total: number;
  /** Whether this category's counts sum to the run size. */
  sums: boolean;
}

/** Build stable row ids so the editable working copy can address each cell. */
export function toRarityRows(sheet: RarityTrait[]): RarityRow[] {
  return sheet.map((t, i) => ({
    ...t,
    rowId: `${slugify(t.traitCategory)}-${slugify(t.traitValue)}-${i}`,
  }));
}

/** Group the working rows by category and compute each category's running total. */
export function groupRarity(rows: RarityRow[], runSize: number): RarityCategory[] {
  const order: string[] = [];
  const byCat = new Map<string, RarityRow[]>();
  for (const row of rows) {
    if (!byCat.has(row.traitCategory)) {
      byCat.set(row.traitCategory, []);
      order.push(row.traitCategory);
    }
    byCat.get(row.traitCategory)!.push(row);
  }
  return order.map((category) => {
    const catRows = byCat.get(category)!;
    const total = catRows.reduce((sum, r) => sum + (Number.isFinite(r.count) ? r.count : 0), 0);
    return { category, rows: catRows, total, sums: total === runSize };
  });
}

/** Recompute a row's percentage of the run from its count. */
export function pctOfRun(count: number, runSize: number): number {
  if (runSize <= 0) return 0;
  return (count / runSize) * 100;
}

/** Format a percentage for display: one decimal, Spectral tabular figures (not mono). */
export function formatPct(pct: number): string {
  return `${pct.toFixed(1)}%`;
}

/** Whether every category sums to the run (the overall affirmation). */
export function allCategoriesSum(cats: RarityCategory[]): boolean {
  return cats.length > 0 && cats.every((c) => c.sums);
}

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/* -------------------------------------------------------------------------- */
/* List row view-model                                                        */
/* -------------------------------------------------------------------------- */

export interface CollectionRow {
  id: string;
  slug: string;
  title: string;
  artist: string;
  /** Seed for the representative cover thumbnail (stable per edition). */
  coverSeed: string;
  runSize: number;
  minted: number;
  remaining: number;
  releaseDate: string;
  published: boolean;
  // pill specs (kept plain + serializable for the client boundary)
  metadata: PillSpec;
  openSea: PillSpec;
  magicEden: PillSpec;
  publishPill: PillSpec;
  /** The full record travels with the row so the builder has the on-chain facts. */
  pressing: Pressing;
}

export function toCollectionRow(p: Pressing): CollectionRow {
  const minted = Math.max(0, p.runSize - p.remaining);
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    artist: p.artist,
    // A representative variant: the run's first token id makes a stable seed.
    coverSeed: `${p.slug}-${p.tokenIdRange.start}`,
    runSize: p.runSize,
    minted,
    remaining: p.remaining,
    releaseDate: p.releaseDate,
    published: isPublished(p),
    metadata: metadataPill(p),
    openSea: openSeaPill(p),
    magicEden: magicEdenPill(p),
    publishPill: { status: publishPillStatus(p), label: publishPillLabel(p) },
    pressing: p,
  };
}

/* -------------------------------------------------------------------------- */
/* Small shared formatters (the label's numbers, Spectral tabular)            */
/* -------------------------------------------------------------------------- */

export function formatDate(iso: string): string {
  // "March 2, 2026" in en-US; the label's date, not mono. UTC-pinned via the
  // shared helper so a date-only seed string renders the same day on server and
  // client (no hydration mismatch).
  return formatDateUtc(iso);
}

/** A plain MATIC price string with an approximate USD echo, Spectral figures. */
export function formatMaticPrice(matic: number): { matic: string; usd: string } {
  // A plausible MATIC->USD rate for the echo (mock; the chain price is the source).
  const usd = matic * 0.62;
  return {
    matic: `${matic} MATIC`,
    usd: `about $${usd < 1 ? usd.toFixed(2) : usd.toFixed(0)}`,
  };
}
