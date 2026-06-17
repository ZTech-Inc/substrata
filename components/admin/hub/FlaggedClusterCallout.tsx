"use client";

import * as React from "react";
import Link from "next/link";
import { AlertOctagon, MapPin, Check } from "lucide-react";
import { PaperCard } from "@/components/admin/PaperCard";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/*
  FlaggedClusterCallout: the hub's loud alarm panel (briefs/admin.md §5b.2 +
  §6 "Alert / acknowledge micro-states" + §7).

  This is the one prominent thing on the hub: a FULL-WIDTH coral panel (a real
  full border + warm coral-tinted paper fill via PaperCard tone="alert", NOT a
  side-stripe, which DESIGN.md bans). It echoes the public verify "flagged"
  language so it reads as the same honest alarm: a distinct halted mark + the
  explicit word, so colour is never the only signal (a red-green colour-blind
  operator reads "We could not verify" + the broken octagon mark + the distinct
  layout). It says "could not verify," never "FAKE," and never accuses anyone.

  The acknowledge micro-state is a small READ-STATE toggle (not a form, not a
  write through the adapter): Naomi has seen it. Acknowledged = the panel calms
  to tone="quiet", the word softens to "Acknowledged", and a timestamp shows.
  It does NOT delete the underlying flags (honesty: the scans still happened).
  Per the brief, acknowledge persistence is per-session here (an adapter-shape
  decision deferred); this island holds the UI state.

  The acknowledge press fires the platform's mechanical "stamp" confirmation
  (the same stamp idiom as the on-chain-fact copy). Phase 4.5 attaches the
  scale-ping to data-motion="stamp"; this ships the correct static confirm and
  is reduced-motion-safe (the state simply swaps).

  Prop-driven; the page (a server component) passes the derived cluster facts.
*/

export interface FlaggedClusterCalloutProps {
  /** The location the cluster centres on, e.g. "Houston, TX". */
  location: string;
  /** The pressing being faked, e.g. "Bayou Telephone". */
  pressingTitle: string;
  /** How many flagged scans form the cluster. */
  flaggedCount: number;
  /** The window the cluster spans, in days. */
  windowDays: number;
  /** Share of taps at this location that came back flagged (0..1). */
  shareOfTaps: number;
  /** Where "Open the verification log" deep-links (the log, location-filtered). */
  logHref: string;
}

/** A plain, human read of "82% of taps here came back flagged". */
function sharePhrase(shareOfTaps: number): string {
  const pct = Math.round(shareOfTaps * 100);
  return `${pct}% of the taps in Houston came back this way`;
}

