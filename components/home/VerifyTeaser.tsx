"use client";

// components/home/VerifyTeaser.tsx
//
// The verify-teaser beat: the platform's signature gesture previewed on Home, in
// miniature, GENUINE-ONLY (briefs/home.md §5.4, §10; motion-plan.md §1 secondary
// instance). An honest demonstration of tap-to-verify: a sleeve, a "tap a sleeve"
// affordance, and the verdict settling in. Plain language, no wallet, no finance
// framing. Links to the full /verify flow.
//
// MOTION CONTRACT (motion-plan.md §1, the exact structure Phase 4.5 attaches to):
//   - The reveal wrapper carries data-motion="verify-reveal" + data-verdict="genuine"
//     (the timeline branches on this attribute). It is the GSAP scope.
//   - The cover is a clean inline SVG CoverTile (NOT an <img>) exposing the named
//     ids the timeline resolves: #cover-base, #cover-second-pass, #cover-grain,
//     #platter-disc, #tonearm (CoverTile renders these with stage-divided <g>s).
//   - The verdict mark is its own element: data-motion="verdict-mark" +
//     data-verdict-state="genuine" (the teal stamp that prints LAST).
//   - The verdict WORD is plain text in an aria-live region, present and legible
//     from first paint, never animated in as the carrier of meaning.
//   EVERYTHING RENDERS ITS STATIC END-STATE. The "tap" button toggles a played
//   flag for the demo (and Phase 4.5 wires the GSAP timeline to the same trigger);
//   under reduced motion the resolved verdict is simply shown. No CSS hides content
//   pre-JS.
//
// Client island for the tap interaction + the GSAP scope. The link to /verify and
// the verdict word work with zero JS.

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { CoverTile } from "@/components/collection/CoverTile";
import { VerdictMark } from "@/components/verify/VerdictMark";
import { Button } from "@/components/ui/button";
import { useVerifyReveal } from "@/components/motion/useVerifyReveal";
import type { CoverVariant } from "@/lib/data/types";

export interface VerifyTeaserProps {
  /** The cover variant to develop in (a representative genuine copy). */
  variant: CoverVariant;
  /** Deterministic seed for the tile (stable per copy). */
  seed: string;
  /** The pressing this teaser demonstrates (for the honest verdict line). */
  pressingTitle: string;
  /** The edition number shown in the verdict, e.g. 44 -> "044". */
  editionNumber: number;
  runSize: number;
}

function pad3(n: number): string {
  return String(n).padStart(3, "0");
}

