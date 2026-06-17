// components/home/FeaturedDrop.tsx
//
// The featured / current drop: the anchor of the page after the hero
// (briefs/home.md §5.3). The current pressing given real estate: the live
// generative cover (large), title + artist + year + reissue/original, run size
// and remaining shown PLAINLY in Spectral tabular figures (never mono), price,
// the perks it unlocks, the on-chain facts via OnChainFact, and the two CTAs
// (primary into /drop/[slug], secondary into /pressings/[slug]).
//
// States (briefs/home.md §6): this component renders POPULATED, EMPTY (no live
// drop), and ERROR; the LOADING skeleton is FeaturedDropSkeleton. The server page
// picks the branch from the adapter result; the figures carry data-load-step="5"
// so the page-load orchestration settles them last (motion-plan.md §2).
//
// Server component (no client hooks). The CoverTile and OnChainFact are imported;
// OnChainFact is a client component but renders fine inside a server tree.
//
// No long prose in any card; the perks are short scannable lines; the story lives
// on the drop/pressing pages. No em dashes.

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { formatEth, GENRE_LABEL } from "@/lib/format";
import { CoverTile } from "@/components/collection/CoverTile";
import { OnChainFact } from "@/components/OnChainFact";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import type { Drop, Pressing, CoverVariant } from "@/lib/data/types";

// ---------------------------------------------------------------------------
// Number + label formatting: formatEth and GENRE_LABEL are shared (lib/format.ts).
// formatMatic is local (only used in this component).
// ---------------------------------------------------------------------------

function formatMatic(value: number): string {
  const fixed = value.toFixed(3).replace(/0+$/, "").replace(/\.$/, "");
  return `${fixed} MATIC`;
}

// A shared section heading (the eyebrow + headline rhythm).
function DropHeading() {
  return (
    <div className="mb-[var(--space-xl)] flex flex-col gap-[var(--space-sm)]">
      <p
        className={cn(
          "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
          "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
          "text-[var(--ink-marigold)]",
        )}
      >
        Live right now
      </p>
      <h2
        className={cn(
          "font-[family-name:var(--font-display)] font-bold",
          "text-[length:var(--fs-headline)] leading-[var(--lh-headline)] tracking-[var(--ls-headline)]",
          "text-[var(--text-hi)]",
        )}
      >
        The drop on the press
      </h2>
    </div>
  );
}

// ---------------------------------------------------------------------------
// POPULATED
// ---------------------------------------------------------------------------

export interface FeaturedDropProps {
  drop: Drop;
  pressing: Pressing;
  /** A representative scarce-or-standard variant to render large. */
  heroVariant: CoverVariant;
  /** Polygon explorer base for the contract link. */
  explorerHref?: string;
  /** Marketplace href for the collection. */
  marketplaceHref?: string;
}

