// components/JacketCard.tsx
//
// JacketCard: the pressing card for grids (home featured rail, catalog wall,
// collector cross-links). Composes the signature CoverTile with a compositor's
// hierarchy (briefs/pressings.md §5 card-jacket):
//   - the live generative cover tile (the jacket art, square, riso misregistration)
//   - a genre/format eyebrow (Label face)
//   - the pressing title (Big Shoulders Display headline) + artist (Spectral)
//   - a status pill (explicit word + treatment, never color alone)
//   - a tight fact row: run size / remaining, and floor or price, all in Spectral
//     TABULAR FIGURES, never mono (the label's numbers, not the chain's; the
//     Mono-Is-On-Chain-Only Rule keeps mono off this card entirely).
//
// The whole card is the link to /pressings/[slug] and applies .hover-lift
// (Resting Jacket -> Raised Sleeve, no float, no glow). It has a real loading
// (skeleton) state and the populated state. No long prose in the card (hard rule):
// the card is short and scannable; the story lives on the detail page.
//
// Prop-driven; typed from Pressing (lib/data/types.ts). Consumes no seed data.

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { formatEth } from "@/lib/format";
import type { Pressing, Status, CoverVariant } from "@/lib/data/types";
import { CoverTile } from "@/components/collection/CoverTile";

// ---------------------------------------------------------------------------
// Status presentation: explicit word + treatment (never color alone), with the
// per-status CTA verb (verb + object). Drawn from briefs/pressings.md §6.
// ---------------------------------------------------------------------------

type PillTone = "live" | "warm" | "retired" | "secondary" | "soon";

interface StatusPresentation {
  word: string;
  cta: string;
  tone: PillTone;
}

const STATUS_PRESENTATION: Record<Status, StatusPresentation> = {
  minting: { word: "Minting now", cta: "Mint the edition", tone: "live" },
  claimable: { word: "Claimable", cta: "Claim your copy", tone: "warm" },
  "sold-out": { word: "Sold out", cta: "View on the secondary market", tone: "retired" },
  secondary: { word: "Secondary", cta: "See provenance", tone: "secondary" },
  upcoming: { word: "Pressing soon", cta: "Read the pressing", tone: "soon" },
  draft: { word: "Draft", cta: "Open the pressing", tone: "retired" },
};

const PILL_TONE_CLASS: Record<PillTone, string> = {
  // marigold-forward live drop
  live: "border-[var(--ink-marigold)] text-[var(--ink-marigold)]",
  // warm/amber, calm (claimable)
  warm: "border-[var(--ink-marigold-dim)] text-[var(--ink-marigold-dim)]",
  // retired / sold out: warm-grey, never a washed brand color
  retired: "border-[var(--border-hairline)] text-[var(--text-low)]",
  // secondary market
  secondary: "border-[var(--border-hairline)] text-[var(--text-mid)]",
  // upcoming
  soon: "border-[var(--border-hairline)] text-[var(--text-mid)]",
};

function StatusPill({ status, className }: { status: Status; className?: string }) {
  const p = STATUS_PRESENTATION[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[var(--r-xs)] border px-2 py-0.5",
        "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
        "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
        PILL_TONE_CLASS[p.tone],
        className,
      )}
    >
      {/* A small mark reinforces the word so meaning never rides on color alone. */}
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 rounded-[var(--r-full)]",
          p.tone === "live" && "bg-[var(--ink-marigold)]",
          p.tone === "warm" && "bg-[var(--ink-marigold-dim)]",
          p.tone === "retired" && "bg-[var(--text-low)]",
          p.tone === "secondary" && "bg-[var(--text-mid)]",
          p.tone === "soon" && "bg-[var(--text-mid)]",
        )}
      />
      {p.word}
    </span>
  );
}

// ---------------------------------------------------------------------------
// Number formatting: the label's numbers in Spectral tabular figures. Never mono.
// formatEth is shared (lib/format.ts). pad3 is local (only used in this card).
// ---------------------------------------------------------------------------

/** A 3-digit zero-padded edition/run number, e.g. 44 -> "044". */
function pad3(n: number): string {
  return String(n).padStart(3, "0");
}

// ---------------------------------------------------------------------------
// Cover variant: prefer an explicit hero variant; else derive a stable seed from
// the pressing so the card always renders the SAME representative jacket.
// ---------------------------------------------------------------------------