export function VerifyTeaser({
  variant,
  seed,
  pressingTitle,
  editionNumber,
  runSize,
}: VerifyTeaserProps) {
  // The teaser shows the resolved genuine verdict by default (honest, readable
  // with zero JS). "Tap" replays the develop for the demo; the GSAP signature
  // timeline is bound to the same handler via useVerifyReveal's replayKey.
  const [played, setPlayed] = React.useState(0);
  const scope = React.useRef<HTMLDivElement | null>(null);

  // The signature reveal, genuine-only, in miniature (motion-plan.md §1 secondary
  // instance). It plays once on mount and replays on each "tap a sleeve". Continuous
  // platter on the settled genuine record. Reduced-motion shows the static end-state.
  useVerifyReveal(scope, { replayKey: played, continuousPlatter: true });

  return (
    <div
      ref={scope}
      className={cn(
        "grid items-center gap-[var(--space-xl)]",
        "md:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)]",
      )}
    >
      {/* The reveal: the sleeve + the stamped verdict mark. This whole block is the
          GSAP scope Phase 4.5 targets. */}
      <div
        data-motion="verify-reveal"
        data-verdict="genuine"
        data-played={played > 0 || undefined}
        className={cn(
          "relative mx-auto w-full max-w-[400px]",
          "rounded-[var(--r-lg)] border border-[var(--border-hairline)]",
          "bg-[var(--ground)] p-[clamp(12px,2vw,18px)]",
          "shadow-[var(--shadow-raised-sleeve)]",
        )}
      >
        <div className="relative aspect-square w-full overflow-hidden rounded-[var(--r-md)] bg-[var(--ground-oxblood)]">
          <CoverTile
            seed={seed}
            variant={variant}
            theme="dim"
            size={400}
            decorative
          />

          {/* The teal verified mark, stamped over the lower-right of the sleeve.
              It is decorative (the verdict word below carries the meaning); Phase
              4.5 makes it print LAST. Here it is seated and visible. */}
          <div className="absolute bottom-3 right-3">
            <VerdictMark state="genuine" size={56} />
          </div>
        </div>

        {/* The verdict word: plain text, AAA on the ground, in a polite live region
            so assistive tech announces the result. Never animated as the carrier. */}
        <div aria-live="polite" className="mt-[var(--space-md)] flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <p
            className={cn(
              "font-[family-name:var(--font-display)] text-[length:var(--fs-headline)]",
              "font-bold leading-[var(--lh-headline)] tracking-[var(--ls-headline)]",
              "text-[var(--text-hi)]",
            )}
          >
            Genuine.
          </p>
          <p
            className={cn(
              "font-[family-name:var(--font-body)] text-[length:var(--fs-body)]",
              "tabular-nums text-[var(--text-mid)]",
            )}
          >
            {pressingTitle}, pressing {pad3(editionNumber)} of {runSize}.
          </p>
        </div>
      </div>

      {/* The invitation + the honest framing + the tap affordance. */}
      <div className="flex flex-col gap-[var(--space-md)]">
        <p
          className={cn(
            "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
            "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
            "text-[var(--teal-verified)]",
          )}
        >
          The tap, in two seconds
        </p>
        <h2
          className={cn(
            "max-w-[20ch] font-[family-name:var(--font-display)] font-bold",
            "text-[length:var(--fs-headline)] leading-[var(--lh-headline)] tracking-[var(--ls-headline)]",
            "text-[var(--text-hi)]",
          )}
        >
          The record tells you, in its own ink, that it is real.
        </h2>
        <p
          className={cn(
            "max-w-[48ch] font-[family-name:var(--font-body)] text-[length:var(--fs-body)]",
            "leading-[var(--lh-body)] text-[var(--text-mid)]",
          )}
        >
          Tap any Substrata sleeve with a phone, or scan the QR on the obi. The
          chip resolves to one numbered edition and the cover develops in, just
          like this. No wallet, no app, about two seconds.
        </p>

        <div className="flex flex-wrap items-center gap-[var(--space-sm)]">
          {/* The tap affordance: replays the develop for the demo. Phase 4.5 binds
              the GSAP timeline here. The chip glyph reads as the NFC tap. */}
          <Button
            variant="ghost"
            className="btn-ghost"
            onClick={() => setPlayed((p) => p + 1)}
            aria-label="Replay the tap-to-verify demonstration"
          >
            <span aria-hidden="true" className="mr-1.5 inline-flex">
              {/* a small drawn NFC-chip glyph (SVG, in the ink palette) */}
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <rect x="2.5" y="2.5" width="11" height="11" rx="2" stroke="currentColor" strokeWidth="1.3" />
                <path d="M5.5 8 Q8 5.5 10.5 8" stroke="currentColor" strokeWidth="1.2" />
                <path d="M5.5 10.5 Q8 7 10.5 10.5" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
              </svg>
            </span>
            Tap a sleeve
          </Button>
          <Link
            href="/verify"
            className={cn(
              "underline-draw inline-flex items-center font-[family-name:var(--font-body)]",
              "text-[length:var(--fs-body)] text-[var(--text-hi)]",
            )}
          >
            See all three results
          </Link>
        </div>
      </div>
    </div>
  );
}

export default VerifyTeaser;
