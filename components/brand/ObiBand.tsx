// components/brand/ObiBand.tsx
//
// ObiBand: the foil-numbered obi strip (imagery-plan.md §4c). The Japanese-style
// spine band that wraps a serious reissue jacket, here carrying the foil-stamped
// edition number and the catalog code. SVG/CSS only: a warm metallic sheen built
// from layered gradients WITHIN the ink palette (marigold / coral / overprint),
// never an iridescent or holographic gradient (a hard brand reject). Coral is the
// obi red.
//
// Used across the hero sleeve's lower third (and reusable on the verify obi). It
// is a printed object, so it sits flat with an ink hairline, no glow, no float.
//
// Prop-driven; consumes no seed data. The number is the label's number (Spectral
// tabular figures), NOT mono, per the Mono-Is-On-Chain-Only Rule.

import * as React from "react";
import { cn } from "@/lib/utils";

export interface ObiBandProps {
  /** The pressing/catalog code, e.g. "STX-BT300". Short, uppercase, the Label face. */
  code: string;
  /** The edition number within the run, e.g. 44. Rendered zero-padded as 044. */
  editionNumber: number;
  /** The run size, e.g. 300. */
  runSize: number;
  /** A short obi line, e.g. "Heavyweight reissue / foil-numbered obi". */
  tagline?: string;
  className?: string;
}

function pad3(n: number): string {
  return String(n).padStart(3, "0");
}

export function ObiBand({
  code,
  editionNumber,
  runSize,
  tagline = "Heavyweight reissue, foil-numbered obi",
  className,
}: ObiBandProps) {
  return (
    <div
      data-slot="obi-band"
      className={cn(
        // The obi red, deepened slightly toward the overprint overlap so the
        // espresso label clears WCAG AA as normal text (espresso on this deeper
        // obi-red is ~4.9:1). An ink hairline top and bottom, soft-square corners.
        "relative flex items-center justify-between gap-3 overflow-hidden",
        "rounded-[var(--r-sm)] border-y border-[color-mix(in_oklch,var(--ground)_55%,transparent)]",
        "bg-[color-mix(in_oklch,var(--ink-coral)_80%,var(--ink-overprint))] px-4 py-2.5",
        className,
      )}
    >
      {/* The foil sheen: a layered warm metallic gradient WITHIN the palette, soft,
          masked to a thin band so it reads as stamped foil, never a glow. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px"
        style={{
          background:
            "linear-gradient(90deg, transparent, color-mix(in oklch, var(--paper) 80%, var(--ink-marigold)) 45%, color-mix(in oklch, var(--ink-marigold) 70%, var(--paper)) 55%, transparent)",
        }}
      />

      {/* Left: catalog code + tagline (the Label face, espresso-on-coral for AA). */}
      <div className="flex min-w-0 flex-col">
        <span
          className={cn(
            "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
            "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
            "text-[var(--ground)]",
          )}
        >
          {code}
        </span>
        <span
          className={cn(
            "truncate font-[family-name:var(--font-body)] text-[0.8rem]",
            "leading-snug text-[var(--ground)]",
          )}
        >
          {tagline}
        </span>
      </div>

      {/* Right: the foil-stamped edition number (the label's number, Spectral
          tabular figures, never mono). */}
      <div className="flex shrink-0 items-baseline gap-1.5 tabular-nums">
        <span
          className={cn(
            "font-[family-name:var(--font-display)] text-[1.5rem] font-bold leading-none",
            "text-[var(--ground)]",
          )}
        >
          {pad3(editionNumber)}
        </span>
        <span
          className={cn(
            "font-[family-name:var(--font-body)] text-[0.85rem]",
            "text-[var(--ground)]",
          )}
        >
          / {runSize}
        </span>
      </div>
    </div>
  );
}

export default ObiBand;
