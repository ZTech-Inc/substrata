"use client";

import * as React from "react";
import { Check, Plus, Sparkle, CircleCheck, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PaperCard } from "@/components/admin/PaperCard";
import {
  type RarityRow,
  groupRarity,
  pctOfRun,
  formatPct,
  allCategoriesSum,
} from "./collection-view";

/*
  RarityEditor: the centerpiece editable rarity sheet (briefs/admin-collections.md §5b.2).

  A per-pressing table of trait categories. Each category groups its trait values
  with an editable COUNT cell and a computed PERCENTAGE cell (Spectral tabular
  figures, never mono). A live "sums to 300 of 300" affirmation reads teal when a
  category and the whole sheet add up to the run, or coral with a plain "adjust 5"
  fix when they do not. Scarce traits are marked. Editing a count is INLINE in the
  table (idle -> editing -> dirty), never a modal; "Save changes" activates when
  dirty, runs the marigold-dim pending state, then settles with a stamp + "Saved".

  Responsive: at 375px the dense table becomes a per-category stack of labelled
  cards (NOT a hidden horizontal scroll), so every count and percentage stays
  legible cell by cell (the fidelity floor).
*/

type FormPhase = "idle" | "dirty" | "saving" | "saved" | "error";

export function RarityEditor({
  rows,
  runSize,
  onChange,
}: {
  rows: RarityRow[];
  runSize: number;
  onChange: (rows: RarityRow[]) => void;
}) {
  const [phase, setPhase] = React.useState<FormPhase>("idle");
  const [savedAt, setSavedAt] = React.useState<Date | null>(null);
  const [errorRowId, setErrorRowId] = React.useState<string | null>(null);
  const saveTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(
    () => () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    },
    []
  );

  const categories = React.useMemo(() => groupRarity(rows, runSize), [rows, runSize]);
  const allSum = allCategoriesSum(categories);

  // Commit a single count edit into the working copy and recompute its percent.
  const commitCount = (rowId: string, nextCount: number, invalid: boolean) => {
    if (invalid) {
      setErrorRowId(rowId);
      setPhase("error");
      return;
    }
    setErrorRowId((prev) => (prev === rowId ? null : prev));
    const next = rows.map((r) =>
      r.rowId === rowId
        ? { ...r, count: nextCount, percentOfRun: pctOfRun(nextCount, runSize) }
        : r
    );
    onChange(next);
    setPhase("dirty");
    setSavedAt(null);
  };

  const handleSave = () => {
    if (phase !== "dirty") return;
    setPhase("saving");
    if (saveTimer.current) clearTimeout(saveTimer.current);
    // The marigold-dim pending beat, then the stamp + "Saved" settle.
    saveTimer.current = setTimeout(() => {
      setPhase("saved");
      setSavedAt(new Date());
    }, 850);
  };

  return (
    <PaperCard as="div" aria-labelledby="rarity-heading">
      <header className="flex flex-col gap-[var(--space-sm)] sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col gap-[2px]">
          <p className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-mid)]">
            The proof sheet
          </p>
          <h2
            id="rarity-heading"
            className="font-[family-name:var(--font-body)] text-[length:var(--fs-title)] font-semibold text-[var(--text-hi)]"
          >
            Rarity sheet
          </h2>
          <p className="font-[family-name:var(--font-body)] text-[0.95rem] text-[var(--text-mid)]">
            Every category&apos;s counts add up to the run of {runSize}. Click a count to edit it.
          </p>
        </div>

        <SaveControl
          phase={phase}
          savedAt={savedAt}
          onSave={handleSave}
        />
      </header>

      {/* The overall affirmation: teal when the whole sheet sums, coral when off. */}
      <OverallAffirmation categories={categories} runSize={runSize} allSum={allSum} />

      {rows.length === 0 ? (
        <RarityEmpty />
      ) : (
        <div className="mt-[var(--space-md)] flex flex-col gap-[var(--space-lg)]">
          {categories.map((cat) => (
            <CategoryBlock
              key={cat.category}
              category={cat.category}
              rows={cat.rows}
              total={cat.total}
              sums={cat.sums}
              runSize={runSize}
              errorRowId={errorRowId}
              onCommit={commitCount}
            />
          ))}

          <div>
            <Button variant="ghost" size="sm" disabled aria-disabled>
              <Plus className="size-4" aria-hidden="true" />
              Add a trait category
            </Button>
          </div>
        </div>
      )}
    </PaperCard>
  );
}

