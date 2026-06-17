"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

/*
  DataTable: a generic, typed table on the warm-paper admin canvas.

  This is THE primary table pattern the admin sub-surfaces consume (collections
  list, verifications feed, allowlist roster, royalties ledger, airdrop history).
  Per briefs/admin.md §5 + every sub-surface "Layout" section it is:
    - On the paper stock: ink-hairline rules between rows (NO zebra, NO heavy
      boxes), comfortable-dense (10-12px row rhythm), warm text on warm paper.
    - Spectral tabular figures for numeric columns (lining/tabular nums), right-
      aligned, so money/count columns align like a printed ledger. NEVER mono
      (mono is on-chain-only; a `cell` render fn drops an OnChainFact pill in).
    - `.row-tint` on hover (a faint warm tint, no lift, no shadow: admin rows
      stay flat, data does not bounce).
    - Sortable headers (Label-type, uppercase): click cycles asc -> desc.
    - An empty state (acknowledge / value / action copy, never a dead grid).
    - A loading skeleton: paper-toned hairline placeholder rows that settle, they
      do not shimmer (the banned motion).
    - A RESPONSIVE strategy that collapses cleanly at 375px to a CARD-PER-ROW
      (each row becomes a labelled stack), NOT a horizontal scroll that hides
      data. Priority columns lead the card; the rest follow as labelled detail.

  Generic over the row type `T` with a column config. A column declares how to
  render its cell (`cell(row)`), whether it is numeric (drives tabular figures +
  right alignment), whether it is sortable (+ an optional `sortValue(row)` so
  dates/numbers sort by their real value, not their rendered string), an optional
  `priority` (does it lead the mobile card), and presentational width/align.

  Data arrives via props (`rows`, `columns`); this component is prop-driven and
  has no seed-data dependency. `getRowKey` yields a stable key; `onRowClick` /
  `rowHref` make a row open its detail (the collections list "click a row to open
  the builder"); keyboard activation is wired when a row is interactive.
*/

type SortDirection = "asc" | "desc";
type CellAlign = "start" | "center" | "end";

/**
 * A sortable value: comparable primitives. Columns return one of these from
 * `sortValue`; comparison is numeric for numbers, locale string otherwise.
 */
type SortValue = string | number | boolean | null | undefined;

interface DataTableColumn<T> {
  /** Stable column id; also the default sort key. */
  key: string;
  /** Column heading (Label-type, uppercase). A node so an icon header works. */
  header: React.ReactNode;
  /** Render the cell for a given row. */
  cell: (row: T) => React.ReactNode;
  /**
   * Numeric column: render in Spectral tabular figures and right-align (the
   * label's numbers; never mono). Money/count/percent columns set this.
   */
  numeric?: boolean;
  /** Explicit alignment override (defaults: numeric -> end, else -> start). */
  align?: CellAlign;
  /** Whether the header is sortable. */
  sortable?: boolean;
  /**
   * The value to sort this column by (so a "184 / 116" cell can sort by minted
   * count, or a relative-time cell by its ISO timestamp). Defaults to a string
   * coercion of the cell when omitted and the column is sortable.
   */
  sortValue?: (row: T) => SortValue;
  /**
   * Does this column lead the mobile card-per-row? Priority columns render at
   * the top of the card (e.g. result + pressing); non-priority become labelled
   * detail rows below. When no column sets priority, the first two lead.
   */
  priority?: boolean;
  /** Optional fixed/min width on the wide table (a token or length). */
  width?: string;
  /** Hide the field label in the mobile card (e.g. the lead title needs none). */
  hideLabelOnCard?: boolean;
  /** Extra cell className. */
  className?: string;
  /** Extra header className. */
  headerClassName?: string;
}

interface DataTableProps<T> {
  /** The rows to render. Prop-driven; no seed-data dependency. */
  rows: T[];
  /** The column configuration. */
  columns: DataTableColumn<T>[];
  /** A stable React key per row. */
  getRowKey: (row: T, index: number) => string;
  /** Accessible caption / label for the table (visually hidden by default). */
  caption?: React.ReactNode;
  /** Whether to visually show the caption above the table. */
  showCaption?: boolean;

  /** Loading: render paper-toned skeleton rows that settle (no shimmer). */
  loading?: boolean;
  /** How many skeleton rows to show while loading. */
  skeletonRows?: number;

  /** Empty-state content (acknowledge / value / action). Shown when !loading and rows is empty. */
  emptyState?: React.ReactNode;

