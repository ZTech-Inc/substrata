// app/drop/[slug]/page.tsx
//
// The mint and claim dApp (briefs/drop.md). The surface where a collector turns a
// record into the thing it unlocks: connect a wallet, see allowlist status, read total
// supply, remaining, and price PLAINLY before touching anything, then mint the next
// numbered edition or claim the specific numbered twin tied to a tag, landing on a
// confirmation that shows the exact token acquired.
//
// SERVER COMPONENT. It awaits the adapter (getAdapter().getDrop / getPressing,
// READ-ONLY) and resolves the page/data states: loading (Suspense skeleton),
// drop-not-found (an in-voice empty state, never a raw 404), and populated. The whole
// interactive flow is a client island (DropView) with a MOCKED tx lifecycle; the
// connect / network picker is the centered WalletConnectModal (the ONLY modal here),
// everything else stays inline. All numbers come from the seed; all copy is in-voice.
//
// Wrapped in <SiteChrome>. No em dashes.

import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { getAdapter } from "@/lib/data";
import type { Drop, Pressing } from "@/lib/data/types";
import { SiteChrome } from "@/components/SiteChrome";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { deriveVariants } from "@/components/home/variants";
import { DropView } from "./_components/DropView";
import { HowMintingWorks } from "./_components/HowMintingWorks";
import { formatEth } from "./_components/drop-format";

interface PageParams {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ tag?: string; mode?: string }>;
}

// ---------------------------------------------------------------------------
// Per-slug metadata.
// ---------------------------------------------------------------------------

export async function generateMetadata({ params }: PageParams): Promise<Metadata> {
  const { slug } = await params;
  try {
    const drop = await getAdapter().getDrop(slug);
    if (drop) {
      return {
        title: `Mint ${drop.pressingTitle} | Substrata Sound Works`,
        description: `Mint or claim a numbered digital edition of ${drop.pressingTitle} by ${drop.pressingArtist}. Supply, price, and allowlist shown plainly.`,
      };
    }
  } catch {
    // fall through to the generic title
  }
  return {
    title: "Mint and claim | Substrata Sound Works",
    description: "Connect a wallet, check allowlist status, see supply and price plainly, and mint or claim your digital edition.",
  };
}

// ---------------------------------------------------------------------------
// Link helpers (the on-chain facts link out to PolygonScan / the marketplace).
// ---------------------------------------------------------------------------

function explorerHref(pressing: Pressing): string | undefined {
  if (pressing.chain !== "polygon") return undefined;
  const addr = pressing.contractAddress.replace(/…|\.\.\./g, "");
  return `https://polygonscan.com/address/${addr}`;
}

function marketplaceHref(pressing: Pressing): string {
  return `https://opensea.io/collection/${pressing.slug}`;
}

/** A plain, human public-open date from the drop's public window, e.g. "June 28". */
function publicOpenDate(drop: Drop): string {
  const iso = drop.publicWindowStart;
  if (!iso) return "soon";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "soon";
  return d.toLocaleDateString("en-US", { month: "long", day: "numeric" });
}

/** Parse a tag like "STX-BT300-044" into its trailing edition number, if present. */
function editionFromTag(tag: string | undefined, runSize: number): number | undefined {
  if (!tag) return undefined;
  const match = tag.match(/(\d+)\s*$/);
  if (!match) return undefined;
  const n = Number(match[1]);
  if (!Number.isFinite(n) || n < 1 || n > runSize) return undefined;
  return n;
}

/** The one-line "what this is" release line, from the pressing's fields.
 *
 * Format-aware: an original pressing IS the first-generation lacquer, so saying
 * "lacquer cut from the original master" would be redundant at best and backwards
 * at worst. Originals get a line that describes the source stock; reissues credit
 * the original master they were cut from.
 */
function releaseLineFor(pressing: Pressing): string {
  const genre: Record<Pressing["genre"], string> = {
    "deep-funk": "deep funk",
    "gulf-coast-soul": "gulf-coast soul",
    "second-line-brass": "second-line brass",
    dub: "dub",
  };
  const genreLabel = genre[pressing.genre];
  const isOriginal = pressing.format === "original pressing";
  const masterNote = isOriginal
    ? "Pressed from the first-generation lacquers."
    : "Lacquer cut from the original master.";
  return `${pressing.format}, ${genreLabel}. ${masterNote}`;
}

// ---------------------------------------------------------------------------
// Loading skeleton: a calm warm skeleton of the object frame and the console rows
// (briefs/drop.md §6 Loading). No spinner over a blank page, no neon pulse.
// ---------------------------------------------------------------------------