/* -------------------------------------------------------------------------- */
/* Save control (the form lifecycle: idle / dirty / saving / saved / error)   */
/* -------------------------------------------------------------------------- */

function SaveControl({
  phase,
  savedAt,
  onSave,
}: {
  phase: FormPhase;
  savedAt: Date | null;
  onSave: () => void;
}) {
  return (
    <div className="flex flex-none items-center gap-[var(--space-sm)]">
      {phase === "saved" && savedAt ? (
        <span className="inline-flex items-center gap-[6px] font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--teal-verified)]">
          <Check className="size-4" aria-hidden="true" strokeWidth={2.5} />
          Saved {relativeSaved(savedAt)}
        </span>
      ) : phase === "idle" ? (
        <span className="font-[family-name:var(--font-body)] text-[0.9rem] text-[var(--text-low)]">
          All changes saved
        </span>
      ) : phase === "error" ? (
        <span className="font-[family-name:var(--font-body)] text-[0.9rem] text-[var(--ink-coral)]">
          Fix the highlighted count
        </span>
      ) : null}

      <Button
        variant="ink"
        size="sm"
               onClick={onSave}
        disabled={phase !== "dirty"}
        aria-disabled={phase !== "dirty"}
        // Pending (saving) is the marigold-dim state, visually distinct from disabled.
        className={
          phase === "saving"
            ? "!bg-[var(--ink-marigold-dim)] !text-[var(--ground)] !opacity-100"
            : undefined
        }
      >
        {phase === "saving" ? "Saving" : "Save changes"}
      </Button>
    </div>
  );
}

function relativeSaved(d: Date): string {
  const secs = Math.round((Date.now() - d.getTime()) / 1000);
  if (secs < 5) return "just now";
  if (secs < 60) return `${secs}s ago`;
  const mins = Math.round(secs / 60);
  return `${mins}m ago`;
}

/* -------------------------------------------------------------------------- */
/* Overall affirmation                                                        */
/* -------------------------------------------------------------------------- */

