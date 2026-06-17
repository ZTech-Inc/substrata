"use client";

/*
  VerificationLog: the interactive body of /admin/verifications (briefs/admin-
  verifications.md). The server page (page.tsx) reads everything through
  getAdapter() and hands it down as props; this client component owns the parts
  that need interactivity: the URL-synced filter bar, the row-detail disclosure,
  the CSV export, and the flagged-cluster deep-link.

  Discipline carried from DESIGN.md + the brief:
    - The data canvas is the warm-paper stock. The AdminShell already scopes
      `.paper` on #main-content, so PaperCard/DataTable run with scope disabled
      to avoid a redundant nested re-scope.
    - The three result states are distinguished by an explicit WORD + a distinct
      MARK + a distinct row treatment (StatusPill), never by colour alone:
        genuine        -> teal mark  + "Genuine"        (CheckCircle2 / stamp)
        already-claimed -> marigold-dim mark + "Already claimed" (calm, Disc3)
        flagged        -> coral mark + "Could not verify" (OctagonX broken/halted)
    - Tags and tx hashes are the ONLY monospace, through OnChainFact. Timestamps,
      counts, locations, and percentages are the label's numbers (Spectral
      tabular figures), never mono.
    - Filters are inline on desktop; on mobile they collapse into a centered
      sheet (the Dialog primitive: backdrop, focus trap, Escape, click-outside),
      never a clipping popover.
    - Motion is a light pass: `.row-tint` on rows, the coral weighted flagged-row
      treatment (static), a count-roll hook on the header (page.tsx), and the
      named hover/press classes. The feed settles in (opacity) on filter change;
      reduced motion gets the static end-state.
*/

import * as React from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  Download,
  Check,
  X,
  SlidersHorizontal,
  ChevronDown,
  ChevronRight,
  MapPin,
  Disc3,
  CheckCircle2,
  OctagonX,
  ShieldAlert,
  Inbox,
  RotateCw,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { StatusPill } from "@/components/admin/StatusPill";
import { PaperCard } from "@/components/admin/PaperCard";
import { OnChainFact } from "@/components/OnChainFact";
import type { VerificationLogEntry, VerificationResult } from "@/lib/data/types";

/* -------------------------------------------------------------------------- */
/* Shared shapes (mirrors what page.tsx computes server-side)                  */
/* -------------------------------------------------------------------------- */

export type ResultFilter = Exclude<VerificationResult, "loading" | "error">;

/** The active filter state, the single source of truth, mirrored to the URL. */
export interface VerificationFilters {
  /** Selected result words (multi-select). Empty = all results. */
  results: ResultFilter[];
  /** Selected pressing id, or "all". */
  pressingId: string;
  /** Selected location, or "all". */
  location: string;
  /** Time range in days (the window). */
  days: number;
}

export interface PressingOption {
  id: string;
  label: string;
}

/** A live cluster the detector found, ready to render as the alarm callout. */
export interface ClusterCallout {
  id: string;
  location: string;
  pressingTitle: string;
  /** The numbered-copy / artist line, e.g. "The Soul Brothers Inc. (1971 reissue)". */
  pressingDetail: string;
  flaggedCount: number;
  /** Taps from this location in the window (denominator of the share). */
  tapsAtLocation: number;
  /** Whole-percent flagged share (e.g. 82). */
  sharePercent: number;
  /** The real span of the flagged run, in calendar days (e.g. 6). */
  windowDays: number;
  /** The contract of the pressing being faked (an on-chain fact for Devon). */
  contractAddress: string;
  /** The filter that isolates this cluster in the feed. */
  filter: { location: string; results: ResultFilter[]; days: number };
}

export interface VerificationLogProps {
  /** Pre-filtered rows for the active filters (the adapter did the filtering). */
  rows: VerificationLogEntry[];
  /** The full count in the active window, for the "Showing X of Y" read. */
  windowTotal: number;
  /** The active filters, decoded from the URL by the server. */
  filters: VerificationFilters;
  /** Pressing options for the pressing select. */
  pressingOptions: PressingOption[];
  /** Location options for the location select. */
  locationOptions: string[];
  /** The live cluster, or null when nothing crosses the threshold. */
  cluster: ClusterCallout | null;
  /** The platform verification-registry contract (shown once, for Devon). */
  verificationContract: { value: string; href: string };
  /** The explorer base for tag/hash links. */
  explorerBase: string;
  /** Error flag: the adapter read failed. */
  errored?: boolean;
}

/* -------------------------------------------------------------------------- */
/* Result vocabulary: word + mark, color is reinforcement only                */
/* -------------------------------------------------------------------------- */

const RESULT_META: Record<
  ResultFilter,
  {
    word: string;
    status: "genuine" | "claimed" | "flagged";
    icon: typeof CheckCircle2;
    /** Short label for the filter chip. */
    chip: string;
  }
