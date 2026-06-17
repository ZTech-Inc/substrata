"use client";

// app/pressings/_components/FilterSheet.tsx
//
// FilterSheet: the CENTERED MODAL / bottom-sheet for narrow viewports.
// Holds all filter chips + the sort control. Opens via the "Filter and sort"
// button in the sticky filter bar at narrow width.
//
// Uses the Dialog primitive (components/ui/dialog.tsx) which provides:
//   - Backdrop warm scrim, focus trap, Escape, click-outside
//   - Mobile bottom-sheet (sm:centered, <sm:bottom-sheet)
// Per briefs/pressings.md §7 and DESIGN.md: this is the centered modal,
// never an anchored popover that clips under the header.
//
// Motion markup: no FLIP (the sheet itself is a modal; chips inside use .chip-press).

import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type {
  CatalogFilters,
  GenreFilter,
  StatusFilter,
  RunSizeFilter,
  SortKey,
} from "./catalog-filters";

// ---------------------------------------------------------------------------
// Filter axis definitions (labels for chips + accessible names)
// ---------------------------------------------------------------------------

const GENRE_OPTIONS: { value: GenreFilter; label: string }[] = [
  { value: "deep-funk",        label: "Deep funk" },
  { value: "gulf-coast-soul",  label: "Gulf-coast soul" },
  { value: "second-line-brass", label: "Second-line brass" },
  { value: "dub",              label: "Dub" },
];

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "minting",   label: "Minting" },
  { value: "claimable", label: "Claimable" },
  { value: "upcoming",  label: "Pressing soon" },
  { value: "sold-out",  label: "Sold out" },
  { value: "secondary", label: "Secondary" },
];

const RUN_OPTIONS: { value: RunSizeFilter; label: string }[] = [
  { value: "under-300",   label: "Under 300" },
  { value: "300-to-500",  label: "300 to 500" },
];

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "newest",          label: "Newest" },
  { value: "floor-price",     label: "Floor price" },
  { value: "fewest-remaining", label: "Fewest remaining" },
];

// ---------------------------------------------------------------------------
// FilterChip: a single toggle chip (chip-filter / chip-filter-selected from DESIGN.md)
// ---------------------------------------------------------------------------

function FilterChip({
  label,
  selected,
  onToggle,
}: {
  label: string;
  selected: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      className={cn(
        // Base chip style (chip-filter from DESIGN.md §5)
        "chip-press inline-flex items-center gap-1.5",
        "rounded-[var(--r-xs)] border px-2.5 py-[5px]",
        "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
        "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
        "cursor-pointer select-none",
        // Unselected: transparent bg, hairline border, text-mid
        !selected && "border-[var(--border-hairline)] bg-transparent text-[var(--text-mid)]",
        // Selected: marigold fill, espresso label (chip-filter-selected)
        selected && "border-[var(--ink-marigold)] bg-[var(--ink-marigold)] text-[var(--ground)]",
      )}
    >
      {label}
    </button>
  );
}

// ---------------------------------------------------------------------------
// FilterAxisSection: a labeled group of chips inside the sheet
// ---------------------------------------------------------------------------

