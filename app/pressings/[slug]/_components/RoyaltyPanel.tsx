// app/pressings/[slug]/_components/RoyaltyPanel.tsx
//
// ARTIST + ROYALTY SPLIT (briefs/pressing-detail.md §5, the mission surface; DESIGN.md
// Principle 4 "pay the artist, and show it"). The licensed artist/estate is named, with a
// short specific credit, and the resale royalty split is made legible: the percentage
// split between Substrata and the artist/estate and the total resale royalty (e.g.
// Substrata 40 / estate 60, total resale royalty 7.5%). The layout FAVORS the artist's
// cut: the headline number is the share that goes to the artist/estate, surfaced large.
//
// DATA-VIZ (brief Design Direction, client-decisions item 9c): the split bar uses the ink
// palette and grain, never default chart-library blues. Marigold is the artist/estate
// share (the brand warmth, the cut that matters), the label's own share is a muted warm
// surface tone, the bar is soft-square. Color is reinforcement; the percentages are stated
// in words/figures next to each segment, so the meaning never rides on color alone.
//
// TYPOGRAPHY: splits and percentages are the label's numbers, Spectral tabular figures,
// NEVER mono.
//
// Server component. The split recipients come from the seed's royaltySplit.

import * as React from "react";
import { cn } from "@/lib/utils";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import type { Pressing, Recipient, RecipientRole } from "@/lib/data/types";
import { formatPercent } from "./format";

const ROLE_LABEL: Record<RecipientRole, string> = {
  artist: "Artist",
  estate: "Estate",
  "arranger-estate": "Arranger estate",
  label: "Label",
  "licensing-partner": "Licensing partner",
};

// The segment color for a recipient: the artist/estate cut is marigold (the cut that
// matters); the arranger/licensing partner is coral (the second ink); the label is a
// muted warm surface tone. Never chart blues.
function segmentColor(role: RecipientRole, index: number): string {
  if (role === "label") return "var(--surface-2)";
  if (role === "artist" || role === "estate") return "var(--ink-marigold)";
  if (role === "arranger-estate" || role === "licensing-partner") return "var(--ink-coral)";
  // Fallback alternation stays in palette.
  return index % 2 === 0 ? "var(--ink-marigold)" : "var(--ink-coral)";
}

function isArtistSide(role: RecipientRole): boolean {
  return role !== "label";
}

