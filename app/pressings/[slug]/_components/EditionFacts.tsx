"use client";

// app/pressings/[slug]/_components/EditionFacts.tsx
//
// EDITION METADATA + ON-CHAIN FACTS (briefs/pressing-detail.md §5 "Edition metadata +
// on-chain facts"). The digital edition's facts via the single OnChainFact component:
// contract address, token standard (ERC-1155), token-id range, and the IPFS/Arweave
// metadata URI (CID), all monospace (Spline Sans Mono), middle-ellipsis truncated,
// copyable with the mechanical stamp confirmation, linking to PolygonScan / OpenSea /
// Magic Eden. MONOSPACE APPEARS HERE AND NOWHERE ELSE ON THE PAGE (the Mono-Is-On-Chain
// -Only Rule). Supply / remaining / price and the release date around these facts are
// the LABEL's numbers, set in Spectral tabular figures, never mono.
//
// FACTS-ONLY ERROR (brief §6): if the on-chain facts cannot render, the rest of the page
// still reads and THIS block shows its own coral-reinforced "could not load the chain
// data" inline message with a retry, without taking down the page. Implemented as a small
// error boundary around the facts: a malformed/missing on-chain value falls back to the
// inline retry rather than throwing through to the route error boundary. (The seed always
// resolves; this is the resilience contract the brief names.)
//
// Client component because it owns the small error-boundary state and the retry. The
// OnChainFact pills are themselves client (copy interaction); they render fine here.

import * as React from "react";
import { cn } from "@/lib/utils";
import { OnChainFact } from "@/components/OnChainFact";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import type { Pressing } from "@/lib/data/types";
import {
  formatReleaseDate,
  explorerHref,
  openseaHref,
  magicEdenHref,
  metadataHref,
} from "./format";

// ---------------------------------------------------------------------------
// A tiny error boundary scoped to the facts grid. If the on-chain facts fail to
// render, it shows the inline coral retry instead of bubbling to the route error.
// ---------------------------------------------------------------------------

interface FactsBoundaryProps {
  children: React.ReactNode;
  onRetry: () => void;
}

interface FactsBoundaryState {
  failed: boolean;
}

class FactsBoundary extends React.Component<FactsBoundaryProps, FactsBoundaryState> {
  constructor(props: FactsBoundaryProps) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError(): FactsBoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error("On-chain facts failed to render:", error);
  }

  reset() {
    this.setState({ failed: false });
  }

  render() {
    if (this.state.failed) {
      return (
        <div
          role="alert"
          className={cn(
            "flex flex-col gap-[var(--space-sm)] rounded-[var(--r-md)]",
            "border border-[var(--ink-coral)] bg-[color-mix(in_oklch,var(--ink-coral)_10%,var(--surface-1))]",
            "p-[var(--space-md)]",
          )}
        >
          <p className="flex items-center gap-2 font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--ink-coral)]">
            <span aria-hidden="true" className="size-1.5 rounded-[var(--r-full)] bg-[var(--ink-coral)]" />
            Could not load the chain data
          </p>
          <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
            The contract and token details did not come back just now. The rest of the
            pressing is fine. Try the facts again in a moment.
          </p>
          <div>
            <Button
              size="sm"
              onClick={() => {
                this.reset();
                this.props.onRetry();
              }}
              className="btn-ink"
            >
              Try again
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// A labeled label's-number stat (Spectral tabular, never mono).
function LabelNumber({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]">
        {label}
      </dt>
      <dd className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-hi)] tabular-nums">
        {children}
      </dd>
    </div>
  );
}

export function EditionFacts({ pressing }: { pressing: Pressing }) {
  // A retry key forces the OnChainFact subtree to remount on retry.
  const [retryKey, setRetryKey] = React.useState(0);

  const polygonscan = explorerHref(pressing);
  const opensea = openseaHref(pressing);
  const magicEden = magicEdenHref(pressing);
  const metadata = metadataHref(pressing);
  const minted = pressing.runSize - pressing.remaining;

  return (
    <Section aria-labelledby="edition-heading" className="border-t border-[var(--border-hairline)]">
      <Container width="wide" className="flex flex-col gap-[var(--space-lg)]">
        <div className="flex flex-col gap-[var(--space-sm)]">
          <p className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)] text-[var(--ink-marigold)]">
            On the chain
          </p>
          <h2
            id="edition-heading"
            className={cn(
              "font-[family-name:var(--font-display)] font-bold",
              "text-[length:var(--fs-headline)] leading-[var(--lh-headline)] tracking-[var(--ls-headline)]",
              "text-[var(--text-hi)]",
            )}
          >
            The digital edition, in plain facts.
          </h2>
          <p className="max-w-[68ch] font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
            The twin to the record lives as an ERC-1155 edition on Polygon. Here is its
            contract, the token ids for the run, and where its art and metadata are pinned.
            Copy any of it; it links straight to the explorer and the marketplaces.
          </p>
        </div>

        <div className="grid gap-[var(--space-xl)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          {/* The label's numbers around the facts: Spectral tabular, never mono. */}
          <dl className="grid grid-cols-2 gap-x-[var(--space-lg)] gap-y-[var(--space-md)] self-start sm:grid-cols-3">
            <LabelNumber label="Run size">{pressing.runSize}</LabelNumber>
            <LabelNumber label="Minted">{minted}</LabelNumber>
            <LabelNumber label="Remaining">{pressing.remaining}</LabelNumber>
            <LabelNumber label="Edition opened">
              {formatReleaseDate(pressing.releaseDate)}
            </LabelNumber>
            <LabelNumber label="Chain">Polygon</LabelNumber>
            <LabelNumber label="Metadata">
              {pressing.metadataPinned ? "Pinned" : "Pinning"}
            </LabelNumber>
          </dl>

          {/* The on-chain facts: the only mono on the page, copyable, with explorer links.
              Wrapped in the facts-only boundary so a chain blip never takes down the page. */}
          <FactsBoundary onRetry={() => setRetryKey((k) => k + 1)}>
            <div key={retryKey} className="flex flex-col gap-[var(--space-sm)]">
              <p className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]">
                On-chain facts
              </p>
              <div className="flex flex-wrap gap-2">
                <OnChainFact
                  label="Contract"
                  value={pressing.contractAddress}
                  kind="address"
                  href={polygonscan}
                />
                <OnChainFact label="Standard" value={pressing.tokenStandard} kind="standard" />
                <OnChainFact
                  label="Token ids"
                  value={`#${pressing.tokenIdRange.start}-${pressing.tokenIdRange.end}`}
                  kind="token-id"
                  truncate={false}
                />
                {pressing.metadataUri && (
                  <OnChainFact
                    label="Metadata"
                    value={pressing.metadataUri}
                    kind="uri"
                    href={metadata}
                  />
                )}
              </div>

              {/* Marketplace links, plain editorial underline-draw links (not mono). */}
              <div className="mt-1 flex flex-wrap items-center gap-x-[var(--space-md)] gap-y-1">
                <span className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]">
                  Trades on
                </span>
                <a
                  href={opensea}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline-draw font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-mid)] hover:text-[var(--text-hi)]"
                >
                  OpenSea
                </a>
                <a
                  href={magicEden}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline-draw font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-mid)] hover:text-[var(--text-hi)]"
                >
                  Magic Eden
                </a>
              </div>
            </div>
          </FactsBoundary>
        </div>
      </Container>
    </Section>
  );
}

export default EditionFacts;