function OverallAffirmation({
  categories,
  runSize,
  allSum,
}: {
  categories: ReturnType<typeof groupRarity>;
  runSize: number;
  allSum: boolean;
}) {
  // The first off-by category drives the plain "adjust N" guidance.
  const offCat = categories.find((c) => !c.sums);
  const delta = offCat ? offCat.total - runSize : 0;

  return (
    <div
      className={[
        "mt-[var(--space-md)] flex items-start gap-[var(--space-xs)] rounded-[var(--r-sm)] border px-[var(--space-sm)] py-[10px]",
        allSum
          ? "border-[color-mix(in_oklch,var(--teal-verified)_55%,transparent)] bg-[color-mix(in_oklch,var(--teal-verified)_12%,transparent)]"
          : "border-[color-mix(in_oklch,var(--ink-coral)_55%,transparent)] bg-[color-mix(in_oklch,var(--ink-coral)_10%,transparent)]",
      ].join(" ")}
      role="status"
      aria-live="polite"
    >
      {allSum ? (
        <CircleCheck className="mt-[1px] size-[18px] flex-none text-[var(--teal-verified)]" aria-hidden="true" />
      ) : (
        <TriangleAlert className="mt-[1px] size-[18px] flex-none text-[var(--ink-coral)]" aria-hidden="true" />
      )}
      <p className="font-[family-name:var(--font-body)] text-[0.95rem] leading-[1.5] text-[var(--text-hi)] [font-variant-numeric:tabular-nums_lining]">
        {allSum ? (
          <>Counts sum to the run, {runSize} of {runSize}.</>
        ) : offCat ? (
          <>
            {offCat.category} counts add up to {offCat.total}. The run is {runSize}.{" "}
            {delta > 0
              ? `Take ${delta} off so they match.`
              : `Add ${Math.abs(delta)} so they match.`}
          </>
        ) : (
          <>The counts do not add up to the run of {runSize} yet.</>
        )}
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Category block: a table (md+) / card-per-row stack (narrow)                */
/* -------------------------------------------------------------------------- */

function CategoryBlock({
  category,
  rows,
  total,
  sums,
  runSize,
  errorRowId,
  onCommit,
}: {
  category: string;
  rows: RarityRow[];
  total: number;
  sums: boolean;
  runSize: number;
  errorRowId: string | null;
  onCommit: (rowId: string, count: number, invalid: boolean) => void;
}) {
  return (
    <div className="flex flex-col gap-[var(--space-xs)]">
      <div className="flex items-baseline justify-between gap-[var(--space-sm)]">
        <h3 className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-mid)]">
          {category}
        </h3>
        <span
          className={[
            "inline-flex items-center gap-[5px] font-[family-name:var(--font-body)] text-[0.85rem] font-semibold [font-variant-numeric:tabular-nums_lining]",
            sums ? "text-[var(--teal-verified)]" : "text-[var(--ink-coral)]",
          ].join(" ")}
        >
          {sums ? (
            <Check className="size-[14px]" aria-hidden="true" strokeWidth={2.5} />
          ) : (
            <TriangleAlert className="size-[14px]" aria-hidden="true" />
          )}
          {total} of {runSize}
        </span>
      </div>

      {/* ===== md+ : a real table ===== */}
      <table className="hidden w-full border-collapse md:table">
        <thead>
          <tr className="border-b border-[var(--border-hairline)]">
            <th
              scope="col"
              className="px-[10px] py-[8px] text-left font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]"
            >
              Trait
            </th>
            <th
              scope="col"
              className="w-[120px] px-[10px] py-[8px] text-right font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]"
            >
              Count
            </th>
            <th
              scope="col"
              className="w-[100px] px-[10px] py-[8px] text-right font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]"
            >
              Of run
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.rowId}
              className="row-tint border-b border-[var(--border-hairline)] last:border-b-0"
            >
              <td className="px-[10px] py-[8px] align-middle">
                <TraitName value={row.traitValue} scarce={row.isScarce} />
              </td>
              <td className="px-[10px] py-[8px] text-right align-middle">
                <CountCell
                  rowId={row.rowId}
                  value={row.count}
                  runSize={runSize}
                  hasError={errorRowId === row.rowId}
                  onCommit={onCommit}
                />
              </td>
              <td className="px-[10px] py-[8px] text-right align-middle font-[family-name:var(--font-body)] text-[var(--text-mid)] [font-variant-numeric:tabular-nums_lining]">
                {formatPct(row.percentOfRun)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* ===== narrow : per-trait labelled cards (no hidden scroll) ===== */}
      <ul className="flex list-none flex-col gap-[var(--space-xs)] p-0 md:hidden">
        {rows.map((row) => (
          <li
            key={row.rowId}
            className="flex flex-col gap-[var(--space-xs)] rounded-[var(--r-sm)] border border-[var(--border-hairline)] bg-[color-mix(in_oklch,var(--border-paper)_14%,var(--paper))] p-[var(--space-sm)]"
          >
            <TraitName value={row.traitValue} scarce={row.isScarce} />
            <div className="flex items-center justify-between gap-[var(--space-sm)]">
              <div className="flex items-center gap-[var(--space-xs)]">
                <span className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]">
                  Count
                </span>
                <CountCell
                  rowId={row.rowId}
                  value={row.count}
                  runSize={runSize}
                  hasError={errorRowId === row.rowId}
                  onCommit={onCommit}
                />
              </div>
              <span className="font-[family-name:var(--font-body)] text-[var(--text-mid)] [font-variant-numeric:tabular-nums_lining]">
                <span className="mr-[6px] font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]">
                  Of run
                </span>
                {formatPct(row.percentOfRun)}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Trait name (+ the scarce mark)                                             */
/* -------------------------------------------------------------------------- */

function TraitName({ value, scarce }: { value: string; scarce?: boolean }) {
  return (
    <span className="inline-flex items-center gap-[8px] font-[family-name:var(--font-body)] text-[var(--text-hi)]">
      {value}
      {scarce ? (
        <span className="inline-flex items-center gap-[4px] rounded-[var(--r-xs)] border border-[color-mix(in_oklch,var(--ink-marigold)_55%,transparent)] bg-[color-mix(in_oklch,var(--ink-marigold)_14%,transparent)] px-[6px] py-[1px] font-[family-name:var(--font-display)] text-[0.66rem] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-on-paper)]">
          <Sparkle className="size-[11px] text-[var(--ink-overprint)]" aria-hidden="true" />
          Scarce
        </span>
      ) : null}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Count cell: idle (button) -> editing (number input)                        */
/* -------------------------------------------------------------------------- */

function CountCell({
  rowId,
  value,
  runSize,
  hasError,
  onCommit,
}: {
  rowId: string;
  value: number;
  runSize: number;
  hasError: boolean;
  onCommit: (rowId: string, count: number, invalid: boolean) => void;
}) {
  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(String(value));
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Enter edit mode seeded from the live value (no effect-sync needed: the input
  // is only mounted while editing, and the value cannot change underneath it
  // since this cell owns the only edit path for its row).
  const startEditing = () => {
    setDraft(String(value));
    setEditing(true);
  };

  // Select the field contents once it mounts in edit mode (a DOM side-effect).
  React.useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  const commit = () => {
    const parsed = Number(draft);
    const invalid = draft.trim() === "" || !Number.isInteger(parsed) || parsed < 0 || parsed > runSize;
    onCommit(rowId, invalid ? value : parsed, invalid);
    if (!invalid) setEditing(false);
  };

  const cancel = () => {
    setDraft(String(value));
    setEditing(false);
  };

  if (editing) {
    return (
      <span className="inline-flex flex-col items-end gap-[2px]">
        <input
          ref={inputRef}
          type="number"
          inputMode="numeric"
          min={0}
          max={runSize}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              commit();
            } else if (e.key === "Escape") {
              e.preventDefault();
              cancel();
            }
          }}
          aria-label="Trait count"
          aria-invalid={hasError || undefined}
          className={[
            "field-focus w-[88px] rounded-[var(--r-sm)] border bg-[var(--ground)] px-[10px] py-[6px] text-right",
            "font-[family-name:var(--font-body)] text-[var(--text-hi)] [font-variant-numeric:tabular-nums_lining]",
            hasError ? "border-[var(--ink-coral)]" : "border-[var(--ink-marigold)]",
          ].join(" ")}
        />
        {hasError ? (
          <span className="font-[family-name:var(--font-body)] text-[0.78rem] text-[var(--ink-coral)]">
            0 to {runSize}
          </span>
        ) : null}
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={startEditing}
      aria-label={`Edit count, currently ${value}`}
      className={[
        "press-weight inline-flex min-w-[64px] items-center justify-end gap-[6px] rounded-[var(--r-sm)] border border-transparent px-[10px] py-[6px]",
        "font-[family-name:var(--font-body)] font-medium text-[var(--text-hi)] [font-variant-numeric:tabular-nums_lining]",
        "transition-colors duration-[var(--duration-fast)] [transition-timing-function:var(--ease-out-quart)]",
        "hover:border-[var(--border-hairline)] hover:bg-[color-mix(in_oklch,var(--ink-marigold)_8%,transparent)]",
        hasError ? "border-[var(--ink-coral)]" : "",
      ].join(" ")}
    >
      {value}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* Empty rarity sheet (a brand-new collection)                                */
/* -------------------------------------------------------------------------- */

function RarityEmpty() {
  return (
    <div className="mt-[var(--space-md)] flex flex-col items-start gap-[var(--space-sm)] rounded-[var(--r-md)] border border-dashed border-[var(--border-hairline)] p-[var(--space-lg)]">
      <p className="font-[family-name:var(--font-body)] text-[var(--text-mid)]">
        Add your first trait category. Palette is a good place to start.
      </p>
      <Button variant="ink" size="sm" type="button">
        <Plus className="size-4" aria-hidden="true" />
        Add a trait category
      </Button>
    </div>
  );
}
