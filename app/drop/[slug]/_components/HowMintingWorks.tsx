// app/drop/[slug]/_components/HowMintingWorks.tsx
//
// The "How minting works" disclosure (briefs/drop.md §5, §7, §8): a short, plain,
// inline collapsible (NEVER a modal) in Naomi's register, the "a vending machine that
// pays the band" voice. No Solidity, no jargon. Two to three plain sentences that the
// digital edition is the record's numbered twin, that minting it is like getting your
// copy individually numbered, and that the blockchain is just the ledger that keeps the
// number honest and pays the band when it resells.
//
// It uses the project's CSS grid-template-rows disclosure recipe (.disclosure-panel in
// app/globals.css), the one allowed non-transform collapsible, with prefers-reduced-
// motion honored (snaps open instantly). The chevron rotates via transform.
//
// "use client" for the open/close state only. No em dashes.

"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function HowMintingWorks() {
  const [open, setOpen] = React.useState(false);
  const panelId = React.useId();

  return (
    <div className="rounded-[var(--r-md)] border border-[var(--border-hairline)] bg-[var(--surface-1)]">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "press-weight flex w-full items-center justify-between gap-3 rounded-[var(--r-md)]",
          "px-[var(--space-lg)] py-[var(--space-md)] text-left",
        )}
      >
        <span className="font-[family-name:var(--font-display)] text-[length:var(--fs-title)] font-bold leading-[var(--lh-title)] text-[var(--text-hi)]">
          How minting works
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-5 flex-none text-[var(--ink-marigold)] transition-transform duration-[var(--duration-base)] [transition-timing-function:var(--ease-tonearm)]",
            open && "rotate-180",
          )}
        />
      </button>

      <div id={panelId} className={cn("disclosure-panel", open && "open")} data-open={open}>
        <div className="disclosure-inner">
          <div className="flex flex-col gap-[var(--space-sm)] px-[var(--space-lg)] pb-[var(--space-lg)] font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
            <p>
              The digital edition is the numbered twin of your record. Minting it is like
              getting your copy individually numbered at the press, the same number on the
              obi strip, kept where nobody can fake it.
            </p>
            <p>
              The blockchain is just the ledger that keeps the number honest. It is also
              what pays the band: when this copy resells later, the royalty routes to the
              estate automatically. Think of it as a vending machine that pays the band.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HowMintingWorks;
