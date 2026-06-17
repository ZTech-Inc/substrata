// app/pressings/[slug]/_components/PressingHero.tsx
//
// The hero / object block (briefs/pressing-detail.md §5 "Hero / object block"). Leads
// with the record as a physical, owned thing: a large hero generative jacket
// (--r-lg, the big cover frame) with the riso misregistration on its frame, set
// against the oxblood ground; alongside it the pressing title (Big Shoulders Display,
// poster-sized), artist (Spectral title), the format/year eyebrow (Label), and a
// tight headline fact strip (run + remaining, floor + last-sale, status, price) all
// in Spectral tabular figures (never mono). The primary, status-dependent CTA sits
// here with supply/price shown plainly beside it before any action.
//
// The hero carries the foil-numbered ObiBand across the jacket's lower edge (the
// representative copy's edition number) so the object reads as a real reissue jacket.
//
// MOTION HOOKS (light craft pass; Phase 4.5 owns the real develop): the jacket
// wrapper carries data-motion="hero-develop" and the CoverTile inside already exposes
// the motion-plan named ids (#cover-base, #cover-second-pass, #cover-grain,
// #platter-disc, #tonearm). Phase 4.5 reuses the §1 signature timeline (genuine
// register, no verdict branch) to develop the second ink pass on load. The hero fact
// strip carries data-load-step so the load orchestration can settle it.
//
// Server component (no client hooks). The status drives the CTA verb and whether the
// mint entry is live, disabled (warm-grey), or retired to a secondary-market path.

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { CoverTile } from "@/components/collection/CoverTile";
import { ObiBand } from "@/components/brand/ObiBand";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import type { Pressing, CoverVariant, Status } from "@/lib/data/types";
import {
  pad3,
  formatEth,
  ethToUsd,
  formatMatic,
  formatReleaseDate,
  GENRE_LABEL,
  obiCodeFor,
} from "./format";

// ---------------------------------------------------------------------------
// Status -> hero presentation. The primary CTA verb + the supply line tone, and a
// short status word reinforced by a small mark (never color alone).
// ---------------------------------------------------------------------------

type HeroCtaKind = "mint" | "claim" | "sold-out" | "secondary" | "soon";

interface HeroPresentation {
  /** The status word shown in the pill (explicit, reinforced by a mark). */
  word: string;
  /** What the primary CTA does. */
  kind: HeroCtaKind;
  /** The CTA verb + object. */
  cta: string;
  /** The pill tone class (marigold live / warm claimable / warm-grey retired). */
  pill: string;
  /** The small reinforcing mark color. */
  mark: string;
}

const HERO_PRESENTATION: Record<Status, HeroPresentation> = {
  minting: {
    word: "Minting now",
    kind: "mint",
    cta: "Mint the edition",
    pill: "border-[var(--ink-marigold)] text-[var(--ink-marigold)]",
    mark: "bg-[var(--ink-marigold)]",
  },
  claimable: {
    word: "Claimable",
    kind: "claim",
    cta: "Claim your copy",
    pill: "border-[var(--ink-marigold-dim)] text-[var(--ink-marigold-dim)]",
    mark: "bg-[var(--ink-marigold-dim)]",
  },
  "sold-out": {
    word: "Sold out",
    kind: "sold-out",
    cta: "View on the secondary market",
    pill: "border-[var(--border-hairline)] text-[var(--text-low)]",
    mark: "bg-[var(--text-low)]",
  },
  secondary: {
    word: "Secondary market",
    kind: "secondary",
    cta: "View on the secondary market",
    pill: "border-[var(--border-hairline)] text-[var(--text-mid)]",
    mark: "bg-[var(--text-mid)]",
  },
  upcoming: {
    word: "Pressing soon",
    kind: "soon",
    cta: "Pressing soon",
    pill: "border-[var(--border-hairline)] text-[var(--text-mid)]",
    mark: "bg-[var(--text-mid)]",
  },
  draft: {
    word: "Draft",
    kind: "soon",
    cta: "Pressing soon",
    pill: "border-[var(--border-hairline)] text-[var(--text-low)]",
    mark: "bg-[var(--text-low)]",
  },
};

