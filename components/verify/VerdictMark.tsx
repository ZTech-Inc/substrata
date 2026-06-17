// components/verify/VerdictMark.tsx
//
// The 56px stamped circular verdict mark for the verify result (DESIGN.md
// verdict-mark-genuine / verdict-mark-flagged; imagery-plan §4e). It reads as an
// inked authentication stamp PRESSED onto stock, never a glowing checkmark.
//
// Four marks, each a distinct SHAPE (not just a color):
//   genuine        teal disc, a struck check (the record confirming itself)
//   already-claimed marigold-dim disc, a filled-lozenge "claimed" bar (calm, warm,
//                   never coral, never celebratory)
//   flagged        coral ring with a halted/broken diagonal break in the stamp
//                   (the second pass stopped short; it says "cannot verify")
//   error          warm-neutral dashed ring with a retry arc (a service blip, NOT a
//                   verdict). Deliberately NOT coral, so a network hiccup never reads
//                   as a flagged "cannot verify" (verify brief Key State E).
//
// CRITICAL motion contract (motion-plan.md §1.4): this is its own element with
//   data-motion="verdict-mark" and data-verdict-state matching the result wrapper.
//   It renders the correct STATIC END-STATE here (opacity 1, seated). Phase 4.5
//   makes it "print last"; prefers-reduced-motion shows exactly this static state.
//   Color is reinforcement only; the verdict WORD beside it carries the meaning.

import * as React from "react";
import { cn } from "@/lib/utils";

export type VerdictState = "genuine" | "already-claimed" | "flagged" | "error";

export interface VerdictMarkProps {
  state: VerdictState;
  /** Rendered pixel size (square). DESIGN.md specifies 56px. */
  size?: number;
  className?: string;
}

// Concrete hex companions of the design tokens, so the inline SVG paints reliably
// (an inline SVG cannot always read CSS vars inside strokes/fills across engines).
// These mirror app/globals.css and .impeccable/design.json.
const TEAL = "#5FA39A";
const MARIGOLD_DIM = "#D99A3E";
const CORAL = "#E5563D";
const ESPRESSO = "#2B211B";
const PAPER = "#EDE3CF";
const TEXT_MID = "#C8BBA6"; // warm neutral for the error (service-blip) mark

export function VerdictMark({ state, size = 56, className }: VerdictMarkProps) {
  return (
    <span
      data-motion="verdict-mark"
      data-verdict-state={state}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center",
        // full-round is allowed here: the stamp is literally a circular object.
        "rounded-[var(--r-full)]",
        className,
      )}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 56 56"
        width={size}
        height={size}
        className="block h-full w-full"
        role="presentation"
      >
        {state === "genuine" && (
          <g>
            {/* teal stamped disc */}
            <circle cx="28" cy="28" r="27" fill={TEAL} />
            {/* a faint inner ring, the way an inked stamp doubles at the edge */}
            <circle
              cx="28"
              cy="28"
              r="23"
              fill="none"
              stroke={ESPRESSO}
              strokeOpacity="0.18"
              strokeWidth="1"
            />
            {/* the struck check, espresso ink on teal (high contrast) */}
            <path
              d="M17 29.2 L24.4 36.4 L39.5 19.6"
              fill="none"
              stroke={ESPRESSO}
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        )}

        {state === "already-claimed" && (
          <g>
            {/* marigold-dim stamped disc (warm, calm, NOT coral) */}
            <circle cx="28" cy="28" r="27" fill={MARIGOLD_DIM} />
            <circle
              cx="28"
              cy="28"
              r="23"
              fill="none"
              stroke={ESPRESSO}
              strokeOpacity="0.18"
              strokeWidth="1"
            />
            {/* a filled "claimed" lozenge bar: distinct from the genuine check and
                from the flagged break, so the three marks never blur by shape. */}
            <rect x="16" y="24.5" width="24" height="7" rx="3.5" fill={ESPRESSO} fillOpacity="0.82" />
            <circle cx="28" cy="28" r="2.4" fill={MARIGOLD_DIM} />
          </g>
        )}

        {state === "flagged" && (
          <g>
            {/* coral ring (not a filled alarm disc): the stamp that did not complete */}
            <circle cx="28" cy="28" r="26" fill={PAPER} fillOpacity="0.06" />
            <circle
              cx="28"
              cy="28"
              r="25"
              fill="none"
              stroke={CORAL}
              strokeWidth="3.4"
            />
            {/* the halted second pass: a diagonal stroke broken in the middle, the
                printing arrested. Reads as "stopped", not "X marks the fake". */}
            <path
              d="M19 19 L25.5 25.5"
              fill="none"
              stroke={CORAL}
              strokeWidth="3.4"
              strokeLinecap="round"
            />
            <path
              d="M30.5 30.5 L37 37"
              fill="none"
              stroke={CORAL}
              strokeWidth="3.4"
              strokeLinecap="round"
            />
            {/* the break gap marker: a short cross-bar where the pass halted */}
            <path
              d="M24 32 L32 24"
              fill="none"
              stroke={CORAL}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeOpacity="0.55"
            />
          </g>
        )}

        {state === "error" && (
          <g>
            {/* warm-neutral DASHED ring + a retry arc: reads as "try again / blip",
                deliberately not coral and not a verdict shape. */}
            <circle
              cx="28"
              cy="28"
              r="25"
              fill="none"
              stroke={TEXT_MID}
              strokeWidth="3"
              strokeDasharray="4 4.5"
              strokeLinecap="round"
            />
            {/* a circular retry arrow inside, the universal "again" gesture */}
            <path
              d="M37 23 A12 12 0 1 0 39 30"
              fill="none"
              stroke={TEXT_MID}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <path
              d="M37 16 L37 23 L30 23"
              fill="none"
              stroke={TEXT_MID}
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        )}
      </svg>
    </span>
  );
}

export default VerdictMark;
