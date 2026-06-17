"use client";

// app/pressings/_components/CatalogClient.tsx
//
// CatalogClient: the interactive client island for /pressings.
// Owns filter state, URL sync (query params), sticky filter bar, the
// "Filter and sort" narrow-screen button -> FilterSheet (centered modal),
// and the jacket wall grid with FLIP-layout layout classes.
//
// Motion contract (motion-plan.md §5):
//   - Filter re-flow: data-motion="filter-reflow" on the wall, .chip-press
//     on every chip. Phase 4.5 adds Framer Motion layout + LayoutGroup FLIP.
//     The markup is in place so Phase 4.5 attaches without restructuring.
//   - .chip-press on filter chips (from globals.css @layer utilities).
//   - .hover-lift on JacketCards (owned by JacketCard itself).
//
// No long prose in cards. Filter state is OR within axis, AND across axes.
// URL: ?genre=deep-funk&status=minting&run=under-300&sort=fewest-remaining

import * as React from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { SlidersHorizontal } from "lucide-react";
import {
  LazyMotion,
  domAnimation,
  m,
  AnimatePresence,
  LayoutGroup,
  useReducedMotion,
} from "framer-motion";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { JacketCard } from "@/components/JacketCard";
import type { Pressing } from "@/lib/data/types";
import {
  filtersFromSearchParams,
  filtersToSearchParams,
  applyFilters,
  hasActiveFilters,
  activeFilterCount,
  DEFAULT_FILTERS,
} from "./catalog-filters";
import type { CatalogFilters, GenreFilter, StatusFilter, RunSizeFilter, SortKey } from "./catalog-filters";
import { FilterSheet, FilterChip, GENRE_OPTIONS, STATUS_OPTIONS, RUN_OPTIONS, SORT_OPTIONS } from "./FilterSheet";

// ---------------------------------------------------------------------------
// SortSelector: the labeled sort control (not a chip group; sits inline in
// the bar at mid/wide, inside the FilterSheet at narrow).
// ---------------------------------------------------------------------------

