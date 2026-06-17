// app/pressings/[slug]/_components/RaritySheet.tsx
//
// THE RARITY SHEET (briefs/pressing-detail.md §5 "The rarity sheet", the honest artifact;
// DESIGN.md Plain-truth principle). A precise, legible per-pressing table rendered as a
// PAPER-STOCK printed insert (the one deliberate paper exception on this dim page, brief
// Design Direction): the warm-paper newsprint stock, espresso text, the same inks and the
// same teal printed on, ink-hairline rules. It reads like a release sheet / rarity card
// slipped into the jacket.
//
// HONESTY (the hard rule): each trait category lists every value with its REAL occurrence
// count and percentage across the run, and the counts in each category SUM TO THE RUN SIZE,
// shown explicitly in a per-category total row that equals the run (e.g. 300). The data is
// the seed's raritySheet; the generative gallery is built from the same distribution, so the
// sheet and the art agree. Scarce values (the teal overprint pass, the foil run-out) are
// visibly marked rare. Never a decorative "rarity score" with no breakdown.
//
// TYPOGRAPHY: counts and percentages are the label's numbers, Spectral tabular figures,
// NEVER mono. The category names use the Label face.
//
// RESPONSIVE (brief §9, client follow-up #3): the table reflows to stacked labeled rows at
// narrow widths with no horizontal scroll and no clipped columns; figures keep their labels.
//
// Server component. The paper scope is the `.paper` wrapper, which flips the token values to
// the paper stock (app/globals.css) and shifts the focus ring to espresso for contrast.

import * as React from "react";
import { cn } from "@/lib/utils";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import type { Pressing, RarityTrait } from "@/lib/data/types";
import { formatPercent } from "./format";

interface TraitGroup {
  category: string;
  values: RarityTrait[];
  total: number;
}

/** Group the flat rarity sheet by trait category, preserving sheet order. */
function groupByCategory(sheet: RarityTrait[]): TraitGroup[] {
  const order: string[] = [];
  const map = new Map<string, RarityTrait[]>();
  for (const row of sheet) {
    if (!map.has(row.traitCategory)) {
      map.set(row.traitCategory, []);
      order.push(row.traitCategory);
    }
    map.get(row.traitCategory)!.push(row);
  }
  return order.map((category) => {
    const values = map.get(category)!;
    return {
      category,
      values,
      total: values.reduce((sum, v) => sum + v.count, 0),
    };
  });
}

// One trait row inside a category: value name, scarce mark, count, percentage. It reads
// as a table row on wide screens and a labeled stacked block at narrow widths.
function TraitRow({
  trait,
  runSize,
}: {
  trait: RarityTrait;
  runSize: number;
}) {
  const isTeal = /teal/i.test(trait.traitValue);
  return (
    <div
      className={cn(
        // Narrow: a single column (value on its own row, then count + share inline on
        // the next row, each keeping its own mini-label). Wide: a 3-track table row,
        // value left, count and share right-aligned. No horizontal scroll, ever.
        "flex flex-col gap-1 py-[var(--space-sm)]",
        "border-b border-[var(--border-paper)] last:border-b-0",
        "sm:grid sm:grid-cols-[minmax(0,1fr)_5.5rem_4.5rem] sm:items-baseline sm:gap-x-[var(--space-md)] sm:gap-y-0",
      )}
    >
      {/* Value name + the rare mark (word + mark, never color alone). */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-on-paper)]">
          {trait.traitValue}
        </span>
        {trait.isScarce && (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-[var(--r-xs)] border px-1.5 py-0.5",
              "font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase leading-none tracking-[var(--ls-label)]",
              isTeal
                ? "border-[oklch(0.5_0.09_190)] text-[oklch(0.42_0.09_190)]"
                : "border-[oklch(0.55_0.16_45)] text-[oklch(0.45_0.16_45)]",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "size-1.5 rounded-[var(--r-full)]",
                isTeal ? "bg-[oklch(0.5_0.09_190)]" : "bg-[oklch(0.55_0.16_45)]",
              )}
            />
            Rare
          </span>
        )}
      </div>

      {/* Narrow: count + share inline on row 2. Wide: each is its own right-aligned cell. */}
      <div className="flex items-baseline gap-x-[var(--space-lg)] gap-y-1 tabular-nums sm:contents">
        <span className="flex items-baseline gap-1.5 sm:justify-end">
          <span className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-on-paper-mid)] sm:hidden">
            Copies
          </span>
          <span className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-on-paper)]">
            {trait.count}
            <span className="text-[var(--text-on-paper-mid)]"> of {runSize}</span>
          </span>
        </span>
        <span className="flex items-baseline gap-1.5 sm:justify-end">
          <span className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-on-paper-mid)] sm:hidden">
            Share
          </span>
          <span className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-on-paper-mid)]">
            {formatPercent(trait.percentOfRun)}
          </span>
        </span>
      </div>
    </div>
  );
}

