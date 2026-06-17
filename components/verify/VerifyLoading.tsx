// components/verify/VerifyLoading.tsx
//
// The loading state for /verify/[tag] (verify brief Key State A): a calm, brief
// "Reading the tag" with the tonearm-lowering cue, never a crypto spinner or
// progress-bar theater. It acknowledges that a real physical thing is being read.
// Marigold-dimmed is the in-progress color (distinct from the teal pass and the
// coral alarm). It occupies the SAME centered frame as the verdict so the settle
// into a result feels like one continuous beat, not a page swap.
//
// The tonearm SVG is a static, reduced-motion-safe cue; a single slow CSS arm-drop
// plays only when motion is allowed (and the platter pulse is gated the same way),
// so reduced-motion users see a correct, still "Reading the tag" panel.

import * as React from "react";
import { cn } from "@/lib/utils";

const OXBLOOD = "#3D2622";
const ESPRESSO = "#2B211B";
const MARIGOLD_DIM = "#D99A3E";
const TEXT_HI_HEX = "#F2E9D8";

export function VerifyLoading({ className }: { className?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("flex flex-col items-center gap-[var(--space-lg)] py-[var(--space-xl)]", className)}
    >
      {/* The tonearm-lowering cue: a turntable label disc with the arm reaching in.
          Decorative; the text carries the meaning. */}
      <svg
        viewBox="0 0 160 160"
        className="block h-[clamp(120px,28vw,168px)] w-[clamp(120px,28vw,168px)]"
        role="presentation"
        aria-hidden="true"
      >
        {/* platter */}
        <circle cx="74" cy="86" r="56" fill={OXBLOOD} stroke={ESPRESSO} strokeWidth="2" />
        <g className="verify-loading-platter" style={{ transformBox: "fill-box", transformOrigin: "center" }}>
          {/* faint grooves */}
          <g stroke={ESPRESSO} fill="none" opacity="0.5">
            <circle cx="74" cy="86" r="48" strokeWidth="0.8" />
            <circle cx="74" cy="86" r="40" strokeWidth="0.8" />
            <circle cx="74" cy="86" r="32" strokeWidth="0.8" />
          </g>
          {/* center label in dimmed marigold (the pending color) */}
          <circle cx="74" cy="86" r="20" fill={MARIGOLD_DIM} opacity="0.92" />
          <circle cx="74" cy="86" r="16" fill="none" stroke={ESPRESSO} strokeWidth="1" opacity="0.4" />
          <circle cx="74" cy="86" r="2" fill={ESPRESSO} />
        </g>
        {/* the tonearm, reaching down toward the run-out */}
        <g
          className="verify-loading-tonearm"
          style={{ transformBox: "fill-box", transformOrigin: "132px 28px" }}
        >
          <circle cx="132" cy="28" r="5" fill={ESPRESSO} />
          <circle cx="132" cy="28" r="2" fill={TEXT_HI_HEX} opacity="0.5" />
          <line x1="132" y1="28" x2="92" y2="70" stroke={ESPRESSO} strokeWidth="3" strokeLinecap="round" />
          <rect
            x="88"
            y="66"
            width="8"
            height="4"
            rx="1"
            fill={MARIGOLD_DIM}
            transform="rotate(46 92 70)"
          />
        </g>
      </svg>

      <div className="flex flex-col items-center gap-[var(--space-xs)] text-center">
        <p className="font-[family-name:var(--font-display)] text-[length:var(--fs-headline)] font-bold leading-[var(--lh-headline)] tracking-[var(--ls-headline)] text-[var(--text-hi)]">
          Reading the tag
        </p>
        <p className="max-w-[40ch] font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
          Holding the chip up to the light. This takes about two seconds.
        </p>
      </div>
    </div>
  );
}

export default VerifyLoading;
