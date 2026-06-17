// app/drop/[slug]/_components/SupplyReadout.tsx
//
// The live supply readout: minted of total, remaining, and price, stated PLAINLY and
// warmly before any action (briefs/drop.md §5, §6, §8). This is the honest read Marcus
// asked for: "mint flows that hide total supply and price" are the frustration this
// answers. The numbers are the LABEL'S numbers, set in Spectral with tabular figures,
// NEVER monospace (DESIGN.md Mono-Is-On-Chain-Only Rule).
//
// On a successful mint the remaining count ticks DOWN by the minted quantity (the
// press operator's counter clicking the run count down). The count is passed in
// already-adjusted by the console; Phase 4.5 attaches the mechanical count roll via
// the data-motion hook, this ships the correct settled figure with no motion.
//
// Sold out collapses to "Sold out, 300 of 300 pressed." with no hype, no sad face.
//
// Prop-driven; no client hooks (a plain presentational component). No em dashes.

import * as React from "react";
import { cn } from "@/lib/utils";
import { formatEth, formatUsd, formatMatic } from "./drop-format";

export interface SupplyReadoutProps {
  runSize: number;
  /** Remaining AFTER any successful mint this session (the console adjusts this). */
  remaining: number;
  priceEth: number;
  /** True when the drop is sold out. */
  soldOut: boolean;
}

function Figure({
  label,
  children,
  emphasis = false,
}: {
  label: string;
  children: React.ReactNode;
  emphasis?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)] text-[var(--text-low)]">
        {label}
      </dt>
      <dd
        className={cn(
          "font-[family-name:var(--font-body)] tabular-nums text-[var(--text-hi)]",
          emphasis
            ? "text-[length:var(--fs-headline)] font-semibold leading-[var(--lh-headline)]"
            : "text-[length:var(--fs-title)] leading-[var(--lh-title)]",
        )}
      >
        {children}
      </dd>
    </div>
  );
}

export function SupplyReadout({ runSize, remaining, priceEth, soldOut }: SupplyReadoutProps) {
  const minted = runSize - remaining;

  return (
    <section aria-label="Supply and price" className="flex flex-col gap-[var(--space-md)]">
      {/* The plain spoken supply sentence, the honest read up top. */}
      <p
        aria-live="polite"
        className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]"
      >
        {soldOut ? (
          <>
            <span className="font-semibold text-[var(--text-hi)]">Sold out.</span>{" "}
            {`Every one of the ${runSize} copies is pressed.`}
          </>
        ) : (
          <>
            <span className="tabular-nums font-semibold text-[var(--text-hi)]">
              {minted} of {runSize}
            </span>{" "}
            pressed,{" "}
            <span className="tabular-nums font-semibold text-[var(--text-hi)]">
              {remaining}
            </span>{" "}
            left at{" "}
            <span className="tabular-nums font-semibold text-[var(--text-hi)]">
              {formatEth(priceEth)}
            </span>
            .
          </>
        )}
      </p>

      {/* The structured figures. data-motion lets Phase 4.5 roll the remaining count. */}
      <dl
        data-motion="supply-figures"
        className={cn(
          "grid grid-cols-2 gap-x-[var(--space-lg)] gap-y-[var(--space-md)] sm:grid-cols-3",
          "border-y border-[var(--border-hairline)] py-[var(--space-md)]",
        )}
      >
        <Figure label="Remaining" emphasis>
          <span data-motion="remaining-count">{soldOut ? 0 : remaining}</span>{" "}
          <span className="text-[length:var(--fs-body)] font-normal text-[var(--text-low)]">
            of {runSize}
          </span>
        </Figure>
        <Figure label="Minted">{minted}</Figure>
        <Figure label="Mint price">
          {formatEth(priceEth)}
          <span className="ml-1.5 text-[length:var(--fs-body)] font-normal text-[var(--text-mid)]">
            {formatUsd(priceEth)}
          </span>
        </Figure>
      </dl>

      {/* The Polygon-native MATIC companion, plain, USD stays the anchor above. */}
      <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-low)]">
        Priced on Polygon, about {formatMatic(priceEth)} per copy.
      </p>
    </section>
  );
}

export default SupplyReadout;