function heroSeed(pressing: Pick<Pressing, "slug" | "tokenIdRange">): string {
  // Seed on the first token id of the run so the card's representative variant is
  // deterministic and stable (briefs/pressings.md: "the pressing's representative variant").
  return `${pressing.slug}-${pressing.tokenIdRange.start}`;
}

// ---------------------------------------------------------------------------
// JacketCard
// ---------------------------------------------------------------------------

export interface JacketCardProps {
  /** The pressing to render. When omitted with `loading`, renders the skeleton. */
  pressing?: Pressing;
  /** An explicit hero cover variant to render; defaults to a stable per-pressing seed. */
  heroVariant?: CoverVariant;
  /** Render the loading skeleton (holds card dimensions so nothing shifts). */
  loading?: boolean;
  /** A featured (larger) cell, e.g. the live drop at the top of the catalog wall. */
  featured?: boolean;
  /** Priority for above-the-fold cards (forwarded to the cover tile sizing intent). */
  priority?: boolean;
  className?: string;
}

export function JacketCard({
  pressing,
  heroVariant,
  loading = false,
  featured = false,
  className,
}: JacketCardProps) {
  if (loading || !pressing) {
    return <JacketCardSkeleton featured={featured} className={className} />;
  }

  const present = STATUS_PRESENTATION[pressing.status];
  const seed = heroVariant?.seed ?? heroSeed(pressing);
  const isSoldOut = pressing.status === "sold-out" || pressing.remaining === 0;
  const showFloor =
    pressing.status === "sold-out" || pressing.status === "secondary";

  const eyebrow = `${pressing.genre.replace(/-/g, " ")} / ${pressing.format}`;
  const coverAlt = `Generative riso cover for ${pressing.title}, ${pressing.artist}, ${pressing.format}`;

  return (
    <article
      data-slot="jacket-card"
      data-status={pressing.status}
      className={cn(
        // .hover-lift owns the hover/press motion (transform + Raised Sleeve shadow).
        "hover-lift group relative flex flex-col overflow-hidden",
        "rounded-[var(--r-md)] border border-[var(--border-hairline)]",
        "bg-[var(--surface-1)] text-[var(--text-hi)]",
        "shadow-[var(--shadow-resting-jacket)]",
        "p-5",
        featured && "sm:p-6",
        className,
      )}
    >
      {/* The cover frame: the live generative jacket. A faint riso misregistration
          sits on the tile/frame as the signature. */}
      <div
        className={cn(
          "relative mb-4 aspect-square w-full overflow-hidden rounded-[var(--r-sm)]",
          "bg-[var(--ground-oxblood)]",
        )}
      >
        <CoverTile
          seed={seed}
          variant={heroVariant}
          theme="dim"
          size={featured ? 560 : 360}
          decorative
        />
      </div>

      {/* Compositor's hierarchy below the tile. */}
      <div className="flex flex-1 flex-col gap-1.5">
        {/* Genre / format eyebrow (Label face, uppercase). */}
        <p
          className={cn(
            "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
            "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
            "text-[var(--text-low)]",
          )}
        >
          {eyebrow}
        </p>

        {/* Title (Display) + artist (Spectral). The whole card links, so the title is plain text. */}
        <h3
          className={cn(
            "font-[family-name:var(--font-display)]",
            "font-bold leading-[var(--lh-headline)] tracking-[var(--ls-headline)]",
            featured
              ? "text-[length:var(--fs-display)]"
              : "text-[length:var(--fs-headline)]",
            "text-[var(--text-hi)]",
          )}
        >
          <Link
            href={`/pressings/${pressing.slug}`}
            className={cn(
              // The card-wide link target; the focus ring lives here (focus-visible).
              "outline-none after:absolute after:inset-0 after:content-['']",
              "focus-visible:after:outline focus-visible:after:outline-[var(--focus-ring)]",
              "focus-visible:after:outline-offset-[calc(var(--focus-ring-offset)*-1)]",
              "focus-visible:after:rounded-[var(--r-md)]",
            )}
            aria-label={`${pressing.title} by ${pressing.artist}, ${present.cta}`}
          >
            {pressing.title}
          </Link>
        </h3>
        <p
          className={cn(
            "font-[family-name:var(--font-body)] text-[length:var(--fs-body)]",
            "leading-[var(--lh-body)] text-[var(--text-mid)]",
          )}
        >
          {pressing.artist}
        </p>

        {/* Cover alt for assistive tech (the decorative tile is aria-hidden). */}
        <span className="sr-only">{coverAlt}</span>

        {/* Status pill. */}
        <div className="mt-1">
          <StatusPill status={pressing.status} />
        </div>

        {/* Fact row: run/remaining + floor or price. Spectral tabular figures, never mono. */}
        <dl
          className={cn(
            "mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1",
            "font-[family-name:var(--font-body)] tabular-nums",
          )}
        >
          {/* Run size / remaining */}
          <div className="flex items-baseline gap-1.5">
            <dt className="sr-only">Run</dt>
            <dd className="text-[length:var(--fs-body)] text-[var(--text-hi)]">
              {isSoldOut ? (
                <span className="text-[var(--text-mid)]">Sold out of {pressing.runSize}</span>
              ) : pressing.status === "upcoming" ? (
                <span className="text-[var(--text-mid)]">Run of {pressing.runSize}</span>
              ) : (
                <>
                  {pad3(pressing.remaining)}{" "}
                  <span className="text-[var(--text-low)]">/ {pressing.runSize} remain</span>
                </>
              )}
            </dd>
          </div>

          {/* Floor (sold-out / secondary) or mint price (live / claimable / upcoming). */}
          {showFloor ? (
            pressing.floorPrice !== undefined && (
              <div className="flex items-baseline gap-1.5">
                <dt className="text-[length:var(--fs-label)] uppercase tracking-[var(--ls-label)] text-[var(--text-low)] font-[family-name:var(--font-display)] font-semibold">
                  Floor
                </dt>
                <dd className="text-[length:var(--fs-body)] text-[var(--text-hi)]">
                  {formatEth(pressing.floorPrice)}
                </dd>
              </div>
            )
          ) : (
            <div className="flex items-baseline gap-1.5">
              <dt className="text-[length:var(--fs-label)] uppercase tracking-[var(--ls-label)] text-[var(--text-low)] font-[family-name:var(--font-display)] font-semibold">
                Price
              </dt>
              <dd className="text-[length:var(--fs-body)] text-[var(--text-hi)]">
                {formatEth(pressing.price)}
              </dd>
            </div>
          )}
        </dl>
      </div>

      {/* The per-status CTA verb reads as the card's affordance. The whole card is
          the link (above); this line states the action plainly. */}
      <p
        className={cn(
          "mt-4 inline-flex items-center gap-1",
          "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
          "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
          "text-[var(--ink-marigold)]",
          "transition-colors duration-[var(--duration-base)]",
          "[transition-timing-function:var(--ease-tonearm)]",
          "group-hover:text-[var(--text-hi)]",
        )}
        aria-hidden="true"
      >
        {present.cta}
        <span className="transition-transform duration-[var(--duration-base)] [transition-timing-function:var(--ease-tonearm)] group-hover:translate-x-0.5">
          {"→"}
        </span>
      </p>
    </article>
  );
}