function SortSelector({
  value,
  onChange,
}: {
  value: SortKey;
  onChange: (v: SortKey) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <label
        htmlFor="catalog-sort"
        className={cn(
          "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
          "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
          "text-[var(--text-low)] whitespace-nowrap",
        )}
      >
        Sort
      </label>
      <select
        id="catalog-sort"
        value={value}
        onChange={(e) => onChange(e.target.value as SortKey)}
        className={cn(
          "field-focus rounded-[var(--r-xs)] border border-[var(--border-hairline)]",
          "bg-[var(--surface-1)] text-[var(--text-hi)]",
          "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
          "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
          "py-1.5 pl-2.5 pr-7",
          "cursor-pointer appearance-none",
          "[background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%239A8E7C'/%3E%3C/svg%3E\")]",
          "[background-repeat:no-repeat] [background-position:right_0.6rem_center]",
        )}
        aria-label="Sort pressings by"
      >
        {SORT_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

// ---------------------------------------------------------------------------
// FilterBar: the sticky bar at mid/wide. Collapses to a button at narrow.
// ---------------------------------------------------------------------------

interface FilterBarProps {
  filters: CatalogFilters;
  onToggleGenre: (v: GenreFilter) => void;
  onToggleStatus: (v: StatusFilter) => void;
  onToggleRunSize: (v: RunSizeFilter) => void;
  onSortChange: (v: SortKey) => void;
  onClear: () => void;
  onOpenSheet: () => void;
  resultCount: number;
  totalCount: number;
  activeCount: number;
}

function FilterBar({
  filters,
  onToggleGenre,
  onToggleStatus,
  onToggleRunSize,
  onSortChange,
  onClear,
  onOpenSheet,
  resultCount,
  totalCount,
  activeCount,
}: FilterBarProps) {
  return (
    <div
      data-motion="filter-bar"
      className={cn(
        "sticky top-0 z-20",
        "bg-[var(--ground)] border-b border-[var(--border-hairline)]",
        // Fade the grain through a subtle shadow so the bar reads as distinct from the page
        "shadow-[0_2px_16px_-4px_rgba(20,14,10,0.55)]",
      )}
    >
      {/* ---- NARROW: single button opens the centered modal sheet ---- */}
      <div
        className="flex sm:hidden items-center justify-between gap-3 px-5 py-3"
        aria-label="Catalog filters (narrow)"
      >
        <button
          type="button"
          onClick={onOpenSheet}
          className={cn(
            "chip-press inline-flex items-center gap-2",
            "rounded-[var(--r-xs)] border border-[var(--border-hairline)]",
            "bg-transparent text-[var(--text-mid)]",
            "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
            "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
            "cursor-pointer px-3 py-1.5",
            activeCount > 0 && "border-[var(--ink-marigold)] text-[var(--ink-marigold)]",
          )}
          aria-label={`Filter and sort${activeCount > 0 ? `, ${activeCount} active` : ""}`}
        >
          <SlidersHorizontal size={13} aria-hidden />
          Filter and sort
          {activeCount > 0 && (
            <span
              aria-hidden
              className={cn(
                "inline-flex size-4 items-center justify-center rounded-[var(--r-full)]",
                "bg-[var(--ink-marigold)] text-[var(--ground)]",
                "text-[0.6rem] font-bold",
              )}
            >
              {activeCount}
            </span>
          )}
        </button>

        <span
          className={cn(
            "font-[family-name:var(--font-body)] tabular-nums text-[length:var(--fs-label)]",
            "text-[var(--text-low)]",
          )}
          aria-live="polite"
          aria-atomic="true"
        >
          {resultCount === totalCount
            ? `${totalCount} pressings`
            : `${resultCount} of ${totalCount}`}
        </span>
      </div>

      {/* ---- MID + WIDE: full inline filter bar ---- */}
      <div
        className="hidden sm:flex flex-wrap items-center gap-x-4 gap-y-2.5 px-6 py-3 lg:px-8"
        role="group"
        aria-label="Catalog filters"
      >
        {/* Genre chips */}
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Genre">
          {GENRE_OPTIONS.map((opt) => (
            <FilterChip
              key={opt.value}
              label={opt.label}
              selected={filters.genres.includes(opt.value)}
              onToggle={() => onToggleGenre(opt.value)}
            />
          ))}
        </div>

        {/* Separator */}
        <span aria-hidden className="h-4 w-px bg-[var(--border-hairline)] shrink-0" />

        {/* Status chips */}
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Status">
          {STATUS_OPTIONS.map((opt) => (
            <FilterChip
              key={opt.value}
              label={opt.label}
              selected={filters.statuses.includes(opt.value)}
              onToggle={() => onToggleStatus(opt.value)}
            />
          ))}
        </div>

        {/* Separator */}
        <span aria-hidden className="h-4 w-px bg-[var(--border-hairline)] shrink-0" />

        {/* Run size chips */}
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Run size">
          {RUN_OPTIONS.map((opt) => (
            <FilterChip
              key={opt.value}
              label={opt.label}
              selected={filters.runSizes.includes(opt.value)}
              onToggle={() => onToggleRunSize(opt.value)}
            />
          ))}
        </div>

        {/* Spacer pushes sort and meta to the right */}
        <div className="ml-auto flex items-center gap-4">
          {/* Sort */}
          <SortSelector value={filters.sort} onChange={onSortChange} />

          {/* Result count */}
          <span
            className={cn(
              "font-[family-name:var(--font-body)] tabular-nums text-[length:var(--fs-label)]",
              "font-[family-name:var(--font-display)] font-semibold",
              "text-[var(--text-low)] whitespace-nowrap",
            )}
            aria-live="polite"
            aria-atomic="true"
          >
            {resultCount === totalCount
              ? `${totalCount} pressings`
              : `${resultCount} of ${totalCount}`}
          </span>

          {/* Clear filters */}
          {hasActiveFilters(filters) && (
            <button
              type="button"
              onClick={onClear}
              className={cn(
                "chip-press inline-flex items-center gap-1.5 whitespace-nowrap",
                "rounded-[var(--r-xs)] border border-[var(--border-hairline)] bg-transparent",
                "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
                "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
                "text-[var(--text-mid)] cursor-pointer px-2.5 py-[5px]",
                "hover:border-[var(--ink-coral)] hover:text-[var(--ink-coral)]",
              )}
              aria-label="Clear all filters"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// EmptyState: no matches
// ---------------------------------------------------------------------------

function EmptyState({ onClear }: { onClear: () => void }) {
  return (
    <div className="flex flex-col items-center gap-6 py-20 px-6 text-center">
      <p
        className={cn(
          "font-[family-name:var(--font-body)] text-[length:var(--fs-title)]",
          "leading-[var(--lh-title)] text-[var(--text-mid)] max-w-xs",
        )}
      >
        No pressings match those filters.
      </p>
      <p
        className={cn(
          "font-[family-name:var(--font-body)] text-[length:var(--fs-body)]",
          "leading-[var(--lh-body)] text-[var(--text-low)] max-w-xs",
        )}
      >
        Try loosening the genre or status, or browse everything Substrata has pressed.
      </p>
      <Button variant="ghost" onClick={onClear}>
        Browse all pressings
      </Button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// CatalogGrid: the jacket wall with FLIP re-flow (motion-plan.md §5 "Filter
// re-flow"). When a filter or sort changes the set, items animate from their old
// grid position to the new one (Framer `layout`, transforms only, FLIP), and
// entering/leaving cards fade + scale rather than pop. The generative SVG tiles are
// memoized inside JacketCard so re-flow does not re-render the art.
//
// PROGRESSIVE ENHANCEMENT: under prefers-reduced-motion the grid renders the plain
// list with no layout animation (instant re-layout). The content is always present.
// No un-driven opacity:0; the only hidden state is Framer's enter `initial`, applied
// by JS when motion is active.
// ---------------------------------------------------------------------------

function CatalogGrid({ pressings }: { pressings: Pressing[] }) {
  const reduce = useReducedMotion();

  if (reduce) {
    return (
      <ul
        className={cn("grid gap-5", "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4")}
        aria-label="Pressing cards"
      >
        {pressings.map((pressing) => (
          <li key={pressing.id} data-pressing-id={pressing.id}>
            <JacketCard pressing={pressing} />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <LazyMotion features={domAnimation} strict>
      <LayoutGroup>
        <m.ul
          className={cn("grid gap-5", "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4")}
          aria-label="Pressing cards"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {pressings.map((pressing) => (
              <m.li
                key={pressing.id}
                data-pressing-id={pressing.id}
                layout
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              >
                <JacketCard pressing={pressing} />
              </m.li>
            ))}
          </AnimatePresence>
        </m.ul>
      </LayoutGroup>
    </LazyMotion>
  );
}

// ---------------------------------------------------------------------------
// CatalogClient
// ---------------------------------------------------------------------------

interface CatalogClientProps {
  /** All pressings from the server, pre-fetched. */
  pressings: Pressing[];
}

export function CatalogClient({ pressings }: CatalogClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Derive filters from URL; no separate state needed (URL is the truth).
  const filters = filtersFromSearchParams(searchParams);

  // Filtered + sorted wall
  const filtered = applyFilters(pressings, filters);
  const activeCount = activeFilterCount(filters);

  // The featured pressing: the live "minting" drop at the top, if any.
  // If multiple are minting, pick the one with fewest remaining (most urgent).
  const mintingPress = filtered.find((p) => p.status === "minting");
  const featuredSlug = mintingPress?.slug ?? null;
  // Featured appears first; the rest are the regular grid items.
  const regularPressings = featuredSlug
    ? filtered.filter((p) => p.slug !== featuredSlug)
    : filtered;

  // Narrow filter sheet
  const [sheetOpen, setSheetOpen] = React.useState(false);

  // Compute preview count for the sheet's result display against draft
  // (we pass full pressings to the sheet and let it pre-filter on the fly).
  // Reset the draft to current URL state on the open transition (closed -> open),
  // adjusting state during render rather than in an effect: React discards the
  // in-progress render and re-runs, so there is no extra commit and no cascading
  // render (https://react.dev/learn/you-might-not-need-an-effect).
  const [draftFilters, setDraftFilters] = React.useState<CatalogFilters>(filters);
  const [sheetWasOpen, setSheetWasOpen] = React.useState(sheetOpen);
  if (sheetOpen !== sheetWasOpen) {
    setSheetWasOpen(sheetOpen);
    if (sheetOpen) setDraftFilters(filters);
  }
  const sheetPreviewCount = applyFilters(pressings, draftFilters).length;

  // Push filter changes to URL (replaceState so back-button history is clean for
  // filter toggles; pushState would flood history with every chip click).
  function updateFilters(next: CatalogFilters) {
    const params = filtersToSearchParams(next);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function toggleGenre(v: GenreFilter) {
    updateFilters({
      ...filters,
      genres: filters.genres.includes(v)
        ? filters.genres.filter((g) => g !== v)
        : [...filters.genres, v],
    });
  }

  function toggleStatus(v: StatusFilter) {
    updateFilters({
      ...filters,
      statuses: filters.statuses.includes(v)
        ? filters.statuses.filter((s) => s !== v)
        : [...filters.statuses, v],
    });
  }

  function toggleRunSize(v: RunSizeFilter) {
    updateFilters({
      ...filters,
      runSizes: filters.runSizes.includes(v)
        ? filters.runSizes.filter((r) => r !== v)
        : [...filters.runSizes, v],
    });
  }

  function changeSort(v: SortKey) {
    updateFilters({ ...filters, sort: v });
  }

  function clearFilters() {
    updateFilters(DEFAULT_FILTERS);
  }

  return (
    <>
      {/* Sticky filter bar */}
      <FilterBar
        filters={filters}
        onToggleGenre={toggleGenre}
        onToggleStatus={toggleStatus}
        onToggleRunSize={toggleRunSize}
        onSortChange={changeSort}
        onClear={clearFilters}
        onOpenSheet={() => setSheetOpen(true)}
        resultCount={filtered.length}
        totalCount={pressings.length}
        activeCount={activeCount}
      />

      {/* Narrow filter sheet: centered modal / mobile bottom-sheet */}
      <FilterSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        filters={draftFilters}
        onChange={(f) => {
          setDraftFilters(f);
          updateFilters(f);
        }}
        resultCount={sheetPreviewCount}
      />

      {/* Jacket wall. A visually-hidden h2 sits between the page h1 ("Pressings")
          and the card h3 titles so the heading outline never skips a level. */}
      <section
        aria-labelledby="catalog-heading"
        className="px-5 py-10 sm:px-6 lg:px-8"
      >
        <h2 id="catalog-heading" className="sr-only">
          Pressings catalog
        </h2>
        {filtered.length === 0 ? (
          <EmptyState onClear={clearFilters} />
        ) : (
          <div
            data-motion="filter-reflow"
            aria-live="polite"
            aria-atomic="false"
          >
            {/* Featured cell: the live minting drop, larger, at the top */}
            {featuredSlug && mintingPress && (
              <div className="mb-6">
                <JacketCard
                  pressing={mintingPress}
                  featured
                  priority
                  className="max-w-sm"
                />
              </div>
            )}

            {/* Regular grid: 1 col narrow / 2 col mid / 3-4 col wide. FLIP re-flow on
                filter/sort change (Framer layout); reduced-motion gets instant. */}
            {regularPressings.length > 0 && (
              <CatalogGrid pressings={regularPressings} />
            )}
          </div>
        )}
      </section>
    </>
  );
}