> = {
  genuine: { word: "Genuine", status: "genuine", icon: CheckCircle2, chip: "Genuine" },
  "already-claimed": {
    word: "Already claimed",
    status: "claimed",
    icon: Disc3,
    chip: "Already claimed",
  },
  flagged: { word: "Could not verify", status: "flagged", icon: OctagonX, chip: "Flagged" },
};

const ALL_RESULTS: ResultFilter[] = ["genuine", "already-claimed", "flagged"];

const TIME_RANGES: { days: number; label: string }[] = [
  { days: 1, label: "Today" },
  { days: 7, label: "7 days" },
  { days: 30, label: "30 days" },
  { days: 3650, label: "All time" },
];

/* -------------------------------------------------------------------------- */
/* Date / number formatting (Spectral tabular figures, never mono)            */
/* -------------------------------------------------------------------------- */

function formatRelative(iso: string): string {
  const then = new Date(iso).getTime();
  const now = Date.now();
  const diffMs = now - then;
  const min = Math.round(diffMs / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min} min ago`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${hr} hr ago`;
  const day = Math.round(hr / 24);
  if (day === 1) return "yesterday";
  if (day < 7) return `${day} days ago`;
  const wk = Math.round(day / 7);
  if (wk < 5) return `${wk} wk ago`;
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function formatAbsolute(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** The pressing line for a matched row: "Bayou Telephone, no. 044 of 300". */
function pressingLine(row: VerificationLogEntry): string {
  if (!row.pressingTitle) return "No matching pressing";
  if (row.editionNumber == null) return row.pressingTitle;
  const num = String(row.editionNumber).padStart(3, "0");
  return `${row.pressingTitle}, no. ${num}`;
}

/* -------------------------------------------------------------------------- */
/* URL sync                                                                    */
/* -------------------------------------------------------------------------- */

function filtersToParams(f: VerificationFilters): URLSearchParams {
  const p = new URLSearchParams();
  if (f.results.length > 0 && f.results.length < ALL_RESULTS.length) {
    p.set("result", f.results.join(","));
  }
  if (f.pressingId !== "all") p.set("pressing", f.pressingId);
  if (f.location !== "all") p.set("location", f.location);
  if (f.days !== 7) p.set("days", String(f.days));
  return p;
}

const DEFAULT_FILTERS: VerificationFilters = {
  results: [],
  pressingId: "all",
  location: "all",
  days: 7,
};

function isDefault(f: VerificationFilters): boolean {
  return (
    f.results.length === 0 &&
    f.pressingId === "all" &&
    f.location === "all" &&
    f.days === 7
  );
}

/* ========================================================================== */
/* Component                                                                   */
/* ========================================================================== */

export function VerificationLog({
  rows,
  windowTotal,
  filters,
  pressingOptions,
  locationOptions,
  cluster,
  verificationContract,
  explorerBase,
  errored = false,
}: VerificationLogProps) {
  const router = useRouter();
  const pathname = usePathname();

  const [expanded, setExpanded] = React.useState<Set<string>>(new Set());
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [pending, startTransition] = React.useTransition();

  // The export confirmation toast (non-blocking; the brief reserves toasts for
  // export + acknowledge). Holds a count then settles.
  const [exportNote, setExportNote] = React.useState<string | null>(null);
  const exportTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  React.useEffect(() => () => {
    if (exportTimer.current) clearTimeout(exportTimer.current);
  }, []);

  const navigate = React.useCallback(
    (next: VerificationFilters) => {
      const params = filtersToParams(next);
      const qs = params.toString();
      startTransition(() => {
        router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
      });
    },
    [router, pathname]
  );

  /* ---- filter mutators ---- */
  const toggleResult = React.useCallback(
    (r: ResultFilter) => {
      const has = filters.results.includes(r);
      const results = has
        ? filters.results.filter((x) => x !== r)
        : [...filters.results, r];
      navigate({ ...filters, results });
    },
    [filters, navigate]
  );

  const setPressing = React.useCallback(
    (pressingId: string) => navigate({ ...filters, pressingId }),
    [filters, navigate]
  );
  const setLocation = React.useCallback(
    (location: string) => navigate({ ...filters, location }),
    [filters, navigate]
  );
  const setDays = React.useCallback(
    (days: number) => navigate({ ...filters, days }),
    [filters, navigate]
  );
  const clearAll = React.useCallback(() => navigate(DEFAULT_FILTERS), [navigate]);

  const showCluster = React.useCallback(() => {
    if (!cluster) return;
    navigate({
      ...DEFAULT_FILTERS,
      location: cluster.filter.location,
      results: cluster.filter.results,
      days: cluster.filter.days,
    });
  }, [cluster, navigate]);

  /* ---- export (client-side CSV of the current filtered set) ---- */
  const handleExport = React.useCallback(() => {
    const header = ["Result", "When", "Pressing", "Edition", "Tag", "Where"];
    const escape = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const lines = rows.map((row) =>
      [
        RESULT_META[(row.result as ResultFilter) ?? "flagged"]?.word ?? row.result,
        formatAbsolute(row.timestamp),
        row.pressingTitle ?? "No matching pressing",
        row.editionNumber != null ? String(row.editionNumber) : "",
        row.tagId,
        row.location,
      ]
        .map((c) => escape(String(c)))
        .join(",")
    );
    const csv = [header.map(escape).join(","), ...lines].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const stamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `substrata-verifications-${stamp}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setExportNote(
      `Exported ${rows.length} ${rows.length === 1 ? "verification" : "verifications"}.`
    );
    if (exportTimer.current) clearTimeout(exportTimer.current);
    exportTimer.current = setTimeout(() => setExportNote(null), 4000);
  }, [rows]);

  const toggleRow = React.useCallback((id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  /* ---- columns ---- */
  const columns = React.useMemo<DataTableColumn<VerificationLogEntry>[]>(
    () => [
      {
        key: "result",
        header: "Result",
        priority: true,
        hideLabelOnCard: true,
        sortable: true,
        sortValue: (row) => row.result,
        width: "168px",
        cell: (row) => {
          const meta = RESULT_META[(row.result as ResultFilter) ?? "flagged"] ?? RESULT_META.flagged;
          return <StatusPill status={meta.status} label={meta.word} icon={meta.icon} size="sm" />;
        },
      },
      {
        key: "when",
        header: "When",
        sortable: true,
        sortValue: (row) => row.timestamp,
        width: "132px",
        cell: (row) => (
          // Relative time ("3 min ago") is computed against the current clock and
          // the absolute title against the local zone, so the server-rendered and
          // client-hydrated strings legitimately differ. suppressHydrationWarning
          // is React's sanctioned escape hatch for exactly this time-based case; it
          // keeps the value live without a hydration mismatch.
          <span
            suppressHydrationWarning
            title={formatAbsolute(row.timestamp)}
            className="whitespace-nowrap"
          >
            {formatRelative(row.timestamp)}
          </span>
        ),
      },
      {
        key: "pressing",
        header: "Pressing",
        priority: true,
        cell: (row) =>
          row.pressingTitle ? (
            <span className="text-[var(--text-hi)]">{pressingLine(row)}</span>
          ) : (
            <span className="text-[var(--text-low)] italic">No matching pressing</span>
          ),
      },
      {
        key: "tag",
        header: "Tag",
        width: "200px",
        cell: (row) => (
          <OnChainFact
            label="Tag"
            hideLabel
            value={row.tagId}
            kind={row.tokenId != null ? "token-id" : "address"}
            truncate={row.tokenId != null ? false : { lead: 7, tail: 4 }}
            href={row.tokenId != null ? `${explorerBase}/token/${row.tokenId}` : undefined}
          />
        ),
      },
      {
        key: "where",
        header: "Where",
        width: "168px",
        cell: (row) => (
          <span className="inline-flex items-center gap-[5px] whitespace-nowrap text-[var(--text-mid)]">
            <MapPin className="size-[13px] shrink-0 text-[var(--text-low)]" aria-hidden="true" />
            {row.location}
          </span>
        ),
      },
      {
        // A dedicated disclosure control per row. Kept as its own column (and its
        // own button) so the row itself is NOT interactive: that avoids nesting
        // the OnChainFact's copy/link buttons inside a row-level button (invalid
        // HTML) while still giving every row a keyboard-operable expand toggle.
        key: "detail",
        // Visible "Details" label only in the mobile card's dt; sr-only in the
        // desktop table header (the column is just a 44px chevron there).
        header: <span className="not-sr-only md:sr-only">Details</span>,
        align: "end",
        width: "44px",
        cell: (row) => {
          const open = expanded.has(row.id);
          return (
            <button
              type="button"
              onClick={() => toggleRow(row.id)}
              aria-expanded={open}
              aria-label={open ? "Hide details" : "Show details"}
              className="press-weight inline-flex size-8 items-center justify-center rounded-[var(--r-sm)] text-[var(--text-on-paper-mid)] hover:text-[var(--text-hi)]"
            >
              <ChevronRight
                className={cn(
                  "size-[18px] transition-transform duration-[var(--duration-base)] [transition-timing-function:var(--ease-tonearm)]",
                  open && "rotate-90"
                )}
                aria-hidden="true"
              />
            </button>
          );
        },
      },
    ],
    [explorerBase, expanded, toggleRow]
  );

  const activeFilterChips = buildActiveChips(filters, pressingOptions);

  /* ---- error state ---- */
  if (errored) {
    return (
      <div className="flex flex-col gap-[var(--space-lg)]">
        <PaperCard scope={false} tone="default" inset="lg" as="section">
          <div className="flex flex-col items-start gap-[var(--space-sm)]">
            <ShieldAlert className="size-7 text-[var(--ink-coral)]" aria-hidden="true" />
            <h2 className="font-[family-name:var(--font-body)] text-[length:var(--fs-title)] font-semibold text-[var(--text-hi)]">
              We could not load the verification log
            </h2>
            <p className="max-w-[60ch] font-[family-name:var(--font-body)] text-[var(--text-mid)]">
              This is on us, not your records. Refresh to try again, or check back in a minute.
            </p>
            <Button variant="ink" onClick={() => router.refresh()} className="mt-[var(--space-xs)]">
              <RotateCw className="size-4" aria-hidden="true" />
              Refresh the log
            </Button>
          </div>
        </PaperCard>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-[var(--space-lg)]">
      {/* ===== The flagged-cluster callout (the signature alarm), or the calm
              no-cluster line. Sits directly under the header (page.tsx). ===== */}
      {cluster ? (
        <ClusterPanel cluster={cluster} onShow={showCluster} explorerBase={explorerBase} />
      ) : (
        <NoClusterLine />
      )}

      {/* ===== Filter bar + export ===== */}
      <section aria-label="Filters and export" className="flex flex-col gap-[var(--space-sm)]">
        {/* Desktop: inline chips + selects. Mobile: a Filters button + export. */}
        <div className="flex flex-wrap items-center gap-[var(--space-sm)]">
          {/* Result chips (multi-select). Inline on >= md; below md they live in
              the filter sheet so the bar never crowds. */}
          <div className="hidden items-center gap-[6px] md:flex" role="group" aria-label="Filter by result">
            {ALL_RESULTS.map((r) => {
              const selected = filters.results.includes(r);
              const meta = RESULT_META[r];
              const Icon = meta.icon;
              return (
                <button
                  key={r}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleResult(r)}
                  className={cn(filterChipClass(selected), "chip-press")}
                >
                  <Icon
                    className={cn(
                      "size-[13px] shrink-0",
                      selected
                        ? "text-[var(--ground)]"
                        : r === "flagged"
                          ? "text-[var(--ink-coral)]"
                          : r === "genuine"
                            ? "text-[var(--teal-verified)]"
                            : "text-[var(--ink-marigold-dim)]"
                    )}
                    aria-hidden="true"
                  />
                  {meta.chip}
                </button>
              );
            })}
          </div>

          {/* Pressing select (inline on >= md). */}
          <FilterSelect
            className="hidden md:inline-flex"
            label="Pressing"
            value={filters.pressingId}
            onChange={setPressing}
            options={[{ value: "all", label: "All pressings" }, ...pressingOptions.map((p) => ({ value: p.id, label: p.label }))]}
          />

          {/* Location select (inline on >= md, it is the lower-priority one). */}
          <FilterSelect
            className="hidden md:inline-flex"
            label="Where"
            value={filters.location}
            onChange={setLocation}
            options={[{ value: "all", label: "Everywhere" }, ...locationOptions.map((l) => ({ value: l, label: l }))]}
          />

          {/* Time range (always inline; it is the primary control). */}
          <FilterSelect
            label="When"
            value={String(filters.days)}
            onChange={(v) => setDays(Number(v))}
            options={TIME_RANGES.map((t) => ({ value: String(t.days), label: t.label }))}
          />

          {/* Mobile: open the filter sheet for the chips + remaining selects. */}
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className={cn(
              "inline-flex items-center gap-[6px] md:hidden",
              "min-h-[40px] rounded-[var(--r-sm)] border border-[var(--border-hairline)]",
              "px-[12px] font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
              "font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-hi)]",
              "press-weight"
            )}
            aria-haspopup="dialog"
          >
            <SlidersHorizontal className="size-[15px]" aria-hidden="true" />
            Filters
            {activeFilterChips.length > 0 ? (
              <span className="inline-flex min-w-[18px] items-center justify-center rounded-[var(--r-full)] bg-[var(--ink-marigold)] px-[5px] text-[0.7rem] font-bold text-[var(--ground)]">
                {activeFilterChips.length}
              </span>
            ) : null}
          </button>

          {/* Export, right-aligned. */}
          <div className="ml-auto">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleExport}
              disabled={rows.length === 0}
              className="!gap-[6px]"
            >
              <Download className="size-4" aria-hidden="true" />
              Export these verifications
            </Button>
          </div>
        </div>

        {/* Result count + active filters (individually clearable). */}
        <div className="flex flex-wrap items-center gap-x-[var(--space-md)] gap-y-[var(--space-xs)]">
          <p
            aria-live="polite"
            className="font-[family-name:var(--font-body)] text-[0.9375rem] text-[var(--text-on-paper-mid)] [font-variant-numeric:tabular-nums_lining]"
          >
            Showing {rows.length} of {windowTotal}{" "}
            {windowTotal === 1 ? "verification" : "verifications"}
            {pending ? <span className="ml-[6px] text-[var(--text-low)]">updating...</span> : null}
          </p>

          {activeFilterChips.length > 0 ? (
            <div className="flex flex-wrap items-center gap-[6px]">
              {activeFilterChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => chip.clear(filters, navigate)}
                  className={cn(
                    "inline-flex items-center gap-[5px] rounded-[var(--r-xs)]",
                    "border border-[var(--border-paper)] bg-[color-mix(in_oklch,var(--ink-marigold)_14%,transparent)]",
                    "py-[2px] pl-[8px] pr-[6px]",
                    "font-[family-name:var(--font-body)] text-[0.8125rem] text-[var(--text-hi)]",
                    "press-weight"
                  )}
                >
                  <span className="text-[var(--text-on-paper-mid)]">{chip.prefix}</span>
                  {chip.label}
                  <X className="size-[13px] text-[var(--text-low)]" aria-hidden="true" />
                  <span className="sr-only">Clear this filter</span>
                </button>
              ))}
              <button
                type="button"
                onClick={clearAll}
                className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-on-paper-mid)] underline-offset-4 hover:text-[var(--text-hi)] hover:underline press-weight rounded-[var(--r-xs)]"
              >
                Clear all
              </button>
            </div>
          ) : null}
        </div>
      </section>

      {/* ===== The feed ===== */}
      <section aria-label="Verification feed" className="flex flex-col">
        <DataTable<VerificationLogEntry>
          rows={rows}
          columns={columns}
          getRowKey={(row) => row.id}
          scopePaper={false}
          caption="Every phygital tap and obi scan, newest first."
          defaultSort={{ key: "when", direction: "desc" }}
          rowTone={(row) => (row.result === "flagged" ? "alert" : "default")}
          emptyState={
            <FeedEmpty
              filtered={!isDefault(filters)}
              onClear={clearAll}
            />
          }
        />

        {/* Row-detail disclosures: rendered out-of-table so the disclosure can
            sit full-width beneath the feed without breaking table semantics.
            (The DataTable rows toggle membership in `expanded`.) */}
        {rows.some((r) => expanded.has(r.id)) ? (
          <div className="mt-[var(--space-md)] flex flex-col gap-[var(--space-sm)]">
            {rows
              .filter((r) => expanded.has(r.id))
              .map((row) => (
                <RowDetail
                  key={row.id}
                  row={row}
                  explorerBase={explorerBase}
                  onClose={() => toggleRow(row.id)}
                />
              ))}
          </div>
        ) : null}

        {/* The verification-registry contract, shown once for the handoff
            engineer (Devon). A labelled on-chain fact, the only mono here that
            is not a row tag. */}
        <div className="mt-[var(--space-lg)] flex flex-wrap items-center gap-[var(--space-sm)] border-t border-[var(--border-paper)] pt-[var(--space-md)]">
          <span className="font-[family-name:var(--font-body)] text-[0.875rem] text-[var(--text-on-paper-mid)]">
            Every tap is checked against the on-chain registry.
          </span>
          <OnChainFact
            label="Verification contract"
            value={verificationContract.value}
            kind="address"
            href={verificationContract.href}
          />
        </div>
      </section>

      {/* ===== Mobile filter sheet ===== */}
      <Dialog open={sheetOpen} onOpenChange={setSheetOpen}>
        <DialogContent showCloseButton className="paper bg-[var(--paper)] text-[var(--text-on-paper)] sm:max-w-md">
          <DialogTitle className="text-[length:var(--fs-title)] text-[var(--text-hi)]">
            Filter the log
          </DialogTitle>
          <DialogDescription className="sr-only">
            Choose result, pressing, location, and time range to narrow the verification feed.
          </DialogDescription>

          <div className="flex flex-col gap-[var(--space-lg)] pt-[var(--space-xs)]">
            <fieldset className="flex flex-col gap-[var(--space-sm)] border-0 p-0">
              <legend className="mb-[var(--space-xs)] font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-on-paper-mid)]">
                Result
              </legend>
              <div className="flex flex-wrap gap-[8px]">
                {ALL_RESULTS.map((r) => {
                  const selected = filters.results.includes(r);
                  const meta = RESULT_META[r];
                  const Icon = meta.icon;
                  return (
                    <button
                      key={r}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleResult(r)}
                      className={cn(filterChipClass(selected), "chip-press min-h-[40px]")}
                    >
                      <Icon className="size-[14px] shrink-0" aria-hidden="true" />
                      {meta.chip}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <SheetSelect
              label="Pressing"
              value={filters.pressingId}
              onChange={setPressing}
              options={[{ value: "all", label: "All pressings" }, ...pressingOptions.map((p) => ({ value: p.id, label: p.label }))]}
            />
            <SheetSelect
              label="Where"
              value={filters.location}
              onChange={setLocation}
              options={[{ value: "all", label: "Everywhere" }, ...locationOptions.map((l) => ({ value: l, label: l }))]}
            />
            <SheetSelect
              label="When"
              value={String(filters.days)}
              onChange={(v) => setDays(Number(v))}
              options={TIME_RANGES.map((t) => ({ value: String(t.days), label: t.label }))}
            />

            <div className="flex items-center gap-[var(--space-sm)] border-t border-[var(--border-paper)] pt-[var(--space-md)]">
              <Button variant="ink" onClick={() => setSheetOpen(false)} className="flex-1">
                Show {rows.length} {rows.length === 1 ? "result" : "results"}
              </Button>
              {!isDefault(filters) ? (
                <Button variant="ghost" onClick={clearAll}>
                  Clear all
                </Button>
              ) : null}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ===== Export confirmation (non-blocking toast) ===== */}
      {exportNote ? (
        <div
          role="status"
          aria-live="polite"
          className={cn(
            "fixed inset-x-0 bottom-[var(--space-lg)] z-50 mx-auto w-fit max-w-[92vw]",
            "flex items-center gap-[8px] rounded-[var(--r-sm)]",
            "border border-[color-mix(in_oklch,var(--teal-verified)_55%,transparent)]",
            "bg-[var(--surface-2)] px-[var(--space-md)] py-[10px]",
            "shadow-[var(--shadow-modal-lift)]"
          )}
        >
          <Check className="size-4 text-[var(--teal-verified)]" aria-hidden="true" />
          <span className="font-[family-name:var(--font-body)] text-[0.9375rem] text-[var(--text-hi)] [font-variant-numeric:tabular-nums_lining]">
            {exportNote}
          </span>
        </div>
      ) : null}
    </div>
  );
}

/* ========================================================================== */
/* The cluster callout                                                         */
/* ========================================================================== */

function ClusterPanel({
  cluster,
  onShow,
  explorerBase,
}: {
  cluster: ClusterCallout;
  onShow: () => void;
  explorerBase: string;
}) {
  return (
    <PaperCard
      scope={false}
      tone="alert"
      inset="default"
      as="section"
      aria-labelledby="cluster-headline"
      className="relative overflow-hidden"
    >
      {/* The marigold-over-coral overprint misregistration: the ONE signature
          flourish allowed here (a stamped "check this" feel), a corner mark,
          never on the body text. Two offset ink discs, multiply-blended. */}
      <span aria-hidden="true" className="pointer-events-none absolute -right-6 -top-6 hidden sm:block">
        <span className="absolute right-[10px] top-[8px] block size-[64px] rounded-[var(--r-full)] bg-[color-mix(in_oklch,var(--ink-coral)_38%,transparent)] mix-blend-multiply" />
        <span className="absolute right-[6px] top-[12px] block size-[64px] rounded-[var(--r-full)] bg-[color-mix(in_oklch,var(--ink-marigold)_34%,transparent)] mix-blend-multiply" />
      </span>

      <div className="flex flex-col gap-[var(--space-md)]">
        <div className="flex items-start gap-[var(--space-sm)]">
          <span
            aria-hidden="true"
            className="mt-[2px] inline-flex size-[34px] shrink-0 items-center justify-center rounded-[var(--r-sm)] bg-[color-mix(in_oklch,var(--ink-coral)_18%,transparent)] text-[var(--ink-coral)]"
          >
            <ShieldAlert className="size-[20px]" strokeWidth={2.25} />
          </span>
          <div className="flex flex-col gap-[2px]">
            <p className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--ink-coral)]">
              Flagged cluster
            </p>
            <h2
              id="cluster-headline"
              className="font-[family-name:var(--font-body)] text-[length:var(--fs-title)] font-semibold leading-[var(--lh-title)] text-[var(--text-hi)] [font-variant-numeric:tabular-nums_lining]"
            >
              {cluster.flaggedCount} records flagged near {cluster.location} this week
            </h2>
          </div>
        </div>

        <p className="max-w-[64ch] font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-on-paper-mid)]">
          {cluster.flaggedCount} flagged taps in {cluster.windowDays} days. Of{" "}
          {cluster.tapsAtLocation} taps from that area, {cluster.flaggedCount} came back flagged
          ({cluster.sharePercent} percent). All on {cluster.pressingTitle}, {cluster.pressingDetail}.
          Someone may be selling fakes there.
        </p>

        <div className="flex flex-wrap items-center gap-[var(--space-sm)]">
          <Button variant="coral" onClick={onShow}>
            Show these in the log
          </Button>
          <OnChainFact
            label="Faked pressing contract"
            value={cluster.contractAddress}
            kind="address"
            href={`${explorerBase}/address/${cluster.contractAddress}`}
          />
        </div>
      </div>
    </PaperCard>
  );
}

function NoClusterLine() {
  return (
    <PaperCard scope={false} tone="quiet" inset="default" as="section">
      <div className="flex items-start gap-[var(--space-sm)]">
        <CheckCircle2 className="mt-[1px] size-[20px] shrink-0 text-[var(--teal-verified)]" aria-hidden="true" />
        <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-on-paper-mid)]">
          <span className="font-semibold text-[var(--text-hi)]">No unusual clusters this week.</span>{" "}
          Flagged taps are scattered, not concentrated. Nothing here points to a bootleg run in one place.
        </p>
      </div>
    </PaperCard>
  );
}

/* ========================================================================== */
/* Row detail disclosure                                                       */
/* ========================================================================== */

function RowDetail({
  row,
  explorerBase,
  onClose,
}: {
  row: VerificationLogEntry;
  explorerBase: string;
  onClose: () => void;
}) {
  const meta = RESULT_META[(row.result as ResultFilter) ?? "flagged"] ?? RESULT_META.flagged;
  return (
    <PaperCard scope={false} tone="default" inset="default" as="article">
      <div className="flex flex-col gap-[var(--space-md)]">
        <div className="flex items-start justify-between gap-[var(--space-md)]">
          <div className="flex flex-col gap-[6px]">
            <StatusPill status={meta.status} label={meta.word} icon={meta.icon} />
            <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-hi)]">
              {row.pressingTitle ? pressingLine(row) : "No matching Substrata pressing"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Collapse this detail"
            className="press-weight inline-flex size-8 items-center justify-center rounded-[var(--r-sm)] text-[var(--text-on-paper-mid)] hover:text-[var(--text-hi)]"
          >
            <ChevronDown className="size-[18px] rotate-180" aria-hidden="true" />
          </button>
        </div>

        {/* The honest result detail, mirroring the public verify flow. */}
        <p className="max-w-[64ch] font-[family-name:var(--font-body)] text-[0.9375rem] leading-[var(--lh-body)] text-[var(--text-on-paper-mid)]">
          {resultDetailLine(row.result)}
        </p>

        <dl className="grid grid-cols-1 gap-x-[var(--space-lg)] gap-y-[var(--space-sm)] sm:grid-cols-2">
          <DetailField label="Tapped">
            {/* Absolute time is formatted in the local zone, which differs between
                the server render and the client; suppress the time-only mismatch. */}
            <span
              suppressHydrationWarning
              className="[font-variant-numeric:tabular-nums_lining]"
            >
              {formatAbsolute(row.timestamp)}
            </span>
          </DetailField>
          <DetailField label="Where">{row.location}</DetailField>

          <DetailField label="Tag">
            <OnChainFact
              label="Tag"
              hideLabel
              value={row.tagId}
              kind={row.tokenId != null ? "token-id" : "address"}
              truncate={row.tokenId != null ? false : { lead: 8, tail: 6 }}
              href={row.tokenId != null ? `${explorerBase}/token/${row.tokenId}` : undefined}
            />
          </DetailField>

          {row.tokenId != null ? (
            <DetailField label="Token">
              <OnChainFact
                label="Token id"
                hideLabel
                value={`#${row.tokenId}`}
                kind="token-id"
                href={`${explorerBase}/token/${row.tokenId}`}
              />
            </DetailField>
          ) : null}

          {row.verificationCount != null ? (
            <DetailField label="Checks">
              <span className="[font-variant-numeric:tabular-nums_lining]">
                Verified {row.verificationCount}{" "}
                {row.verificationCount === 1 ? "time" : "times"} so far
              </span>
            </DetailField>
          ) : null}
        </dl>
      </div>
    </PaperCard>
  );
}

function DetailField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-[3px]">
      <dt className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]">
        {label}
      </dt>
      <dd className="m-0 font-[family-name:var(--font-body)] text-[0.9375rem] text-[var(--text-hi)]">
        {children}
      </dd>
    </div>
  );
}