export function FeaturedDrop({
  drop,
  pressing,
  heroVariant,
  explorerHref,
  marketplaceHref,
}: FeaturedDropProps) {
  const seed = heroVariant.seed;
  const minted = pressing.runSize - drop.remaining;
  const perks = pressing.perks.slice(0, 4);

  return (
    <Section aria-labelledby="featured-drop-heading">
      <Container width="wide">
        <div id="featured-drop-heading">
          <DropHeading />
        </div>

        <div
          className={cn(
            "grid gap-[var(--space-xl)]",
            "lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]",
          )}
        >
          {/* The live cover, large, in a jacket frame. */}
          <div className="relative mx-auto w-full max-w-[min(92vw,520px)]">
            <div
              className={cn(
                "rounded-[var(--r-lg)] border border-[var(--border-hairline)]",
                "bg-[var(--ground)] p-[clamp(10px,1.6vw,16px)] shadow-[var(--shadow-resting-jacket)]",
              )}
            >
              <div className="relative aspect-square w-full overflow-hidden rounded-[var(--r-md)] bg-[var(--ground-oxblood)]">
                <CoverTile
                  seed={seed}
                  variant={heroVariant}
                  theme="dim"
                  size={520}
                  alt={`Generative riso cover for ${pressing.title} by ${pressing.artist}`}
                />
              </div>
            </div>
          </div>

          {/* The fact column. */}
          <div className="flex flex-col gap-[var(--space-lg)]">
            {/* Eyebrow + title + artist. */}
            <div className="flex flex-col gap-2">
              <p
                className={cn(
                  "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
                  "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
                  "text-[var(--text-low)]",
                )}
              >
                {GENRE_LABEL[pressing.genre]} / {pressing.format}
              </p>
              <h3
                className={cn(
                  "font-[family-name:var(--font-display)] font-extrabold",
                  "text-[length:var(--fs-display)] leading-[var(--lh-display)] tracking-[var(--ls-display)]",
                  "text-[var(--text-hi)]",
                )}
              >
                {pressing.title}
              </h3>
              <p
                className={cn(
                  "font-[family-name:var(--font-body)] text-[length:var(--fs-title)]",
                  "leading-[var(--lh-body)] text-[var(--text-mid)]",
                )}
              >
                {pressing.artist}, {pressing.year}
              </p>
            </div>

            {/* The plain figures: run / remaining / price / floor. Spectral tabular,
                NEVER mono. data-load-step="5" so the orchestration settles these. */}
            <dl
              data-load-step="5"
              className={cn(
                "grid grid-cols-2 gap-x-[var(--space-lg)] gap-y-[var(--space-md)]",
                "border-y border-[var(--border-hairline)] py-[var(--space-md)]",
                "font-[family-name:var(--font-body)] tabular-nums",
              )}
            >
              <div className="flex flex-col gap-0.5">
                <dt className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]">
                  Remaining
                </dt>
                <dd className="text-[length:var(--fs-title)] text-[var(--text-hi)]">
                  {drop.remaining}{" "}
                  <span className="text-[length:var(--fs-body)] text-[var(--text-low)]">
                    of {pressing.runSize}
                  </span>
                </dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]">
                  Mint price
                </dt>
                <dd className="text-[length:var(--fs-title)] text-[var(--text-hi)]">
                  {formatMatic(drop.price)}
                </dd>
              </div>
              <div className="flex flex-col gap-0.5">
                <dt className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]">
                  Minted
                </dt>
                <dd className="text-[length:var(--fs-title)] text-[var(--text-hi)]">{minted}</dd>
              </div>
              {pressing.floorPrice !== undefined && (
                <div className="flex flex-col gap-0.5">
                  <dt className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]">
                    Secondary floor
                  </dt>
                  <dd className="text-[length:var(--fs-title)] text-[var(--text-hi)]">
                    {formatEth(pressing.floorPrice)}
                  </dd>
                </div>
              )}
            </dl>

            {/* The perks it unlocks: short scannable lines, NOT prose, NOT a card grid. */}
            <div className="flex flex-col gap-[var(--space-sm)]">
              <p
                className={cn(
                  "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
                  "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
                  "text-[var(--text-low)]",
                )}
              >
                What the edition unlocks
              </p>
              <ul className="flex flex-col gap-1.5">
                {perks.map((perk) => (
                  <li
                    key={perk.id}
                    className="flex items-baseline gap-2 font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-mid)]"
                  >
                    <span aria-hidden="true" className="mt-1 size-1.5 shrink-0 rounded-[var(--r-full)] bg-[var(--ink-marigold)]" />
                    <span className="text-[var(--text-hi)]">{perk.label}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* On-chain facts: the ONLY mono on this surface, copyable. */}
            <div className="flex flex-wrap gap-2">
              <OnChainFact
                label="Contract"
                value={pressing.contractAddress}
                kind="address"
                href={explorerHref}
              />
              <OnChainFact
                label="Token ids"
                value={`#${pressing.tokenIdRange.start}-${pressing.tokenIdRange.end}`}
                kind="token-id"
                truncate={false}
              />
              <OnChainFact label="Standard" value={pressing.tokenStandard} kind="standard" />
            </div>

            {/* The CTAs. */}
            <div className="flex flex-wrap items-center gap-[var(--space-sm)]">
              <Button render={<Link href={`/drop/${drop.slug}`} />} className="btn-ink">
                Mint this edition
              </Button>
              <Button
                variant="ghost"
                render={<Link href={`/pressings/${pressing.slug}`} />}
                className="btn-ghost"
              >
                Read the pressing
              </Button>
              {marketplaceHref && (
                <a
                  href={marketplaceHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    "underline-draw inline-flex items-center font-[family-name:var(--font-body)]",
                    "text-[length:var(--fs-body)] text-[var(--text-mid)] hover:text-[var(--text-hi)]",
                  )}
                >
                  View on the marketplace
                </a>
              )}
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}