function CategoryBlock({
  group,
  runSize,
}: {
  group: TraitGroup;
  runSize: number;
}) {
  const reconciles = group.total === runSize;
  return (
    <div className="flex flex-col">
      {/* Category head + the column heads (wide only). */}
      <div className="mb-1 flex items-baseline justify-between gap-2 border-b-2 border-[var(--text-on-paper)] pb-1">
        <h3 className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-on-paper)]">
          {group.category}
        </h3>
        <div className="hidden items-baseline gap-[var(--space-md)] sm:flex">
          <span className="w-[5.5rem] text-right font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-on-paper-mid)]">
            Copies
          </span>
          <span className="w-[4.5rem] text-right font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-on-paper-mid)]">
            Share
          </span>
        </div>
      </div>

      <div className="flex flex-col">
        {group.values.map((trait) => (
          <TraitRow key={`${group.category}-${trait.traitValue}`} trait={trait} runSize={runSize} />
        ))}
      </div>

      {/* The per-category total: the counts sum to the run, shown explicitly. */}
      <div className="mt-1 flex items-baseline justify-between gap-2 border-t-2 border-[var(--text-on-paper)] pt-1.5 tabular-nums">
        <span className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-on-paper)]">
          Every copy accounted for
        </span>
        <span className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-on-paper)]">
          {group.total}
          <span className="text-[var(--text-on-paper-mid)]"> of {runSize}</span>
          {reconciles ? "" : " (check)"}
        </span>
      </div>
    </div>
  );
}

export function RaritySheet({ pressing }: { pressing: Pressing }) {
  const groups = groupByCategory(pressing.raritySheet);

  return (
    <Section aria-labelledby="rarity-heading" className="border-t border-[var(--border-hairline)]">
      <Container width="wide" className="flex flex-col gap-[var(--space-lg)]">
        {/* The section intro sits on the dim page (not in the insert). */}
        <div className="flex flex-col gap-[var(--space-sm)]">
          <p className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)] text-[var(--ink-marigold)]">
            The rarity sheet
          </p>
          <h2
            id="rarity-heading"
            className={cn(
              "font-[family-name:var(--font-display)] font-bold",
              "text-[length:var(--fs-headline)] leading-[var(--lh-headline)] tracking-[var(--ls-headline)]",
              "text-[var(--text-hi)]",
            )}
          >
            How rare is your copy, exactly.
          </h2>
          <p className="max-w-[68ch] font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
            No score, no guesswork. Every count below adds up to the {pressing.runSize}{" "}
            copies in this run, and the generator prints exactly these numbers. This is the
            release sheet, slipped into the jacket.
          </p>
        </div>

        {/* The paper-stock printed insert. The .paper scope flips the tokens to the warm
            paper stock; the inks and teal still print on it. Soft-square, paper card. */}
        <div
          data-theme="paper"
          className={cn(
            "paper relative overflow-hidden rounded-[var(--r-lg)]",
            "border border-[var(--border-paper)] bg-[var(--paper)]",
            "shadow-[var(--shadow-paper-card)]",
            "p-[clamp(20px,3vw,40px)]",
          )}
        >
          {/* The paper carries its own warm grain so the stock reads as printed newsprint. */}
          <span aria-hidden="true" className="grain-overlay" style={{ opacity: 0.05 }} />

          <div className="relative grid gap-[var(--space-xl)] sm:grid-cols-2">
            {groups.map((group) => (
              <CategoryBlock key={group.category} group={group} runSize={pressing.runSize} />
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
}

export default RaritySheet;
