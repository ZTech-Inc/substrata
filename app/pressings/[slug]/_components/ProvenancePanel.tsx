// app/pressings/[slug]/_components/ProvenancePanel.tsx
//
// PROVENANCE + SECONDARY-MARKET STATS (briefs/pressing-detail.md §5 "Provenance +
// secondary-market stats"). Presented with archive-label calm, the authority of a
// catalogued artifact, not a marketplace listing: where the pressing came from, the
// licensed source (the estate/label it was licensed from), the reissue lineage, and the
// secondary-market floor / last-sale. This is Marcus's "check provenance before buying
// secondhand" surface.
//
// PRIVACY (client-decisions item 9b): no private PII. The pressing-level provenance names
// the licensed source and the lineage; it does NOT expose collector wallet addresses or
// owner identities (those are the collector's private data, surfaced only on /collector
// for the owner). Ownership/transfer HISTORY at the pressing level is summarized honestly
// (copies minted, copies on the secondary market) without naming holders.
//
// Server component. Floor/last-sale are the label's numbers (Spectral tabular, never mono);
// the only mono on this surface is reused from the facts block above, not here.

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import type { Pressing } from "@/lib/data/types";
import { formatEth, ethToUsd, formatReleaseDate } from "./format";

// The licensed source: the estate / artist the reissue was licensed from, drawn from
// the royalty split's non-label recipients (the people the mission pays).
function licensedSource(pressing: Pressing): string {
  const nonLabel = pressing.royaltySplit.recipients.filter((r) => r.role !== "label");
  if (nonLabel.length === 0) return pressing.artist;
  return nonLabel.map((r) => r.name).join(" and ");
}

// A single provenance fact line (an archive object-label row).
function FactLine({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 border-b border-[var(--border-hairline)] py-[var(--space-sm)] last:border-b-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-[var(--space-lg)]">
      <dt className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)] sm:w-44 sm:shrink-0">
        {term}
      </dt>
      <dd className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-hi)] sm:flex-1 sm:text-right">
        {children}
      </dd>
    </div>
  );
}

export function ProvenancePanel({ pressing }: { pressing: Pressing }) {
  const minted = pressing.runSize - pressing.remaining;
  const source = licensedSource(pressing);
  const isReissue = /reissue/i.test(pressing.format);

  return (
    <Section aria-labelledby="provenance-heading" className="border-t border-[var(--border-hairline)]">
      <Container width="wide" className="grid gap-[var(--space-xl)] lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-start">
        {/* The intro, archive-label calm. */}
        <div className="flex flex-col gap-[var(--space-sm)]">
          <p className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)] text-[var(--ink-marigold)]">
            Provenance
          </p>
          <h2
            id="provenance-heading"
            className={cn(
              "font-[family-name:var(--font-display)] font-bold",
              "text-[length:var(--fs-headline)] leading-[var(--lh-headline)] tracking-[var(--ls-headline)]",
              "text-[var(--text-hi)]",
            )}
          >
            Where this pressing comes from.
          </h2>
          <p className="max-w-[56ch] font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
            Buying secondhand? Read the lineage first. The licensed source and the run are
            on record, and a tap on the jacket confirms a specific numbered copy in about
            two seconds.
          </p>
          <p className="mt-1">
            <Link
              href="/verify"
              className="underline-draw font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--ink-marigold)] hover:text-[var(--text-hi)]"
            >
              Verify a copy you are holding
            </Link>
          </p>
        </div>

        {/* The object-label facts. */}
        <dl className="flex flex-col rounded-[var(--r-md)] border border-[var(--border-hairline)] bg-[var(--surface-1)] px-[var(--space-lg)] py-[var(--space-sm)] shadow-[var(--shadow-resting-jacket)]">
          <FactLine term="Licensed from">{source}</FactLine>
          <FactLine term="Original release">
            {isReissue
              ? `${pressing.year}, reissued as this pressing`
              : `${pressing.year}, this original pressing`}
          </FactLine>
          <FactLine term="Edition opened">{formatReleaseDate(pressing.releaseDate)}</FactLine>
          <FactLine term="Run">
            <span className="tabular-nums">
              {minted} of {pressing.runSize} minted
              {pressing.remaining > 0 ? `, ${pressing.remaining} unminted` : ", fully minted"}
            </span>
          </FactLine>
          {pressing.floorPrice !== undefined && (
            <FactLine term="Secondary floor">
              <span className="tabular-nums">
                {formatEth(pressing.floorPrice)}{" "}
                <span className="text-[var(--text-low)]">{ethToUsd(pressing.floorPrice)}</span>
              </span>
            </FactLine>
          )}
          {pressing.lastSalePrice !== undefined && (
            <FactLine term="Last sale">
              <span className="tabular-nums">
                {formatEth(pressing.lastSalePrice)}{" "}
                <span className="text-[var(--text-low)]">{ethToUsd(pressing.lastSalePrice)}</span>
              </span>
            </FactLine>
          )}
        </dl>
      </Container>
    </Section>
  );
}

export default ProvenancePanel;