// A labelled stat in the fact strip: the label's number in Spectral tabular figures.
function Stat({
  label,
  children,
  sub,
}: {
  label: string;
  children: React.ReactNode;
  sub?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)] text-[var(--text-low)]">
        {label}
      </dt>
      <dd className="font-[family-name:var(--font-body)] text-[length:var(--fs-title)] leading-tight text-[var(--text-hi)] tabular-nums">
        {children}
        {sub && (
          <span className="ml-1 text-[length:var(--fs-body)] text-[var(--text-low)]">{sub}</span>
        )}
      </dd>
    </div>
  );
}

export interface PressingHeroProps {
  pressing: Pressing;
  /** The representative hero variant (the scarce copy when one exists). */
  heroVariant: CoverVariant;
  /** The 1-based edition number of the hero variant within the run. */
  heroEdition: number;
  /** Whether a live drop exists for this pressing (drives the mint CTA routing). */
  hasDrop: boolean;
  /** The drop slug to route into (defaults to the pressing slug). */
  dropSlug: string;
  /** Marketplace href for the sold-out / secondary path. */
  marketplaceHref: string;
}

export function PressingHero({
  pressing,
  heroVariant,
  heroEdition,
  hasDrop,
  dropSlug,
  marketplaceHref,
}: PressingHeroProps) {
  const present = HERO_PRESENTATION[pressing.status];
  const minted = pressing.runSize - pressing.remaining;
  const canMint =
    (pressing.status === "minting" || pressing.status === "claimable") &&
    hasDrop &&
    pressing.remaining > 0;

  return (
    <Section
      aria-labelledby="pressing-hero-heading"
      data-motion="hero-section"
      className="border-b border-[var(--border-hairline)] bg-[var(--ground-oxblood)]"
    >
      <Container width="wide">
        <div className="grid gap-[var(--space-xl)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center">
          {/* The hero jacket: the live generative cover in a --r-lg frame, with the
              obi band across the lower edge. data-motion="hero-develop" is the
              Phase 4.5 develop hook; the CoverTile exposes the motion ids inside. */}
          <div className="relative mx-auto w-full max-w-[min(92vw,540px)]">
            <div
              data-motion="hero-develop"
              className={cn(
                "rounded-[var(--r-lg)] border border-[var(--border-hairline)]",
                "bg-[var(--ground)] p-[clamp(10px,1.6vw,16px)] shadow-[var(--shadow-resting-jacket)]",
              )}
            >
              <div className="relative aspect-square w-full overflow-hidden rounded-[var(--r-md)] bg-[var(--ground-oxblood)]">
                <CoverTile
                  seed={heroVariant.seed}
                  variant={heroVariant}
                  theme="dim"
                  size={540}
                  idSuffix="hero"
                  alt={`Generative riso cover for ${pressing.title} by ${pressing.artist}, pressing ${pad3(heroEdition)} of ${pressing.runSize}`}
                />
              </div>
              {/* The foil-numbered obi across the jacket's lower edge. */}
              <div className="mt-[clamp(10px,1.6vw,16px)]">
                <ObiBand
                  code={obiCodeFor(pressing)}
                  editionNumber={heroEdition}
                  runSize={pressing.runSize}
                  tagline={`${GENRE_LABEL[pressing.genre]}, ${pressing.format}`}
                />
              </div>
            </div>
          </div>

          {/* The fact column. */}
          <div className="flex flex-col gap-[var(--space-lg)]">
            {/* Eyebrow + status pill. */}
            <div className="flex flex-wrap items-center gap-x-[var(--space-md)] gap-y-2">
              <p className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)] text-[var(--text-low)]">
                {GENRE_LABEL[pressing.genre]} / {pressing.format} / {pressing.year}
              </p>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-[var(--r-xs)] border px-2 py-0.5",
                  "font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
                  present.pill,
                )}
              >
                <span aria-hidden="true" className={cn("size-1.5 rounded-[var(--r-full)]", present.mark)} />
                {present.word}
              </span>
            </div>

            {/* Title (Display, poster-sized) + artist (Spectral). */}
            <div className="flex flex-col gap-2">
              <h1
                id="pressing-hero-heading"
                className="font-[family-name:var(--font-display)] text-[length:var(--fs-display)] font-extrabold leading-[var(--lh-display)] tracking-[var(--ls-display)] text-[var(--text-hi)]"
              >
                {pressing.title}
              </h1>
              <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-title)] leading-[var(--lh-body)] text-[var(--text-mid)]">
                {pressing.artist}
              </p>
            </div>

            {/* The tight headline fact strip: run/remaining, floor, last-sale, price.
                Spectral tabular, never mono. data-load-step="5" lets the load settle it. */}
            <dl
              data-load-step="5"
              className={cn(
                "grid grid-cols-2 gap-x-[var(--space-lg)] gap-y-[var(--space-md)] sm:grid-cols-3",
                "border-y border-[var(--border-hairline)] py-[var(--space-md)]",
              )}
            >
              {pressing.status === "upcoming" ? (
                <Stat label="Run">{pressing.runSize}<span className="ml-1 text-[length:var(--fs-body)] text-[var(--text-low)]">copies</span></Stat>
              ) : pressing.remaining > 0 ? (
                <Stat label="Remaining">
                  {pressing.remaining}
                  <span className="ml-1 text-[length:var(--fs-body)] text-[var(--text-low)]">of {pressing.runSize}</span>
                </Stat>
              ) : (
                <Stat label="Run">
                  <span className="text-[var(--text-mid)]">Sold out of {pressing.runSize}</span>
                </Stat>
              )}

              {pressing.status === "upcoming" ? (
                <Stat label="Opens">
                  <span className="text-[length:var(--fs-body)] text-[var(--text-hi)]">
                    {formatReleaseDate(pressing.releaseDate)}
                  </span>
                </Stat>
              ) : (
                <Stat label="Minted">{minted}</Stat>
              )}

              {canMint ? (
                <Stat label="Mint price">{formatMatic(pressing.price)}</Stat>
              ) : pressing.floorPrice !== undefined ? (
                <Stat label="Secondary floor">
                  {formatEth(pressing.floorPrice)}
                  <span className="ml-1 text-[length:var(--fs-body)] text-[var(--text-low)]">{ethToUsd(pressing.floorPrice)}</span>
                </Stat>
              ) : (
                <Stat label="Mint price">{formatMatic(pressing.price)}</Stat>
              )}

              {pressing.lastSalePrice !== undefined && pressing.status !== "upcoming" && (
                <Stat label="Last sale">{formatEth(pressing.lastSalePrice)}</Stat>
              )}
            </dl>

            {/* Primary CTA + the plain supply/price line beside it, before any action.
                Status-driven: live mint/claim is the marigold primary into /drop;
                sold-out / secondary route to the marketplace; upcoming is a warm-grey
                disabled button (never pale marigold) with a release line. */}
            <div className="flex flex-col gap-[var(--space-sm)]">
              <div className="flex flex-wrap items-center gap-[var(--space-sm)]">
                {present.kind === "mint" || present.kind === "claim" ? (
                  // Mintable: route into the drop (the wallet connect lives there, not here).
                  <Button render={<Link href={`/drop/${dropSlug}`} />} className="btn-ink">
                    {present.cta}
                  </Button>
                ) : present.kind === "sold-out" || present.kind === "secondary" ? (
                  <Button
                    render={
                      <a href={marketplaceHref} target="_blank" rel="noopener noreferrer" />
                    }
                    className="btn-ink"
                  >
                    {present.cta}
                  </Button>
                ) : (
                  // Upcoming / draft: warm-grey disabled treatment, ink stripped (the
                  // Button variant owns the disabled look; no .btn-ink so a disabled
                  // control never picks up the hover-overprint or active depress).
                  <Button disabled aria-disabled>
                    {present.cta}
                  </Button>
                )}

                <Button variant="ghost" render={<Link href="#gallery" />} className="btn-ghost">
                  See the variants
                </Button>
              </div>

              {/* The plain supply/price line restated next to the CTA. */}
              <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)] tabular-nums">
                {present.kind === "mint" || present.kind === "claim" ? (
                  pressing.remaining > 0 ? (
                    <>
                      {pressing.remaining} of {pressing.runSize} left at {formatMatic(pressing.price)} each.
                    </>
                  ) : (
                    <>This run has fully minted. The copies trade on the secondary market now.</>
                  )
                ) : present.kind === "soon" ? (
                  <>This pressing opens {formatReleaseDate(pressing.releaseDate)}. No copies are minted yet.</>
                ) : (
                  <>
                    {pressing.runSize} copies pressed, all minted.
                    {pressing.floorPrice !== undefined
                      ? ` Floor is ${formatEth(pressing.floorPrice)} on the secondary market.`
                      : ""}
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}

export default PressingHero;
