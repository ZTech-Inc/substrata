"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, RotateCw, CircleAlert, Disc3 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { StatusPill } from "@/components/admin/StatusPill";
import { PaperCard } from "@/components/admin/PaperCard";
import { CoverTile } from "@/components/collection/CoverTile";

import {
  type CollectionRow,
  type PillSpec,
  toRarityRows,
  groupRarity,
  allCategoriesSum,
} from "./collection-view";
import { CollectionBuilder } from "./CollectionBuilder";

/*
  CollectionsClient: the interactive shell for /admin/collections.

  Two states of one route (briefs/admin-collections.md §4): the LIST (a DataTable
  of every edition) and the BUILDER (a selected edition's rarity sheet + metadata/
  load-check + mint config + publish). Selection lives in a ?c=<slug> search param
  so opening a collection is an in-place reveal, not a full navigation, and the
  breadcrumb / back path work via the router.

  It also owns the surface-level states: load error (the adapter failed), empty
  (no collections at all), and the populated list. The builder owns the deeper
  form lifecycle (rarity edit idle/dirty/saving/saved/error, the async load-check,
  and the publish confirm modal).
*/

interface CollectionsClientProps {
  rows: CollectionRow[];
  loadError: boolean;
}

export function CollectionsClient({ rows, loadError }: CollectionsClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedSlug = searchParams.get("c");

  const selected = React.useMemo(
    () => rows.find((r) => r.slug === selectedSlug) ?? null,
    [rows, selectedSlug]
  );

  const openCollection = React.useCallback(
    (slug: string) => {
      const next = new URLSearchParams(searchParams.toString());
      next.set("c", slug);
      router.replace(`/admin/collections?${next.toString()}`, { scroll: false });
    },
    [router, searchParams]
  );

  const backToList = React.useCallback(() => {
    const next = new URLSearchParams(searchParams.toString());
    next.delete("c");
    const qs = next.toString();
    router.replace(qs ? `/admin/collections?${qs}` : "/admin/collections", {
      scroll: false,
    });
  }, [router, searchParams]);

  // A selected slug that does not resolve (stale link): fall back to the list.
  if (selectedSlug && !selected && !loadError) {
    return (
      <CollectionsList
        rows={rows}
        loadError={false}
        notFoundSlug={selectedSlug}
        onOpen={openCollection}
        onClearSelection={backToList}
      />
    );
  }

  if (selected) {
    // Key by collection id so opening a different collection remounts the
    // builder with fresh working state (no reset effects needed).
    return <CollectionBuilder key={selected.id} row={selected} onBack={backToList} />;
  }

  return (
    <CollectionsList
      rows={rows}
      loadError={loadError}
      onOpen={openCollection}
      onClearSelection={backToList}
    />
  );
}

/* ========================================================================== */
/* The list (index) state                                                     */
/* ========================================================================== */

type StatusFilter = "all" | "published" | "draft" | "minting";

