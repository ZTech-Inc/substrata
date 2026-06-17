// components/home/ThreeHonestMoves.tsx
//
// "The promise, in three honest moves" (briefs/home.md §5.2): a short editorial
// band that states the system as plumbing behind the object: numbered (one digital
// twin per copy), chipped (NFC + obi-QR), provable (tap, about two seconds, plain
// answer). DIFFERENTIATED layout per move (a number, a chip/obi motif, a teal
// verdict stamp), staggered, NEVER three identical blurb cards (a hard reject in
// every doc). Object-first, never finance-framed.
//
// Server component, no client hooks. The three moves sit on a single editorial
// band with a connecting hairline so they read as one sentence in three beats, not
// a card grid. Each move has its own distinct mark, so it never marches.
//
// No long prose; each move is a label + one warm sentence. No em dashes.

import * as React from "react";
import { cn } from "@/lib/utils";
import { VerdictMark } from "@/components/verify/VerdictMark";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";

export function ThreeHonestMoves() {
  return (
    <Section aria-labelledby="how-it-works-heading" className="border-b border-[var(--border-hairline)]">
      <Container width="wide">
        <div className="mb-[var(--space-xl)] flex max-w-[60ch] flex-col gap-[var(--space-sm)]">
          <p
            className={cn(
              "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
              "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
              "text-[var(--ink-marigold)]",
            )}
          >
            How a record proves itself
          </p>
          <h2
            id="how-it-works-heading"
            className={cn(
              "font-[family-name:var(--font-display)] font-bold",
              "text-[length:var(--fs-headline)] leading-[var(--lh-headline)] tracking-[var(--ls-headline)]",
              "text-[var(--text-hi)]",
            )}
          >
            Numbered, chipped, and provable. In that order.
          </h2>
        </div>

        {/* Three moves, each a DISTINCT block. A connecting hairline ties them into
            one sentence; the marks differ so they never read as a card grid. */}
        <ol className="grid gap-[var(--space-xl)] md:grid-cols-3">
          {/* MOVE 1: NUMBERED. The mark is a big hand-set ordinal number. */}
          <li className="relative flex flex-col gap-[var(--space-sm)] md:pr-[var(--space-lg)]">
            <span
              aria-hidden="true"
              className={cn(
                "font-[family-name:var(--font-display)] font-extrabold leading-none",
                "text-[clamp(3rem,5vw,4.5rem)] text-[var(--ink-marigold)]",
              )}
            >
              01
            </span>
            <h3
              className={cn(
                "font-[family-name:var(--font-display)] text-[length:var(--fs-title)]",
                "font-bold uppercase tracking-[var(--ls-label)] text-[var(--text-hi)]",
              )}
            >
              Numbered
            </h3>
            <p className="max-w-[36ch] font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
              One digital twin per physical copy in the run. Copy 044 of 300 has a
              twin numbered 044, and only one of it can ever exist.
            </p>
          </li>

          {/* MOVE 2: CHIPPED. The mark is the NFC chip + obi glyph, drawn. */}
          <li className="relative flex flex-col gap-[var(--space-sm)] md:px-[var(--space-lg)] md:[border-left:1px_solid_var(--border-hairline)] md:[border-right:1px_solid_var(--border-hairline)]">
            <span aria-hidden="true" className="text-[var(--ink-coral)]">
              <svg width="56" height="56" viewBox="0 0 56 56" fill="none" aria-hidden="true">
                {/* the obi strip behind */}
                <rect x="6" y="38" width="44" height="10" rx="2" fill="currentColor" opacity="0.85" />
                {/* the NFC chip */}
                <rect x="14" y="8" width="28" height="28" rx="4" stroke="currentColor" strokeWidth="2.4" />
                <path d="M21 22 Q28 14 35 22" stroke="currentColor" strokeWidth="2" fill="none" />
                <path d="M21 28 Q28 20 35 28" stroke="currentColor" strokeWidth="2" fill="none" opacity="0.7" />
              </svg>
            </span>
            <h3
              className={cn(
                "font-[family-name:var(--font-display)] text-[length:var(--fs-title)]",
                "font-bold uppercase tracking-[var(--ls-label)] text-[var(--text-hi)]",
              )}
            >
              Chipped
            </h3>
            <p className="max-w-[36ch] font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
              An NFC chip sits in the jacket and a foil-numbered obi strip wraps the
              spine. The chip and the QR on the obi both point at the same twin.
            </p>
          </li>

          {/* MOVE 3: PROVABLE. The mark is the teal verdict stamp (the only teal). */}
          <li className="relative flex flex-col gap-[var(--space-sm)] md:pl-[var(--space-lg)]">
            <span aria-hidden="true">
              <VerdictMark state="genuine" size={56} />
            </span>
            <h3
              className={cn(
                "font-[family-name:var(--font-display)] text-[length:var(--fs-title)]",
                "font-bold uppercase tracking-[var(--ls-label)] text-[var(--text-hi)]",
              )}
            >
              Provable
            </h3>
            <p className="max-w-[36ch] font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
              Tap the chip or scan the obi QR and get a plain answer in about two
              seconds: genuine, already claimed, or cannot verify. No wallet needed.
            </p>
          </li>
        </ol>
      </Container>
    </Section>
  );
}

export default ThreeHonestMoves;