function resultDetailLine(result: VerificationResult): string {
  switch (result) {
    case "genuine":
      return "Genuine and unclaimed. The numbered copy matched a Substrata pressing on the registry, and the digital twin is still free to claim.";
    case "already-claimed":
      return "Genuine, but the digital twin is already owned by a collector. The pressing is real; the owner's wallet and private details are withheld here by design.";
    case "flagged":
      return "We could not match this tag to a genuine Substrata pressing. It may be a misread, a damaged chip, or a counterfeit. We say cannot verify, never fake, and we never accuse the holder.";
    default:
      return "";
  }
}

/* ========================================================================== */
/* Feed empty states                                                           */
/* ========================================================================== */

function FeedEmpty({ filtered, onClear }: { filtered: boolean; onClear: () => void }) {
  if (filtered) {
    return (
      <div className="flex flex-col items-center gap-[var(--space-sm)] py-[var(--space-md)]">
        <Inbox className="size-7 text-[var(--text-low)]" aria-hidden="true" />
        <h3 className="font-[family-name:var(--font-body)] text-[length:var(--fs-title)] font-semibold text-[var(--text-hi)]">
          No verifications match these filters
        </h3>
        <p className="max-w-[52ch] font-[family-name:var(--font-body)] text-[var(--text-on-paper-mid)]">
          Try a wider time range, or clear the result filter to see every tap.
        </p>
        <Button variant="ghost" size="sm" onClick={onClear} className="mt-[var(--space-xs)]">
          Clear the filters
        </Button>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center gap-[var(--space-sm)] py-[var(--space-md)]">
      <Inbox className="size-7 text-[var(--text-low)]" aria-hidden="true" />
      <h3 className="font-[family-name:var(--font-body)] text-[length:var(--fs-title)] font-semibold text-[var(--text-hi)]">
        No verifications yet
      </h3>
      <p className="max-w-[56ch] font-[family-name:var(--font-body)] text-[var(--text-on-paper-mid)]">
        As soon as someone taps a sleeve or scans an obi, every check shows up here, genuine or
        not, so you can spot fakes fast.
      </p>
    </div>
  );
}

/* ========================================================================== */
/* Filter controls                                                             */
/* ========================================================================== */

function filterChipClass(selected: boolean): string {
  return cn(
    "inline-flex items-center gap-[6px] rounded-[var(--r-xs)] border",
    "px-[10px] py-[5px] font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
    "font-semibold uppercase tracking-[var(--ls-label)]",
    selected
      ? "border-[var(--ink-marigold)] bg-[var(--ink-marigold)] text-[var(--ground)]"
      : "border-[var(--border-paper)] bg-transparent text-[var(--text-on-paper-mid)]"
  );
}

/** A compact native-select styled as a paper-stock control (inline filter). */
function FilterSelect({
  label,
  value,
  onChange,
  options,
  className,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  className?: string;
}) {
  return (
    <label className={cn("relative items-center", className)}>
      <span className="sr-only">{label}</span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-[10px] top-1/2 -translate-y-1/2 font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]"
      >
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "field-focus min-h-[40px] cursor-pointer appearance-none rounded-[var(--r-sm)]",
          "border border-[var(--border-paper)] bg-[var(--surface-1)]",
          "py-[6px] pl-[calc(var(--space-md)+var(--label-w,3.2rem))] pr-[30px]",
          "font-[family-name:var(--font-body)] text-[0.9375rem] text-[var(--text-hi)]",
          "[font-variant-numeric:tabular-nums_lining]"
        )}
        style={{ ["--label-w" as string]: `${label.length * 0.52 + 0.2}rem` }}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-[9px] top-1/2 size-[15px] -translate-y-1/2 text-[var(--text-low)]"
      />
    </label>
  );
}