function FilterAxisSection({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2.5">
      <p
        className={cn(
          "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
          "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
          "text-[var(--text-low)]",
        )}
      >
        {label}
      </p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// SortControl: the sort selector inside the sheet (radio-style chips)
// ---------------------------------------------------------------------------

function SortControl({
  value,
  onChange,
}: {
  value: SortKey;
  onChange: (v: SortKey) => void;
}) {
  return (
    <FilterAxisSection label="Sort by">
      {SORT_OPTIONS.map((opt) => (
        <FilterChip
          key={opt.value}
          label={opt.label}
          selected={value === opt.value}
          onToggle={() => onChange(opt.value)}
        />
      ))}
    </FilterAxisSection>
  );
}

// ---------------------------------------------------------------------------
// FilterSheet
// ---------------------------------------------------------------------------

interface FilterSheetProps {
  open: boolean;
  onClose: () => void;
  filters: CatalogFilters;
  onChange: (f: CatalogFilters) => void;
  resultCount: number;
}

export function FilterSheet({
  open,
  onClose,
  filters,
  onChange,
  resultCount,
}: FilterSheetProps) {
  // Local draft so the wall only updates on Apply.
  const [draft, setDraft] = React.useState<CatalogFilters>(filters);

  // Reset the draft to current URL state on the open transition (closed -> open),
  // adjusting state during render rather than in an effect: React discards the
  // in-progress render and re-runs with the fresh draft, so there is no extra
  // commit and no cascading-render loop. This is the recommended pattern for
  // "reset state when a prop changes" (https://react.dev/learn/you-might-not-need-an-effect).
  const [wasOpen, setWasOpen] = React.useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setDraft(filters);
  }

  function toggleGenre(v: GenreFilter) {
    setDraft((d) => ({
      ...d,
      genres: d.genres.includes(v)
        ? d.genres.filter((g) => g !== v)
        : [...d.genres, v],
    }));
  }

  function toggleStatus(v: StatusFilter) {
    setDraft((d) => ({
      ...d,
      statuses: d.statuses.includes(v)
        ? d.statuses.filter((s) => s !== v)
        : [...d.statuses, v],
    }));
  }

  function toggleRun(v: RunSizeFilter) {
    setDraft((d) => ({
      ...d,
      runSizes: d.runSizes.includes(v)
        ? d.runSizes.filter((r) => r !== v)
        : [...d.runSizes, v],
    }));
  }

  function setSort(v: SortKey) {
    setDraft((d) => ({ ...d, sort: v }));
  }

  function handleClear() {
    const cleared: CatalogFilters = {
      genres: [],
      statuses: [],
      runSizes: [],
      chains: [],
      sort: "newest",
    };
    setDraft(cleared);
    onChange(cleared);
    onClose();
  }

  function handleApply() {
    onChange(draft);
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={(o: boolean) => { if (!o) onClose(); }}>
      <DialogContent showCloseButton className="max-w-sm sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Filter and sort</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-5 py-1">
          {/* Genre axis */}
          <FilterAxisSection label="Genre">
            {GENRE_OPTIONS.map((opt) => (
              <FilterChip
                key={opt.value}
                label={opt.label}
                selected={draft.genres.includes(opt.value)}
                onToggle={() => toggleGenre(opt.value)}
              />
            ))}
          </FilterAxisSection>

          {/* Status axis */}
          <FilterAxisSection label="Status">
            {STATUS_OPTIONS.map((opt) => (
              <FilterChip
                key={opt.value}
                label={opt.label}
                selected={draft.statuses.includes(opt.value)}
                onToggle={() => toggleStatus(opt.value)}
              />
            ))}
          </FilterAxisSection>

          {/* Run size axis */}
          <FilterAxisSection label="Run size">
            {RUN_OPTIONS.map((opt) => (
              <FilterChip
                key={opt.value}
                label={opt.label}
                selected={draft.runSizes.includes(opt.value)}
                onToggle={() => toggleRun(opt.value)}
              />
            ))}
          </FilterAxisSection>

          {/* Sort axis */}
          <SortControl value={draft.sort} onChange={setSort} />

          {/* Result preview count */}
          <p
            className={cn(
              "font-[family-name:var(--font-body)] text-[length:var(--fs-body)]",
              "leading-[var(--lh-body)] text-[var(--text-mid)]",
            )}
          >
            {resultCount === 0
              ? "No pressings match these filters."
              : `${resultCount} pressing${resultCount === 1 ? "" : "s"} match${resultCount === 1 ? "es" : ""}.`}
          </p>
        </div>

        <DialogFooter>
          <Button variant="ghost" size="sm" onClick={handleClear}>
            Clear all
          </Button>
          <Button variant="ink" size="sm" onClick={handleApply}>
            Show {resultCount} pressing{resultCount === 1 ? "" : "s"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Re-export chip + axis options so the inline bar can reuse them.
export { FilterChip, FilterAxisSection, GENRE_OPTIONS, STATUS_OPTIONS, RUN_OPTIONS, SORT_OPTIONS };