export function RoyaltyPanel({ pressing }: { pressing: Pressing }) {
  const split = pressing.royaltySplit;
  const recipients = split.recipients;

  // The artist/estate side's combined share of the resale royalty (the cut that matters).
  const artistShare = recipients
    .filter((r) => isArtistSide(r.role))
    .reduce((sum, r) => sum + r.splitPercent, 0);

  // The primary credited name (the first non-label recipient), for the headline.
  const primary: Recipient | undefined = recipients.find((r) => isArtistSide(r.role));

  // Empty split (an upcoming pressing whose split is not configured yet): show the
  // mission plainly without fabricating numbers.
  if (recipients.length === 0) {
    return (
      <Section aria-labelledby="royalty-heading" className="border-t border-[var(--border-hairline)] bg-[var(--ground-oxblood)]">
        <Container width="wide" className="flex max-w-[68ch] flex-col gap-[var(--space-md)]">
          <p className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)] text-[var(--ink-coral)]">
            Pay the artist
          </p>
          <h2
            id="royalty-heading"
            className="font-[family-name:var(--font-display)] text-[length:var(--fs-headline)] font-bold leading-[var(--lh-headline)] tracking-[var(--ls-headline)] text-[var(--text-hi)]"
          >
            The resale split is still being set with {pressing.artist}.
          </h2>
          <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
            This pressing is not open yet. When it is, every secondhand sale will route a
            resale royalty back to the artist, the same way it does for every Substrata
            pressing. The split will be on record here before the first copy is minted.
          </p>
        </Container>
      </Section>
    );
  }

  return (
    <Section
      aria-labelledby="royalty-heading"
      className="border-t border-[var(--border-hairline)] bg-[var(--ground-oxblood)]"
    >
      <Container width="wide" className="grid gap-[var(--space-xl)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center">
        {/* The mission lede + the headline number (the artist's cut, surfaced large). */}
        <div className="flex flex-col gap-[var(--space-md)]">
          <p className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)] text-[var(--ink-coral)]">
            Pay the artist, and show it
          </p>
          <h2
            id="royalty-heading"
            className={cn(
              "font-[family-name:var(--font-display)] font-bold",
              "text-[length:var(--fs-headline)] leading-[var(--lh-headline)] tracking-[var(--ls-headline)]",
              "text-[var(--text-hi)]",
            )}
          >
            {primary ? primary.name.replace(/\s*\(.*\)$/, "") : pressing.artist} earns on
            every resale.
          </h2>
          <p className="max-w-[56ch] font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
            Every secondhand sale carries a {formatPercent(split.totalRoyaltyPercent)} resale
            royalty, and most of it goes to the people who made the record. That split is the
            reason this whole thing exists, so it is not buried in a settings page. It is
            right here.
          </p>

          {/* The headline: the artist/estate's share of the royalty, large in Spectral. */}
          <div className="mt-1 flex flex-wrap items-baseline gap-x-[var(--space-lg)] gap-y-2 border-t border-[var(--border-hairline)] pt-[var(--space-md)] tabular-nums">
            <div className="flex flex-col">
              <span className="font-[family-name:var(--font-body)] text-[clamp(2rem,4vw,3rem)] font-semibold leading-none text-[var(--ink-marigold)]">
                {formatPercent(artistShare)}
              </span>
              <span className="mt-1 font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]">
                of the royalty to the artist side
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-[family-name:var(--font-body)] text-[clamp(2rem,4vw,3rem)] font-semibold leading-none text-[var(--text-hi)]">
                {formatPercent(split.totalRoyaltyPercent)}
              </span>
              <span className="mt-1 font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]">
                total resale royalty
              </span>
            </div>
          </div>
        </div>

        {/* The split made legible: a soft-square ink bar + a per-recipient list. */}
        <div className="flex flex-col gap-[var(--space-md)]">
          {/* The bar: segments in the ink palette, widths = split percent. The
              percentages are also stated per row below, so color is reinforcement only. */}
          <div
            className="flex h-10 w-full overflow-hidden rounded-[var(--r-sm)] border border-[var(--border-hairline)]"
            role="img"
            aria-label={`Royalty split: ${recipients
              .map((r) => `${r.name.replace(/\s*\(.*\)$/, "")} ${formatPercent(r.splitPercent)}`)
              .join(", ")}`}
          >
            {recipients.map((r, i) => (
              <div
                key={r.id}
                className="h-full"
                style={{
                  width: `${r.splitPercent}%`,
                  backgroundColor: segmentColor(r.role, i),
                }}
              />
            ))}
          </div>

          {/* The per-recipient rows: name, role, the cut. Spectral tabular, never mono. */}
          <ul className="flex flex-col gap-1.5">
            {recipients.map((r, i) => (
              <li
                key={r.id}
                className="flex items-baseline justify-between gap-3 border-b border-[var(--border-hairline)] pb-1.5 last:border-b-0"
              >
                <span className="flex min-w-0 items-baseline gap-2">
                  <span
                    aria-hidden="true"
                    className="size-2.5 shrink-0 translate-y-0.5 rounded-[var(--r-xs)]"
                    style={{ backgroundColor: segmentColor(r.role, i) }}
                  />
                  <span className="min-w-0">
                    <span className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-hi)]">
                      {r.name.replace(/\s*\(.*\)$/, "")}
                    </span>
                    <span className="ml-2 font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]">
                      {ROLE_LABEL[r.role]}
                    </span>
                  </span>
                </span>
                <span className="shrink-0 font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-hi)] tabular-nums">
                  {formatPercent(r.splitPercent)}
                </span>
              </li>
            ))}
          </ul>
          <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-low)] tabular-nums">
            Shares are of the {formatPercent(split.totalRoyaltyPercent)} resale royalty, not
            of the sale price.
          </p>
        </div>
      </Container>
    </Section>
  );
}

export default RoyaltyPanel;