// ---------------------------------------------------------------------------
// LOADING skeleton: warm Surface-1 blocks at the section's dimensions. Holds
// layout so the orchestrated load does not shift. No infinite shimmer (banned).
// ---------------------------------------------------------------------------

export function FeaturedDropSkeleton() {
  return (
    <Section aria-hidden="true">
      <Container width="wide">
        <DropHeading />
        <div className="grid gap-[var(--space-xl)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="mx-auto w-full max-w-[min(92vw,520px)]">
            <div className="aspect-square w-full rounded-[var(--r-lg)] border border-[var(--border-hairline)] bg-[color-mix(in_oklch,var(--surface-2)_70%,var(--ground)_30%)]" />
          </div>
          <div className="flex flex-col gap-[var(--space-lg)]">
            <div className="h-3 w-1/3 rounded-[var(--r-xs)] bg-[var(--surface-2)]" />
            <div className="h-12 w-2/3 rounded-[var(--r-xs)] bg-[var(--surface-2)]" />
            <div className="h-5 w-1/2 rounded-[var(--r-xs)] bg-[var(--surface-2)]" />
            <div className="h-24 w-full rounded-[var(--r-sm)] bg-[var(--surface-2)]" />
            <div className="h-20 w-full rounded-[var(--r-sm)] bg-[var(--surface-2)]" />
            <div className="flex gap-2">
              <div className="h-11 w-40 rounded-[var(--r-sm)] bg-[var(--surface-2)]" />
              <div className="h-11 w-40 rounded-[var(--r-sm)] bg-[var(--surface-2)]" />
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}

// ---------------------------------------------------------------------------
// EMPTY: no live drop. Degrade gracefully to honest copy (acknowledge, value,
// action), never a blank slot or a fake countdown.
// ---------------------------------------------------------------------------

export function FeaturedDropEmpty({
  lastPressingTitle,
  lastSoldOutDays,
  nextSlug,
}: {
  lastPressingTitle?: string;
  lastSoldOutDays?: number;
  nextSlug?: string;
}) {
  return (
    <Section aria-labelledby="featured-drop-heading">
      <Container width="wide">
        <div id="featured-drop-heading">
          <DropHeading />
        </div>
        <div
          className={cn(
            "flex max-w-[64ch] flex-col gap-[var(--space-md)] rounded-[var(--r-lg)]",
            "border border-[var(--border-hairline)] bg-[var(--surface-1)] p-[var(--space-xl)]",
          )}
        >
          <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
            {"No drop is live right now. "}
            {lastPressingTitle && lastSoldOutDays
              ? `${lastPressingTitle} sold out in ${lastSoldOutDays} days. The next pressing is in the cutting room.`
              : "The next pressing is in the cutting room."}
          </p>
          <div className="flex flex-wrap items-center gap-[var(--space-sm)]">
            <Button render={<Link href="/pressings" />} className="btn-ink">
              Browse the catalog
            </Button>
            {nextSlug && (
              <Button
                variant="ghost"
                render={<Link href={`/pressings/${nextSlug}`} />}
                className="btn-ghost"
              >
                See what is coming
              </Button>
            )}
          </div>
        </div>
      </Container>
    </Section>
  );
}

// ---------------------------------------------------------------------------
// ERROR: the drop could not resolve from the adapter. The page still renders the
// label story and CTAs; this block shows an in-voice fallback with a working
// catalog link, never a broken image or a placeholder div.
// ---------------------------------------------------------------------------

export function FeaturedDropError() {
  return (
    <Section aria-labelledby="featured-drop-heading">
      <Container width="wide">
        <div id="featured-drop-heading">
          <DropHeading />
        </div>
        <div
          className={cn(
            "flex max-w-[64ch] flex-col gap-[var(--space-md)] rounded-[var(--r-lg)]",
            "border border-[var(--border-hairline)] bg-[var(--surface-1)] p-[var(--space-xl)]",
          )}
        >
          <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
            We could not load the current drop just now. Browse the catalog while we
            sort it out, every pressing is still there to dig through.
          </p>
          <div>
            <Button render={<Link href="/pressings" />} className="btn-ink">
              Browse the catalog
            </Button>
          </div>
        </div>
      </Container>
    </Section>
  );
}

export default FeaturedDrop;
