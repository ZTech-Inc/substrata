// app/pressings/[slug]/page.tsx
//
// PRESSING DETAIL (/pressings/[slug]), the detail under the catalog and the centerpiece
// of the engagement (briefs/pressing-detail.md). One pressing, fully opened: the hero /
// object block, the live generative cover gallery (the run of numbered variants), the
// honest rarity sheet (counts summing to the run, on the paper-stock insert), the edition
// metadata + on-chain facts, provenance + secondary stats, the artist + royalty split (the
// mission surface), the perks, and the mint/claim entry into /drop/[slug].
//
// SERVER COMPONENT. It awaits the adapter READ-ONLY (getPressing + getDrop), then:
//   - not-found: slug does not resolve -> notFound() -> not-found.tsx (plain in-voice 404).
//   - error: an adapter throw -> rethrow -> error.tsx (the route error boundary).
//   - loading: the Suspense/loading.tsx skeleton holds the frame.
//   - populated / sold-out / upcoming: the full gatefold, status-driven.
//
// Each section is wrapped in <RevealSection> for the light section-rise scroll reveal
// (motion-plan.md); the hero lays the data-motion="hero-develop" hook for Phase 4.5's
// riso second-pass develop. The whole page is wrapped in <SiteChrome> (the public chrome).
//
// Data through the adapter only; real copy; every state; no em dashes; no mono outside the
// OnChainFact component.

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getAdapter } from "@/lib/data";
import type { Drop, Pressing } from "@/lib/data/types";
import { SiteChrome } from "@/components/SiteChrome";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";

import { RevealSection } from "./_components/RevealSection";
import { HeroDevelopScope } from "./_components/HeroDevelopScope";
import { PressingHero } from "./_components/PressingHero";
import { GallerySection } from "./_components/GallerySection";
import { RaritySheet } from "./_components/RaritySheet";
import { EditionFacts } from "./_components/EditionFacts";
import { ProvenancePanel } from "./_components/ProvenancePanel";
import { RoyaltyPanel } from "./_components/RoyaltyPanel";
import { PerksBlock, MintEntry } from "./_components/PerksAndMint";
import { buildPressingVariants, heroVariant } from "./_components/variants";
import { GENRE_LABEL, openseaHref, formatReleaseDate } from "./_components/format";

interface Props {
  params: Promise<{ slug: string }>;
}

// ---------------------------------------------------------------------------
// Per-pressing metadata (a real title + description, not a generic placeholder).
// ---------------------------------------------------------------------------

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const pressing = await getAdapter().getPressing(slug);
    if (!pressing) {
      return { title: "Pressing not found | Substrata Sound Works" };
    }
    return {
      title: `${pressing.title}, ${pressing.artist} | Substrata Sound Works`,
      description: `${pressing.title} by ${pressing.artist}: ${GENRE_LABEL[pressing.genre]}, ${pressing.format}. Read the rarity sheet, the artist royalty, and mint or claim the numbered digital edition.`,
    };
  } catch {
    return { title: "Pressing | Substrata Sound Works" };
  }
}

// ---------------------------------------------------------------------------
// The empty-gallery state for an upcoming pressing: acknowledge + value + action
// (brief §6 "Empty gallery"). Distinct from a populated gallery; the mint entry is
// disabled (handled by MintEntry's soon branch).
// ---------------------------------------------------------------------------