  /** Initial sort. */
  defaultSort?: { key: string; direction: SortDirection };
  /**
   * Controlled sort (optional). When provided with `onSortChange`, the table
   * does not own sort state. Most callers use the uncontrolled `defaultSort`.
   */
  sort?: { key: string; direction: SortDirection };
  onSortChange?: (sort: { key: string; direction: SortDirection }) => void;

  /** Make rows interactive: a click handler (opens the row's detail/builder). */
  onRowClick?: (row: T) => void;
  /** Or a per-row href (renders the row's lead cell as a link target). */
  rowHref?: (row: T) => string;
  /** Per-row flag for a distinct treatment (e.g. flagged verification rows). */
  rowTone?: (row: T) => "default" | "alert";

  /** Density. "comfortable" is the admin default (10-12px rhythm). */
  density?: "comfortable" | "compact";

  /** Scope the paper stock here. Pass false if already inside a paper canvas. */
  scopePaper?: boolean;

  className?: string;
}

/* -------------------------------------------------------------------------- */

function compareSortValues(a: SortValue, b: SortValue): number {
  // Nullish sinks to the bottom regardless of direction's later flip.
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (typeof a === "boolean" && typeof b === "boolean") {
    return a === b ? 0 : a ? 1 : -1;
  }
  return String(a).localeCompare(String(b), undefined, { numeric: true });
}

function alignClass(col: DataTableColumn<unknown>): string {
  const align: CellAlign = col.align ?? (col.numeric ? "end" : "start");
  if (align === "end") return "text-right justify-end";
  if (align === "center") return "text-center justify-center";
  return "text-left justify-start";
}

function numericCellClass(numeric?: boolean): string {
  return numeric
    ? "[font-variant-numeric:tabular-nums_lining] tabular-nums"
    : "";
}