export function FlaggedClusterCallout({
  location,
  pressingTitle,
  flaggedCount,
  windowDays,
  shareOfTaps,
  logHref,
}: FlaggedClusterCalloutProps) {
  const [acknowledged, setAcknowledged] = React.useState(false);

  return (
    <PaperCard
      as="section"
      tone={acknowledged ? "quiet" : "alert"}
      inset="default"
      // The panel settles between the two tones; admin surfaces do not bounce.
      className={cn(
        "transition-[background-color,border-color] duration-[var(--duration-base)]",
        "[transition-timing-function:var(--ease-tonearm)]"
      )}
      aria-labelledby="flagged-cluster-heading"
      data-acknowledged={acknowledged || undefined}
    >
      <div className="flex flex-col gap-[var(--space-md)] sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-[var(--space-sm)]">
          {/* The distinct halted mark (the verify "flagged" mark family). Colour
              is reinforcement; the word + this mark + the layout carry it. */}
          <span
            aria-hidden="true"
            className={cn(
              "mt-[2px] inline-flex size-[36px] shrink-0 items-center justify-center rounded-[var(--r-sm)]",
              acknowledged
                ? "bg-[color-mix(in_oklch,var(--text-low)_14%,transparent)] text-[var(--text-on-paper-mid)]"
                : "bg-[color-mix(in_oklch,var(--ink-coral)_16%,transparent)] text-[var(--ink-coral)]"
            )}
          >
            {acknowledged ? (
              <Check className="size-[20px]" strokeWidth={2.25} />
            ) : (
              <AlertOctagon className="size-[20px]" strokeWidth={2.25} />
            )}
          </span>

          <div className="flex flex-col gap-[var(--space-xs)]">
            {/* Eyebrow: the explicit STATE WORD. The word is a warm AAA text
                token (NOT a coral-as-text, which fails AA at this size and breaks
                the Inks-Are-Not-Text rule); coral is carried as reinforcement by
                the halted mark and the alert panel's full coral border + tint. */}
            <p
              className={cn(
                "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
                "font-semibold uppercase tracking-[var(--ls-label)]",
                "text-[var(--text-on-paper)]"
              )}
            >
              {acknowledged ? "Acknowledged" : "Worth a look"}
            </p>

            <h3
              id="flagged-cluster-heading"
              className={cn(
                "font-[family-name:var(--font-body)] text-[length:var(--fs-title)]",
                "font-semibold leading-[var(--lh-title)] text-[var(--text-hi)]"
              )}
            >
              {flaggedCount} scans of {pressingTitle} near {location} we could not verify
            </h3>

            <p className="max-w-[60ch] font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
              {flaggedCount} taps in the last {windowDays} days, all the same pressing,
              all around {location}. {sharePhrase(shareOfTaps)}. That is the shape of a
              bootleg run in the wild. Open the log to see the taps and decide what to do.
            </p>

            {/* The location read, with a small geographic mark (not on-chain, so
                not the mono pill: this is a place, a label number, plain Spectral). */}
            <p className="mt-[2px] inline-flex items-center gap-[6px] font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-on-paper-mid)]">
              <MapPin className="size-[15px] shrink-0 text-[var(--text-low)]" aria-hidden="true" />
              {location} {"·"} {pressingTitle}
            </p>
          </div>
        </div>

        {/* Actions: open the log (primary read action), and acknowledge (the
            read-state toggle). On acknowledge they collapse to a calm timestamp. */}
        <div className="flex shrink-0 flex-col items-stretch gap-[var(--space-sm)] sm:items-end">
          {!acknowledged ? (
            <>
              <Button
                variant="coral"
                size="default"
                render={<Link href={logHref} />}
                className="w-full text-[var(--text-on-paper)] hover:text-[var(--text-on-paper)] sm:w-auto"
              >
                Open the verification log
              </Button>
              <button
                type="button"
                onClick={() => setAcknowledged(true)}
                className={cn(
                  "stamp-press inline-flex min-h-[44px] items-center justify-center gap-[6px] rounded-[var(--r-sm)]",
                  "border border-[var(--border-hairline)] px-[var(--space-md)] py-[10px]",
                  "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
                  "font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-on-paper-mid)]",
                  "hover:text-[var(--text-hi)] hover:border-[var(--text-low)]",
                  "transition-colors duration-[var(--duration-base)] [transition-timing-function:var(--ease-tonearm)]",
                  "w-full sm:w-auto"
                )}
                data-motion="stamp"
              >
                <Check className="size-[15px]" aria-hidden="true" strokeWidth={2.25} />
                I have seen this
              </button>
            </>
          ) : (
            <div className="flex flex-col items-stretch gap-[var(--space-sm)] sm:items-end">
              <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-on-paper-mid)]">
                Acknowledged just now
              </p>
              <Button
                variant="ghost"
                size="default"
                render={<Link href={logHref} />}
                className="btn-ghost w-full hover:text-[var(--text-on-paper)] sm:w-auto"
              >
                Open the verification log
              </Button>
            </div>
          )}
          {/* A polite live region so the acknowledge is announced to assistive tech. */}
          <span aria-live="polite" className="sr-only">
            {acknowledged ? "Cluster acknowledged." : ""}
          </span>
        </div>
      </div>
    </PaperCard>
  );
}

export default FlaggedClusterCallout;