function UpcomingGallery({ pressing }: { pressing: Pressing }) {
  return (
    <Section id="gallery" aria-labelledby="gallery-heading" className="scroll-mt-24">
      <Container width="wide" className="flex flex-col gap-[var(--space-lg)]">
        <div className="flex flex-col gap-[var(--space-sm)]">
          <p className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)] text-[var(--ink-marigold)]">
            The run, copy by copy
          </p>
          <h2
            id="gallery-heading"
            className="font-[family-name:var(--font-display)] text-[length:var(--fs-headline)] font-bold leading-[var(--lh-headline)] tracking-[var(--ls-headline)] text-[var(--text-hi)]"
          >
            The covers are cut, but no copy is minted yet.
          </h2>
        </div>
        <div className="flex max-w-[64ch] flex-col gap-[var(--space-md)] rounded-[var(--r-lg)] border border-[var(--border-hairline)] bg-[var(--surface-1)] p-[clamp(20px,3vw,40px)]">
          <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)] tabular-nums">
            No copies have been minted yet. This pressing opens{" "}
            {formatReleaseDate(pressing.releaseDate)}, a run of {pressing.runSize}. When it
            does, every numbered copy gets its own cover from the trait set in the rarity
            sheet below, and you will be able to browse and claim them here.
          </p>
          <div className="flex flex-wrap items-center gap-[var(--space-sm)]">
            <Button render={<Link href="/pressings" />} className="btn-ink">
              Browse what is live now
            </Button>
            <Button variant="ghost" render={<Link href="/verify" />} className="btn-ghost">
              Tap to verify a record
            </Button>
          </div>
        </div>
      </Container>
    </Section>
  );
}

// ---------------------------------------------------------------------------
// The page
// ---------------------------------------------------------------------------

export default async function PressingDetailPage({ params }: Props) {
  const { slug } = await params;

  // Adapter reads. A genuine throw here re-renders error.tsx; a null pressing is the
  // not-found state (not a thrown error).
  const adapter = getAdapter();
  const pressing: Pressing | null = await adapter.getPressing(slug);

  if (!pressing) {
    notFound();
  }

  // The drop is the mint/claim entry target. Its absence is fine (an upcoming or
  // secondary pressing may have no live drop); we still route to /drop/[slug] for
  // mintable statuses, and fall back to the marketplace otherwise.
  const drop: Drop | null = await adapter.getDrop(slug);
  const hasDrop = drop !== null;
  const dropSlug = drop?.slug ?? slug;
  const marketplaceHref = openseaHref(pressing);

  // The representative hero variant (the scarce copy when one exists), derived once.
  const variants = buildPressingVariants(pressing);
  const hero = heroVariant(variants);
  const heroEdition = variants.editionOf(hero.tokenId);

  const isUpcoming = pressing.status === "upcoming" || pressing.status === "draft";

  return (
    <SiteChrome>
      {/* Hero / object block. The Phase 4.5 hero develop (the riso second-pass laying
          the cover down on enter) attaches via this thin client scope; the hero itself
          stays server-rendered. */}
      <HeroDevelopScope>
        <PressingHero
          pressing={pressing}
          heroVariant={hero}
          heroEdition={heroEdition}
          hasDrop={hasDrop}
          dropSlug={dropSlug}
          marketplaceHref={marketplaceHref}
        />
      </HeroDevelopScope>

      {/* The generative cover gallery (centerpiece). Upcoming -> the empty-gallery state. */}
      <RevealSection as="div">
        {isUpcoming ? (
          <UpcomingGallery pressing={pressing} />
        ) : (
          <GallerySection pressing={pressing} />
        )}
      </RevealSection>

      {/* The rarity sheet (the honest artifact, paper-stock insert). */}
      <RevealSection as="div">
        <RaritySheet pressing={pressing} />
      </RevealSection>

      {/* Edition metadata + on-chain facts. */}
      <RevealSection as="div">
        <EditionFacts pressing={pressing} />
      </RevealSection>

      {/* Provenance + secondary-market stats. */}
      <RevealSection as="div">
        <ProvenancePanel pressing={pressing} />
      </RevealSection>

      {/* Artist + royalty split (the mission surface). */}
      <RevealSection as="div">
        <RoyaltyPanel pressing={pressing} />
      </RevealSection>

      {/* Perks. */}
      <RevealSection as="div">
        <PerksBlock pressing={pressing} />
      </RevealSection>

      {/* Mint/claim entry, repeated at the foot. */}
      <RevealSection as="div">
        <MintEntry
          pressing={pressing}
          hasDrop={hasDrop}
          dropSlug={dropSlug}
          marketplaceHref={marketplaceHref}
        />
      </RevealSection>
    </SiteChrome>
  );
}