function DropSkeleton() {
  return (
    <Section aria-hidden="true">
      <Container width="wide">
        <div className="grid gap-[var(--space-xl)] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
          {/* Object frame */}
          <div className="flex flex-col gap-[var(--space-lg)]">
            <div className="mx-auto w-full max-w-[min(92vw,520px)]">
              <div className="aspect-square w-full rounded-[var(--r-lg)] border border-[var(--border-hairline)] bg-[color-mix(in_oklch,var(--surface-2)_70%,var(--ground)_30%)]" />
            </div>
            <div className="h-3 w-1/3 rounded-[var(--r-xs)] bg-[var(--surface-2)]" />
            <div className="h-12 w-2/3 rounded-[var(--r-xs)] bg-[var(--surface-2)]" />
            <div className="h-5 w-1/2 rounded-[var(--r-xs)] bg-[var(--surface-2)]" />
          </div>
          {/* Console rows */}
          <div className="flex flex-col gap-[var(--space-lg)] rounded-[var(--r-md)] border border-[var(--border-hairline)] bg-[var(--surface-1)] p-[var(--space-lg)]">
            <div className="h-12 w-full rounded-[var(--r-sm)] bg-[var(--surface-2)]" />
            <div className="h-20 w-full rounded-[var(--r-sm)] bg-[var(--surface-2)]" />
            <div className="h-16 w-full rounded-[var(--r-sm)] bg-[var(--surface-2)]" />
            <div className="h-11 w-full rounded-[var(--r-sm)] bg-[var(--surface-2)]" />
          </div>
        </div>
      </Container>
    </Section>
  );
}

// ---------------------------------------------------------------------------
// Drop not found: a plain in-voice empty state (acknowledge + value + action),
// never a raw 404 stack (briefs/drop.md §6).
// ---------------------------------------------------------------------------

function DropNotFound({ slug }: { slug: string }) {
  return (
    <Section aria-labelledby="drop-not-found-heading">
      <Container width="narrow">
        <div className="flex flex-col gap-[var(--space-md)] rounded-[var(--r-lg)] border border-[var(--border-hairline)] bg-[var(--surface-1)] p-[var(--space-xl)]">
          <p className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--ink-marigold)]">
            No pressing here
          </p>
          <h1
            id="drop-not-found-heading"
            className="font-[family-name:var(--font-display)] text-[length:var(--fs-headline)] font-bold leading-[var(--lh-headline)] text-[var(--text-hi)]"
          >
            We could not find that pressing
          </h1>
          <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
            It may have sold out and been retired, or the link is off. Browse the catalog
            to find it, every pressing is still there to dig through.
          </p>
          <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-low)]">
            You were looking for{" "}
            <span className="font-[family-name:var(--font-body)] text-[var(--text-mid)]">
              {slug}
            </span>
            .
          </p>
          <div className="flex flex-wrap items-center gap-[var(--space-sm)]">
            <Button render={<Link href="/pressings" />} className="btn-ink">
              Browse the catalog
            </Button>
            <Button variant="ghost" render={<Link href="/verify" />} className="btn-ghost">
              Verify a copy you hold
            </Button>
          </div>
        </div>
      </Container>
    </Section>
  );
}

// ---------------------------------------------------------------------------
// The royalty split line (PRODUCT.md principle 4: pay the artist, and show it).
// Plain, music-real, the split sums to the resale royalty. Not in a card.
// ---------------------------------------------------------------------------