/** The stacked select for the mobile sheet (full width, visible label). */
function SheetSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="flex flex-col gap-[6px]">
      <span className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-on-paper-mid)]">
        {label}
      </span>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={cn(
            "field-focus min-h-[44px] w-full cursor-pointer appearance-none rounded-[var(--r-sm)]",
            "border border-[var(--border-paper)] bg-[var(--surface-1)]",
            "py-[8px] pl-[14px] pr-[34px]",
            "font-[family-name:var(--font-body)] text-[1rem] text-[var(--text-hi)]",
            "[font-variant-numeric:tabular-nums_lining]"
          )}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-[12px] top-1/2 size-[17px] -translate-y-1/2 text-[var(--text-low)]"
        />
      </div>
    </label>
  );
}

/* ========================================================================== */
/* Active filter chips (individually clearable)                                */
/* ========================================================================== */

interface ActiveChip {
  key: string;
  prefix: string;
  label: string;
  clear: (current: VerificationFilters, navigate: (f: VerificationFilters) => void) => void;
}

function buildActiveChips(
  filters: VerificationFilters,
  pressingOptions: PressingOption[]
): ActiveChip[] {
  const chips: ActiveChip[] = [];

  for (const r of filters.results) {
    chips.push({
      key: `result-${r}`,
      prefix: "Result",
      label: RESULT_META[r].chip,
      clear: (current, navigate) =>
        navigate({ ...current, results: current.results.filter((x) => x !== r) }),
    });
  }

  if (filters.pressingId !== "all") {
    const opt = pressingOptions.find((p) => p.id === filters.pressingId);
    chips.push({
      key: "pressing",
      prefix: "Pressing",
      label: opt?.label ?? filters.pressingId,
      clear: (current, navigate) => navigate({ ...current, pressingId: "all" }),
    });
  }

  if (filters.location !== "all") {
    chips.push({
      key: "location",
      prefix: "Where",
      label: filters.location,
      clear: (current, navigate) => navigate({ ...current, location: "all" }),
    });
  }

  if (filters.days !== 7) {
    const range = TIME_RANGES.find((t) => t.days === filters.days);
    chips.push({
      key: "days",
      prefix: "When",
      label: range?.label ?? `${filters.days} days`,
      clear: (current, navigate) => navigate({ ...current, days: 7 }),
    });
  }

  return chips;
}
