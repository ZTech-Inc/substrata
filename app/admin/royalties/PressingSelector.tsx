"use client";

// app/admin/royalties/PressingSelector.tsx
//
// Drives which pressing's recipient ledger is shown. On wide screens it is a
// left rail (a compact list of pressings, each with its title, artist, and a
// quiet owed indicator so Naomi sees at a glance which pressings owe money). On
// narrow (~375px) it collapses to a native <select> so there is no horizontal
// scroll and the selected pressing's context stays visible above the editor.
//
// The owed indicator is reinforcement, never colour-alone: an owed pressing
// shows the owed ETH figure as a word + number, not just a coloured dot.

import * as React from "react";
import { fmtEth, type PressingRoyalty } from "./types";
import type { Payout } from "@/lib/data/types";

interface PressingSelectorProps {
  pressings: PressingRoyalty[];
  selectedId: string;
  onSelect: (pressingId: string) => void;
  settledPayouts: Record<string, Payout>;
}

/** Owed-now for a pressing, after subtracting any payout settled this session. */
function liveOwed(pr: PressingRoyalty, settled: Record<string, Payout>): number {
  let owed = pr.split.owedNowEth;
  for (const r of pr.split.recipients) {
    const s = settled[`${pr.pressingId}:${r.id}`];
    if (s) owed = Math.max(0, owed - s.amountEth);
  }
  return Math.round(owed * 100) / 100;
}

export function PressingSelector({
  pressings,
  selectedId,
  onSelect,
  settledPayouts,
}: PressingSelectorProps) {
  return (
    <div className="paper min-w-0">
      {/* Narrow: a labelled native select. */}
      <div className="lg:hidden">
        <label
          htmlFor="pressing-select"
          className="mb-[var(--space-xs)] block font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-mid)]"
        >
          Pressing
        </label>
        <div className="relative">
          <select
            id="pressing-select"
            value={selectedId}
            onChange={(e) => onSelect(e.target.value)}
            className="field-focus w-full appearance-none rounded-[var(--r-sm)] border border-[var(--border-hairline)] bg-[var(--surface-1)] px-[14px] py-[11px] pr-[40px] font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-hi)]"
          >
            {pressings.map((pr) => {
              const owed = liveOwed(pr, settledPayouts);
              const noSplit = pr.split.recipients.length === 0;
              return (
                <option key={pr.pressingId} value={pr.pressingId}>
                  {pr.title}
                  {noSplit ? " (no split yet)" : owed > 0 ? ` (${fmtEth(owed)} ETH owed)` : " (paid up)"}
                </option>
              );
            })}
          </select>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-[14px] top-1/2 -translate-y-1/2 text-[var(--text-low)]"
          >
            ▾
          </span>
        </div>
      </div>

      {/* Wide: a left rail of pressings. */}
      <div
        className="hidden lg:block"
        role="tablist"
        aria-label="Choose a pressing"
        aria-orientation="vertical"
      >
        <p className="mb-[var(--space-sm)] font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-mid)]">
          Pressings
        </p>
        <ul className="m-0 flex list-none flex-col gap-[2px] p-0">
          {pressings.map((pr) => {
            const owed = liveOwed(pr, settledPayouts);
            const noSplit = pr.split.recipients.length === 0;
            const active = pr.pressingId === selectedId;
            return (
              <li key={pr.pressingId}>
                <button
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelect(pr.pressingId)}
                  className={[
                    "row-tint group flex w-full items-start gap-[var(--space-sm)] rounded-[var(--r-sm)]",
                    "px-[var(--space-sm)] py-[var(--space-sm)] text-left",
                    "border-l-2",
                    active
                      ? "border-l-[var(--ink-marigold)] bg-[color-mix(in_oklch,var(--ink-marigold)_9%,transparent)]"
                      : "border-l-transparent",
                  ].join(" ")}
                >
                  <span className="flex min-w-0 flex-1 flex-col gap-[1px]">
                    <span
                      className={[
                        "truncate font-[family-name:var(--font-body)] text-[length:var(--fs-body)] font-semibold leading-[1.3]",
                        active ? "text-[var(--text-hi)]" : "text-[var(--text-hi)]",
                      ].join(" ")}
                    >
                      {pr.title}
                    </span>
                    <span className="truncate font-[family-name:var(--font-body)] text-[0.8125rem] leading-[1.3] text-[var(--text-mid)]">
                      {pr.artist}
                    </span>
                  </span>

                  {/* Owed indicator: a number + word, reinforcement not colour-alone. */}
                  <span className="flex shrink-0 flex-col items-end gap-[1px] pt-[1px]">
                    {noSplit ? (
                      <span className="font-[family-name:var(--font-display)] text-[0.68rem] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]">
                        No split
                      </span>
                    ) : owed > 0 ? (
                      <>
                        <span className="font-[family-name:var(--font-body)] text-[0.875rem] font-semibold leading-none text-[var(--text-hi)] [font-variant-numeric:tabular-nums_lining]">
                          {fmtEth(owed)}
                        </span>
                        <span className="font-[family-name:var(--font-display)] text-[0.62rem] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--ink-overprint)]">
                          owed
                        </span>
                      </>
                    ) : (
                      <span className="font-[family-name:var(--font-display)] text-[0.62rem] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]">
                        Paid up
                      </span>
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