// ---------------------------------------------------------------------------
// Skeleton: warm Surface One blocks at card dimensions; a quiet dimmed-marigold
// settle (no infinite shimmer, which is banned). Holds layout so nothing shifts.
// ---------------------------------------------------------------------------

function JacketCardSkeleton({
  featured,
  className,
}: {
  featured?: boolean;
  className?: string;
}) {
  return (
    <article
      data-slot="jacket-card-skeleton"
      aria-hidden="true"
      className={cn(
        "flex flex-col overflow-hidden rounded-[var(--r-md)]",
        "border border-[var(--border-hairline)] bg-[var(--surface-1)]",
        "shadow-[var(--shadow-resting-jacket)] p-5",
        featured && "sm:p-6",
        className,
      )}
    >
      <div
        className={cn(
          "mb-4 aspect-square w-full rounded-[var(--r-sm)]",
          "bg-[color-mix(in_oklch,var(--surface-2)_70%,var(--ground)_30%)]",
        )}
      />
      <div className="flex flex-col gap-2">
        <div className="h-2.5 w-1/3 rounded-[var(--r-xs)] bg-[var(--surface-2)]" />
        <div className="h-5 w-2/3 rounded-[var(--r-xs)] bg-[var(--surface-2)]" />
        <div className="h-3 w-1/2 rounded-[var(--r-xs)] bg-[var(--surface-2)]" />
        <div className="mt-1 h-4 w-24 rounded-[var(--r-xs)] bg-[var(--surface-2)]" />
        <div className="mt-2 h-3 w-2/5 rounded-[var(--r-xs)] bg-[var(--surface-2)]" />
      </div>
      <span className="sr-only">Loading pressing</span>
    </article>
  );
}

export { StatusPill };
export default JacketCard;