function RoyaltyLine({ pressing }: { pressing: Pressing }) {
  const split = pressing.royaltySplit;
  const estate = split.recipients.find(
    (r) => r.role === "estate" || r.role === "artist" || r.role === "arranger-estate",
  );
  const estatePercent = estate?.splitPercent ?? 60;
  return (
    <div className="flex max-w-[68ch] flex-col gap-[var(--space-sm)]">
      <p className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]">
        When this resells
      </p>
      <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
        {split.totalRoyaltyPercent}% of the sale routes as a royalty, and {estatePercent}%
        of that goes to {estate?.name ?? "the band's estate"}. Paying the artist is the
        whole point, so it is set on the record, not buried in a settings page.
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// The resolved drop section.
// ---------------------------------------------------------------------------

async function DropContent({
  slug,
  tag,
}: {
  slug: string;
  tag: string | undefined;
}) {
  let drop: Drop | null = null;
  let pressing: Pressing | null = null;

  try {
    const adapter = getAdapter();
    drop = await adapter.getDrop(slug);
    if (drop) pressing = await adapter.getPressing(drop.pressingSlug);
  } catch {
    // A resolve failure reads as not-found here; the page never throws a raw 404.
    return <DropNotFound slug={slug} />;
  }

  if (!drop || !pressing) {
    return <DropNotFound slug={slug} />;
  }

  const soldOut = drop.remaining <= 0 || pressing.status === "sold-out";

  // The next available edition to mint = the first minted-count-plus-one number.
  // The seed models remaining, not an explicit cursor; the next edition is
  // (minted + 1) within the run, mapped to its token id.
  const minted = pressing.runSize - drop.remaining;
  const nextEditionNumber = Math.min(pressing.runSize, Math.max(1, minted + 1));
  const nextTokenId = pressing.tokenIdRange.start + (nextEditionNumber - 1);

  // The mint variant (next available), derived from the rarity sheet deterministically.
  // deriveVariants spreads representative copies; we pick one and rebind its id/seed to
  // the next edition so the object shows the actual next number.
  const baseVariant = deriveVariants(pressing, 5)[1] ?? deriveVariants(pressing, 5)[0];
  const mintVariant = {
    ...baseVariant,
    tokenId: nextTokenId,
    seed: `${pressing.slug}-${nextTokenId}`,
    isScarce: false,
  };

  // The claim variant (tag-bound), present only when arriving with a valid tag.
  const claimEditionNumber = editionFromTag(tag, pressing.runSize);
  const hasTag = claimEditionNumber !== undefined;
  let claimVariant = undefined as typeof mintVariant | undefined;
  if (claimEditionNumber !== undefined) {
    const claimTokenId = pressing.tokenIdRange.start + (claimEditionNumber - 1);
    const claimBase = deriveVariants(pressing, 5)[0];
    claimVariant = {
      ...claimBase,
      tokenId: claimTokenId,
      seed: `${pressing.slug}-${claimTokenId}`,
      // A tag-bound twin can be a scarce variant; keep the base's scarcity read.
      isScarce: claimBase.isScarce,
    };
  }

  return (
    <>
      <Section className="pb-0">
        <Container width="wide">
          <DropView
            pressingTitle={pressing.title}
            pressingArtist={pressing.artist}
            releaseLine={releaseLineFor(pressing)}
            runSize={pressing.runSize}
            remaining={drop.remaining}
            priceEth={drop.price}
            soldOut={soldOut}
            allowlistName="Soul Brothers reissue buyers and shop partners"
            publicOpenDate={publicOpenDate(drop)}
            maxQuantity={2}
            contractAddress={pressing.contractAddress}
            tokenIdStart={pressing.tokenIdRange.start}
            tokenIdEnd={pressing.tokenIdRange.end}
            tokenStandard={pressing.tokenStandard}
            metadataUri={pressing.metadataUri}
            perkLabels={pressing.perks.map((p) => p.label)}
            explorerHref={explorerHref(pressing)}
            marketplaceHref={marketplaceHref(pressing)}
            mintVariant={mintVariant}
            claimVariant={claimVariant}
            claimEditionNumber={claimEditionNumber}
            mintEditionNumber={nextEditionNumber}
            hasTag={hasTag}
          />
        </Container>
      </Section>

      {/* Below the fold: how minting works, the perks, the royalty line. */}
      <Section size="tight" className="border-t border-[var(--border-hairline)]">
        <Container width="wide">
          <div className="grid gap-[var(--space-xl)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="flex flex-col gap-[var(--space-lg)]">
              <HowMintingWorks />
              <RoyaltyLine pressing={pressing} />
            </div>

            {/* The perks this pressing unlocks: short scannable items, never cards of prose. */}
            <div className="flex flex-col gap-[var(--space-md)]">
              <p className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]">
                What the edition unlocks
              </p>
              <ul className="flex flex-col divide-y divide-[var(--border-hairline)]">
                {pressing.perks.map((perk) => (
                  <li key={perk.id} className="flex flex-col gap-0.5 py-[var(--space-sm)] first:pt-0">
                    <span className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] font-semibold text-[var(--text-hi)]">
                      {perk.label}
                    </span>
                    <span className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
                      {perk.description}
                    </span>
                  </li>
                ))}
              </ul>
              {/* Secondary-market figures: the label's numbers in Spectral tabular,
                  NEVER monospace (the on-chain-fact pill is for chain primitives only). */}
              {(pressing.floorPrice !== undefined || pressing.lastSalePrice !== undefined) && (
                <dl className="mt-1 flex flex-wrap gap-x-[var(--space-lg)] gap-y-[var(--space-sm)] border-t border-[var(--border-hairline)] pt-[var(--space-md)] font-[family-name:var(--font-body)] tabular-nums">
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
                  {pressing.lastSalePrice !== undefined && (
                    <div className="flex flex-col gap-0.5">
                      <dt className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]">
                        Last sale
                      </dt>
                      <dd className="text-[length:var(--fs-title)] text-[var(--text-hi)]">
                        {formatEth(pressing.lastSalePrice)}
                      </dd>
                    </div>
                  )}
                </dl>
              )}
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default async function DropPage({ params, searchParams }: PageParams) {
  const { slug } = await params;
  const { tag } = await searchParams;

  // SiteChrome's NavBar already renders the skip-to-content link as the first focusable
  // element (pointing at #main-content), so the page does not add a second one.
  return (
    <SiteChrome>
      <Suspense fallback={<DropSkeleton />}>
        <DropContent slug={slug} tag={tag} />
      </Suspense>
    </SiteChrome>
  );
}