function CollectionsList({
  rows,
  loadError,
  notFoundSlug,
  onOpen,
}: {
  rows: CollectionRow[];
  loadError: boolean;
  notFoundSlug?: string;
  onOpen: (slug: string) => void;
  onClearSelection: () => void;
}) {
  const [filter, setFilter] = React.useState<StatusFilter>("all");

  const publishedCount = rows.filter((r) => r.published).length;
  const draftCount = rows.length - publishedCount;

  const filtered = React.useMemo(() => {
    switch (filter) {
      case "published":
        return rows.filter((r) => r.published);
      case "draft":
        return rows.filter((r) => !r.published);
      case "minting":
        return rows.filter((r) => r.pressing.status === "minting");
      case "all":
      default:
        return rows;
    }
  }, [rows, filter]);

  const columns = React.useMemo<DataTableColumn<CollectionRow>[]>(
    () => [
      {
        key: "pressing",
        header: "Pressing",
        priority: true,
        hideLabelOnCard: true,
        sortable: true,
        sortValue: (row) => row.title,
        cell: (row) => (
          <span className="flex items-center gap-[var(--space-sm)]">
            <span className="inline-flex size-[40px] flex-none overflow-hidden rounded-[var(--r-xs)] ring-1 ring-[var(--border-hairline)]">
              <CoverTile
                seed={row.coverSeed}
                variant={undefined}
                size={40}
                theme="paper"
                decorative
                idSuffix={`list-${row.slug}`}
              />
            </span>
            <span className="flex min-w-0 flex-col">
              <span className="truncate font-semibold text-[var(--text-hi)]">{row.title}</span>
              <span className="truncate text-[0.9rem] text-[var(--text-mid)]">{row.artist}</span>
            </span>
          </span>
        ),
      },
      {
        key: "run",
        header: "Run",
        numeric: true,
        sortable: true,
        sortValue: (row) => row.runSize,
        cell: (row) => row.runSize,
      },
      {
        key: "minted",
        header: "Minted / Remaining",
        numeric: true,
        sortable: true,
        sortValue: (row) => row.minted,
        cell: (row) => (
          <span>
            {row.minted} <span className="text-[var(--text-low)]">/</span> {row.remaining}
          </span>
        ),
      },
      {
        key: "metadata",
        header: "Metadata",
        sortable: true,
        sortValue: (row) => row.metadata.label,
        cell: (row) => (
          <StatusPill status={row.metadata.status} label={row.metadata.label} size="sm" />
        ),
      },
      {
        key: "marketplaces",
        header: "Marketplaces",
        cell: (row) => (
          <span className="flex flex-col gap-[5px]">
            <MarketRow name="OpenSea" pill={row.openSea} />
            <MarketRow name="Magic Eden" pill={row.magicEden} />
          </span>
        ),
      },
      {
        key: "status",
        header: "Status",
        sortable: true,
        sortValue: (row) => (row.published ? 1 : 0),
        cell: (row) => (
          <StatusPill
            status={row.publishPill.status}
            label={row.publishPill.label}
            size="sm"
          />
        ),
      },
    ],
    []
  );

  const headerNumber = `${publishedCount} of ${rows.length}`;
  const headerQualifier =
    draftCount === 0
      ? "Every edition is published and rendering on both marketplaces."
      : `${draftCount} ${draftCount === 1 ? "edition is" : "editions are"} still in draft. Open one to finish its rarity sheet and run the marketplace check.`;

  return (
    <div className="flex flex-col gap-[var(--space-lg)]">
      <AdminPageHeader
        eyebrow="Collections"
        title="Editions"
        bigNumber={
          loadError ? (
            "Not loaded"
          ) : (
            <span>
              {headerNumber}{" "}
              <span className="text-[0.5em] text-[var(--text-mid)]">editions published</span>
            </span>
          )
        }
        qualifier={loadError ? "We could not load your collections just now." : headerQualifier}
        tone={draftCount > 0 && !loadError ? "default" : "calm"}
        action={
          <Button variant="ink" type="button">
            <Plus className="size-4" aria-hidden="true" />
            New collection
          </Button>
        }
      />

      {loadError ? (
        <CollectionsLoadError />
      ) : (
        <PaperCard inset="none" className="overflow-hidden">
          {/* Filter chips: a small poster-block of status filters above the table. */}
          <div className="flex flex-wrap items-center gap-[var(--space-xs)] border-b border-[var(--border-hairline)] px-[var(--space-md)] py-[var(--space-sm)]">
            <FilterChip active={filter === "all"} onClick={() => setFilter("all")}>
              All {rows.length}
            </FilterChip>
            <FilterChip
              active={filter === "published"}
              onClick={() => setFilter("published")}
            >
              Published {publishedCount}
            </FilterChip>
            <FilterChip active={filter === "draft"} onClick={() => setFilter("draft")}>
              Draft {draftCount}
            </FilterChip>
            <FilterChip
              active={filter === "minting"}
              onClick={() => setFilter("minting")}
            >
              Minting now
            </FilterChip>
          </div>

          {notFoundSlug ? (
            <p className="border-b border-[var(--border-hairline)] px-[var(--space-md)] py-[var(--space-sm)] text-[0.9rem] text-[var(--text-mid)]">
              That collection is not here anymore. Showing all editions.
            </p>
          ) : null}

          <div className="p-[var(--space-md)]">
            <DataTable<CollectionRow>
              rows={filtered}
              columns={columns}
              getRowKey={(row) => row.id}
              caption="Every pressing's digital edition, its run, and its marketplace status"
              scopePaper={false}
              defaultSort={{ key: "status", direction: "asc" }}
              onRowClick={(row) => onOpen(row.slug)}
              emptyState={
                filter === "all" ? <ListEmpty /> : <FilterEmpty onReset={() => setFilter("all")} />
              }
            />
          </div>
        </PaperCard>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Marketplace row: a small market label + the status pill (word = status)    */
/* -------------------------------------------------------------------------- */

function MarketRow({ name, pill }: { name: string; pill: PillSpec }) {
  return (
    <span className="flex items-center gap-[8px]">
      <span className="w-[72px] flex-none font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]">
        {name}
      </span>
      <StatusPill status={pill.status} label={pill.label} size="sm" />
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Filter chip (the poster small-print status filter)                         */
/* -------------------------------------------------------------------------- */

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={[
        "chip-press inline-flex items-center rounded-[var(--r-xs)] border px-[10px] py-[5px]",
        "font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)]",
        active
          ? "border-[var(--ink-marigold)] bg-[var(--ink-marigold)] text-[var(--ground)]"
          : "border-[var(--border-hairline)] bg-transparent text-[var(--text-mid)]",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* List empty + filter empty + load error                                     */
/* -------------------------------------------------------------------------- */

function ListEmpty() {
  return (
    <div className="flex flex-col items-center gap-[var(--space-md)] px-[var(--space-md)] py-[var(--space-xl)] text-center">
      <span className="flex size-[52px] items-center justify-center rounded-[var(--r-md)] border border-[var(--border-hairline)] text-[var(--text-low)]">
        <Disc3 className="size-6" aria-hidden="true" />
      </span>
      <div className="flex max-w-[46ch] flex-col gap-[var(--space-xs)]">
        <h2 className="font-[family-name:var(--font-body)] text-[length:var(--fs-title)] font-semibold text-[var(--text-hi)]">
          No collections yet
        </h2>
        <p className="font-[family-name:var(--font-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
          A collection is a pressing&apos;s digital edition: its run, its rarity sheet, its
          metadata. Start one and it shows up here.
        </p>
      </div>
      <Button variant="ink" type="button">
        <Plus className="size-4" aria-hidden="true" />
        New collection
      </Button>
    </div>
  );
}

function FilterEmpty({ onReset }: { onReset: () => void }) {
  return (
    <div className="flex flex-col items-center gap-[var(--space-sm)] px-[var(--space-md)] py-[var(--space-xl)] text-center">
      <p className="max-w-[44ch] font-[family-name:var(--font-body)] text-[var(--text-mid)]">
        No editions match that filter. Try a broader view.
      </p>
      <Button variant="ghost" size="sm" onClick={onReset}>
        Show all editions
      </Button>
    </div>
  );
}

function CollectionsLoadError() {
  return (
    <PaperCard tone="alert" className="flex flex-col items-start gap-[var(--space-sm)]">
      <span className="inline-flex items-center gap-[8px] font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--ink-coral)]">
        <CircleAlert className="size-4" aria-hidden="true" />
        Could not load
      </span>
      <p className="max-w-[52ch] font-[family-name:var(--font-body)] leading-[var(--lh-body)] text-[var(--text-hi)]">
        We could not load your collections just now. Nothing was changed. Try again.
      </p>
      <Button
        variant="ghost"
        size="sm"
               onClick={() => window.location.reload()}
      >
        <RotateCw className="size-4" aria-hidden="true" />
        Try again
      </Button>
    </PaperCard>
  );
}

/* -------------------------------------------------------------------------- */
/* Loading skeleton (exported for the route's loading.tsx-style first paint)  */
/* -------------------------------------------------------------------------- */

export function CollectionsListSkeleton() {
  return (
    <div className="flex flex-col gap-[var(--space-lg)]">
      <div className="flex flex-col gap-[var(--space-md)] pb-[var(--space-lg)]">
        <span className="block h-[12px] w-[120px] rounded-[var(--r-xs)] bg-[color-mix(in_oklch,var(--border-paper)_50%,transparent)]" />
        <span className="block h-[44px] w-[220px] rounded-[var(--r-xs)] bg-[color-mix(in_oklch,var(--border-paper)_42%,transparent)]" />
        <span className="block h-[14px] w-[320px] rounded-[var(--r-xs)] bg-[color-mix(in_oklch,var(--border-paper)_38%,transparent)]" />
      </div>
      <PaperCard inset="none">
        <div className="p-[var(--space-md)]">
          <DataTable<never>
            rows={[]}
            columns={[
              { key: "a", header: "Pressing", cell: () => null },
              { key: "b", header: "Run", numeric: true, cell: () => null },
              { key: "c", header: "Minted", numeric: true, cell: () => null },
              { key: "d", header: "Metadata", cell: () => null },
              { key: "e", header: "Marketplaces", cell: () => null },
              { key: "f", header: "Status", cell: () => null },
            ]}
            getRowKey={(_, i) => String(i)}
            loading
            skeletonRows={7}
            scopePaper={false}
          />
        </div>
      </PaperCard>
    </div>
  );
}

// Used by collection-view consumers that want the un-edited grouped sheet.
export { toRarityRows, groupRarity, allCategoriesSum };