function DataTable<T>({
  rows,
  columns,
  getRowKey,
  caption,
  showCaption = false,
  loading = false,
  skeletonRows = 6,
  emptyState,
  defaultSort,
  sort: controlledSort,
  onSortChange,
  onRowClick,
  rowHref,
  rowTone,
  density = "comfortable",
  scopePaper = true,
  className,
}: DataTableProps<T>) {
  const [internalSort, setInternalSort] = React.useState<
    { key: string; direction: SortDirection } | undefined
  >(defaultSort);

  const activeSort = controlledSort ?? internalSort;

  const setSort = React.useCallback(
    (next: { key: string; direction: SortDirection }) => {
      if (onSortChange) onSortChange(next);
      if (controlledSort === undefined) setInternalSort(next);
    },
    [onSortChange, controlledSort]
  );

  const handleHeaderSort = React.useCallback(
    (col: DataTableColumn<T>) => {
      if (!col.sortable) return;
      const isActive = activeSort?.key === col.key;
      const nextDirection: SortDirection =
        isActive && activeSort?.direction === "asc" ? "desc" : "asc";
      setSort({ key: col.key, direction: nextDirection });
    },
    [activeSort, setSort]
  );

  const sortedRows = React.useMemo(() => {
    if (!activeSort) return rows;
    const col = columns.find((c) => c.key === activeSort.key);
    if (!col || !col.sortable) return rows;
    const valueOf = (row: T): SortValue =>
      col.sortValue ? col.sortValue(row) : String(col.cell(row) ?? "");
    const sorted = [...rows].sort((a, b) => compareSortValues(valueOf(a), valueOf(b)));
    return activeSort.direction === "desc" ? sorted.reverse() : sorted;
  }, [rows, columns, activeSort]);

  // Which columns lead the mobile card. If none flagged, the first two lead.
  const priorityColumns = React.useMemo(() => {
    const flagged = columns.filter((c) => c.priority);
    return flagged.length > 0 ? flagged : columns.slice(0, 2);
  }, [columns]);
  const detailColumns = React.useMemo(
    () => columns.filter((c) => !priorityColumns.includes(c)),
    [columns, priorityColumns]
  );

  const rowPadY = density === "compact" ? "py-[8px]" : "py-[10px]";
  const cellPadX = "px-[12px]";
  const interactive = Boolean(onRowClick || rowHref);

  /* ---- Loading skeleton (paper-toned hairline placeholder rows) ---- */
  if (loading) {
    return (
      <div
        data-slot="data-table"
        data-state="loading"
        className={cn(scopePaper && "paper", "w-full", className)}
      >
        <Skeleton columns={columns} rows={skeletonRows} rowPadY={rowPadY} cellPadX={cellPadX} />
        <span className="sr-only" role="status">
          Loading data
        </span>
      </div>
    );
  }

  /* ---- Empty state (acknowledge / value / action, never a dead grid) ---- */
  if (sortedRows.length === 0) {
    return (
      <div
        data-slot="data-table"
        data-state="empty"
        className={cn(
          scopePaper && "paper",
          "w-full rounded-[var(--r-md)] border border-[var(--border-hairline)]",
          "bg-[var(--ground)] p-[var(--space-xl)] text-center",
          className
        )}
      >
        {emptyState ?? (
          <p className="font-[family-name:var(--font-body)] text-[var(--text-mid)]">
            Nothing here yet.
          </p>
        )}
      </div>
    );
  }

  return (
    <div
      data-slot="data-table"
      data-state="populated"
      className={cn(scopePaper && "paper", "w-full", className)}
    >
      {/* ===== Wide / mid: a real table (md and up). ===== */}
      <table className="hidden w-full border-collapse md:table">
        {caption ? (
          <caption
            className={cn(
              showCaption
                ? "mb-[var(--space-sm)] text-left font-[family-name:var(--font-body)] text-[var(--text-mid)]"
                : "sr-only"
            )}
          >
            {caption}
          </caption>
        ) : null}
        <thead>
          <tr className="border-b border-[var(--border-hairline)]">
            {columns.map((col) => {
              const isActive = activeSort?.key === col.key;
              return (
                <th
                  key={col.key}
                  scope="col"
                  style={col.width ? { width: col.width } : undefined}
                  aria-sort={
                    col.sortable
                      ? isActive
                        ? activeSort?.direction === "asc"
                          ? "ascending"
                          : "descending"
                        : "none"
                      : undefined
                  }
                  className={cn(
                    "select-none",
                    rowPadY,
                    cellPadX,
                    "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
                    "font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-mid)]",
                    col.headerClassName
                  )}
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      onClick={() => handleHeaderSort(col)}
                      className={cn(
                        "inline-flex items-center gap-[6px] uppercase",
                        "cursor-pointer text-inherit",
                        "transition-colors duration-[var(--duration-fast)] [transition-timing-function:var(--ease-out-quart)]",
                        "hover:text-[var(--text-hi)]",
                        "focus-visible:outline focus-visible:outline-[var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring-offset)]",
                        "w-full",
                        alignClass(col as DataTableColumn<unknown>)
                      )}
                    >
                      <span>{col.header}</span>
                      <SortGlyph active={isActive} direction={activeSort?.direction} />
                    </button>
                  ) : (
                    <span className={cn("flex", alignClass(col as DataTableColumn<unknown>))}>
                      {col.header}
                    </span>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sortedRows.map((row, index) => {
            const key = getRowKey(row, index);
            const tone = rowTone?.(row) ?? "default";
            const href = rowHref?.(row);

            const cells = columns.map((col) => (
              <td
                key={col.key}
                className={cn(
                  rowPadY,
                  cellPadX,
                  "align-middle font-[family-name:var(--font-body)] text-[length:var(--fs-body)]",
                  "leading-[1.4] text-[var(--text-hi)]",
                  numericCellClass(col.numeric),
                  col.numeric ? "text-right" : "text-left",
                  col.className
                )}
              >
                {col.cell(row)}
              </td>
            ));

            return (
              <tr
                key={key}
                data-tone={tone}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                onKeyDown={
                  onRowClick
                    ? (e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onRowClick(row);
                        }
                      }
                    : undefined
                }
                tabIndex={onRowClick && !href ? 0 : undefined}
                role={onRowClick && !href ? "button" : undefined}
                className={cn(
                  "row-tint border-b border-[var(--border-hairline)]",
                  interactive && "cursor-pointer",
                  // Flagged/alert rows carry a distinct weighted treatment (a
                  // coral hairline + faint tint), so a cluster reads as a run
                  // down the page even before the callout. Not "merely red text".
                  tone === "alert" &&
                    "border-l-2 border-l-[var(--ink-coral)] bg-[color-mix(in_oklch,var(--ink-coral)_7%,transparent)]"
                )}
              >
                {cells}
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* ===== Narrow (below md): card-per-row, NOT horizontal scroll. ===== */}
      <ul className="flex list-none flex-col gap-[var(--space-sm)] p-0 md:hidden">
        {sortedRows.map((row, index) => {
          const key = getRowKey(row, index);
          const tone = rowTone?.(row) ?? "default";
          const href = rowHref?.(row);

          const cardInner = (
            <>
              {/* Priority columns lead the card. */}
              <div className="flex flex-col gap-[2px]">
                {priorityColumns.map((col) => (
                  <div
                    key={col.key}
                    className={cn(
                      "font-[family-name:var(--font-body)] text-[var(--text-hi)]",
                      numericCellClass(col.numeric)
                    )}
                  >
                    {!col.hideLabelOnCard ? (
                      <span className="mr-[6px] font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]">
                        {col.header}
                      </span>
                    ) : null}
                    <span>{col.cell(row)}</span>
                  </div>
                ))}
              </div>

              {/* Remaining columns become labelled detail rows: every field keeps
                  its label so no data is hidden at 375px. */}
              {detailColumns.length > 0 ? (
                <dl className="m-0 flex flex-col gap-[4px] border-t border-[var(--border-hairline)] pt-[var(--space-sm)]">
                  {detailColumns.map((col) => (
                    <div key={col.key} className="flex items-baseline justify-between gap-[var(--space-sm)]">
                      <dt className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]">
                        {col.header}
                      </dt>
                      <dd
                        className={cn(
                          "m-0 text-right font-[family-name:var(--font-body)] text-[var(--text-mid)]",
                          numericCellClass(col.numeric)
                        )}
                      >
                        {col.cell(row)}
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </>
          );

          const cardClass = cn(
            "row-tint flex flex-col gap-[var(--space-sm)] rounded-[var(--r-md)]",
            "border border-[var(--border-hairline)] bg-[var(--ground)]",
            "p-[var(--space-md)]",
            tone === "alert" &&
              "border-[var(--ink-coral)] bg-[color-mix(in_oklch,var(--ink-coral)_8%,var(--paper))]",
            interactive && "cursor-pointer"
          );

          return (
            <li key={key}>
              {href ? (
                <Link href={href} className={cn(cardClass, "block no-underline")}>
                  {cardInner}
                </Link>
              ) : onRowClick ? (
                <button
                  type="button"
                  onClick={() => onRowClick(row)}
                  className={cn(cardClass, "w-full text-left")}
                >
                  {cardInner}
                </button>
              ) : (
                <div className={cardClass}>{cardInner}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

function SortGlyph({
  active,
  direction,
}: {
  active: boolean;
  direction?: SortDirection;
}) {
  if (!active) {
    return <ChevronsUpDown className="size-[13px] text-[var(--text-low)]" aria-hidden="true" />;
  }
  return direction === "asc" ? (
    <ArrowUp className="size-[13px] text-[var(--ink-marigold)]" aria-hidden="true" />
  ) : (
    <ArrowDown className="size-[13px] text-[var(--ink-marigold)]" aria-hidden="true" />
  );
}

/* The loading skeleton: paper-toned hairline placeholder rows. No shimmer; they
   are static placeholders that the real rows replace (the settle is the swap,
   the banned pulse-shimmer is avoided). */
function Skeleton<T>({
  columns,
  rows,
  rowPadY,
  cellPadX,
}: {
  columns: DataTableColumn<T>[];
  rows: number;
  rowPadY: string;
  cellPadX: string;
}) {
  return (
    <>
      {/* Wide skeleton table */}
      <table className="hidden w-full border-collapse md:table" aria-hidden="true">
        <thead>
          <tr className="border-b border-[var(--border-hairline)]">
            {columns.map((col) => (
              <th key={col.key} className={cn(rowPadY, cellPadX)}>
                <span className="block h-[10px] w-[60%] rounded-[var(--r-xs)] bg-[color-mix(in_oklch,var(--border-paper)_55%,transparent)]" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, r) => (
            <tr key={r} className="border-b border-[var(--border-hairline)]">
              {columns.map((col, c) => (
                <td key={col.key} className={cn(rowPadY, cellPadX)}>
                  <span
                    className="block h-[12px] rounded-[var(--r-xs)] bg-[color-mix(in_oklch,var(--border-paper)_45%,transparent)]"
                    style={{ width: `${c === 0 ? 80 : 40 + ((r + c) % 4) * 12}%` }}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Narrow skeleton cards */}
      <ul className="flex list-none flex-col gap-[var(--space-sm)] p-0 md:hidden" aria-hidden="true">
        {Array.from({ length: Math.min(rows, 4) }).map((_, r) => (
          <li
            key={r}
            className="flex flex-col gap-[var(--space-sm)] rounded-[var(--r-md)] border border-[var(--border-hairline)] bg-[var(--ground)] p-[var(--space-md)]"
          >
            <span className="block h-[14px] w-[70%] rounded-[var(--r-xs)] bg-[color-mix(in_oklch,var(--border-paper)_50%,transparent)]" />
            <span className="block h-[10px] w-[45%] rounded-[var(--r-xs)] bg-[color-mix(in_oklch,var(--border-paper)_40%,transparent)]" />
          </li>
        ))}
      </ul>
    </>
  );
}

export { DataTable };
export type { DataTableColumn, DataTableProps, SortDirection, SortValue, CellAlign };
