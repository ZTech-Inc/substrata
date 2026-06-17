// app/pressings/[slug]/_components/PerksAndMint.tsx
//
// PERKS BLOCK (briefs/pressing-detail.md §5 "Perks block") + MINT/CLAIM ENTRY repeated at
// the foot (§5 "Mint/claim entry (repeated at the foot)").
//
// Perks: the 2 to 4 concrete music-real perks attached to this pressing (unreleased stems,
// a 24-bit master download, early access to the next pressing, a numbered riso print).
// Short and scannable, NOT prose stuffed into a card, no "exclusive Discord role" filler.
// On the public detail page (no connected collector), perks read as "what the edition
// unlocks" (the populated default); the owned/claimable lock state lives on /collector.
//
// Mint/claim entry: a clear path into /drop/[slug] with supply / price / remaining RESTATED,
// so a collector who scrolled the whole page can act without scrolling back. Status-aware:
//   - minting / claimable + a live drop + copies remaining: the marigold primary into /drop.
//   - sold-out / secondary: the mint CTA retires to a secondary-market path (warm, never a
//     washed-out brand color), and the floor/last-sale is restated.
//   - upcoming / draft: a warm-grey DISABLED button (ink stripped, never pale marigold) with
//     a plain release line. No countdown-to-drop theater.
//
// Server component. Numbers are the label's numbers (Spectral tabular, never mono).

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import type { Pressing } from "@/lib/data/types";
import { formatEth, ethToUsd, formatMatic, formatReleaseDate } from "./format";

// ---------------------------------------------------------------------------
// Perks block
// ---------------------------------------------------------------------------

export function PerksBlock({ pressing }: { pressing: Pressing }) {
  const perks = pressing.perks.slice(0, 4);
  if (perks.length === 0) return null;

  return (
    <Section aria-labelledby="perks-heading" className="border-t border-[var(--border-hairline)]">
      <Container width="wide" className="flex flex-col gap-[var(--space-lg)]">
        <div className="flex flex-col gap-[var(--space-sm)]">
          <p className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)] text-[var(--ink-marigold)]">
            What the edition unlocks
          </p>
          <h2
            id="perks-heading"
            className={cn(
              "font-[family-name:var(--font-display)] font-bold",
              "text-[length:var(--fs-headline)] leading-[var(--lh-headline)] tracking-[var(--ls-headline)]",
              "text-[var(--text-hi)]",
            )}
          >
            The record opens more than a sleeve.
          </h2>
        </div>

        {/* Short scannable perk lines. A two-column list, each a label + one-line note.
            Not identical icon-heading-blurb cards; a compositor's list. */}
        <ul className="grid gap-x-[var(--space-xl)] gap-y-[var(--space-md)] sm:grid-cols-2">
          {perks.map((perk) => (
            <li
              key={perk.id}
              className="flex flex-col gap-1 border-l-2 border-[var(--ink-marigold)] pl-[var(--space-md)]"
            >
              <span className="font-[family-name:var(--font-body)] text-[length:var(--fs-title)] font-semibold leading-snug text-[var(--text-hi)]">
                {perk.label}
              </span>
              <span className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
                {perk.description}
              </span>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}

// ---------------------------------------------------------------------------
// Mint/claim entry (repeated foot)
// ---------------------------------------------------------------------------

type FootKind = "mint" | "claim" | "secondary" | "soon";

function footKindFor(pressing: Pressing, canMint: boolean): { kind: FootKind; cta: string } {
  if ((pressing.status === "minting" || pressing.status === "claimable") && canMint) {
    return pressing.status === "claimable"
      ? { kind: "claim", cta: "Claim your copy" }
      : { kind: "mint", cta: "Mint the edition" };
  }
  if (pressing.status === "upcoming" || pressing.status === "draft") {
    return { kind: "soon", cta: "Pressing soon" };
  }
  return { kind: "secondary", cta: "View on the secondary market" };
}

export function MintEntry({
  pressing,
  hasDrop,
  dropSlug,
  marketplaceHref,
}: {
  pressing: Pressing;
  hasDrop: boolean;
  dropSlug: string;
  marketplaceHref: string;
}) {
  const canMint =
    (pressing.status === "minting" || pressing.status === "claimable") &&
    hasDrop &&
    pressing.remaining > 0;
  const { kind, cta } = footKindFor(pressing, canMint);

  return (
    <Section aria-labelledby="mint-entry-heading" className="border-t border-[var(--border-hairline)]">
      <Container width="wide">
        <div
          className={cn(
            "flex flex-col gap-[var(--space-lg)] rounded-[var(--r-lg)]",
            "border border-[var(--border-hairline)] bg-[var(--surface-1)] shadow-[var(--shadow-resting-jacket)]",
            "p-[clamp(20px,3vw,40px)]",
            "md:flex-row md:items-center md:justify-between",
          )}
        >
          {/* The restated supply / price line so a scrolled-down reader can act. */}
          <div className="flex flex-col gap-2">
            <h2
              id="mint-entry-heading"
              className="font-[family-name:var(--font-display)] text-[length:var(--fs-headline)] font-bold leading-[var(--lh-headline)] tracking-[var(--ls-headline)] text-[var(--text-hi)]"
            >
              {kind === "mint"
                ? "Ready to mint your copy?"
                : kind === "claim"
                  ? "Claim the copy tied to your record."
                  : kind === "soon"
                    ? "Not open yet."
                    : "This run has sold out."}
            </h2>
            <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)] tabular-nums">
              {kind === "mint" || kind === "claim" ? (
                <>
                  {pressing.remaining} of {pressing.runSize} copies remain at{" "}
                  {formatMatic(pressing.price)} each. You will connect a wallet on the next
                  step, not here.
                </>
              ) : kind === "soon" ? (
                <>This pressing opens {formatReleaseDate(pressing.releaseDate)}.</>
              ) : (
                <>
                  All {pressing.runSize} copies are minted.
                  {pressing.floorPrice !== undefined ? (
                    <>
                      {" "}
                      The secondary floor is {formatEth(pressing.floorPrice)}{" "}
                      <span className="text-[var(--text-low)]">
                        {ethToUsd(pressing.floorPrice)}
                      </span>
                      .
                    </>
                  ) : null}
                </>
              )}
            </p>
          </div>

          {/* The action, status-driven. */}
          <div className="flex shrink-0 flex-wrap items-center gap-[var(--space-sm)]">
            {kind === "mint" || kind === "claim" ? (
              <Button render={<Link href={`/drop/${dropSlug}`} />} size="lg" className="btn-ink">
                {cta}
              </Button>
            ) : kind === "secondary" ? (
              <Button
                render={<a href={marketplaceHref} target="_blank" rel="noopener noreferrer" />}
                size="lg"
                className="btn-ink"
              >
                {cta}
              </Button>
            ) : (
              // Upcoming / draft: warm-grey disabled (the Button variant owns the look;
              // no .btn-ink so the disabled control never gets the hover-overprint).
              <Button disabled aria-disabled size="lg">
                {cta}
              </Button>
            )}
          </div>
        </div>
      </Container>
    </Section>
  );
}

export default MintEntry;
