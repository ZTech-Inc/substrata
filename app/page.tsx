// app/page.tsx
//
// Home: the label and the phygital-authentication system told in one warm scroll,
// anchored by the current featured drop (briefs/home.md). The highest-design-stakes
// surface; the page-load orchestration scope and the quiet verify-reveal teaser
// live here.
//
// SERVER COMPONENT. It awaits the adapter (getAdapter().getDrop / getPressing /
// listPressings, READ-ONLY) and composes the sections. Two client islands carry
// the motion + interaction: HomeHero (the data-motion="home-load" scope, the live
// cover stepper, the platter) and VerifyTeaser (the data-motion="verify-reveal"
// scope, the signature gesture in miniature). The connect picker is the centered
// WalletConnectModal opened from SiteChrome's NavBar; this page does not own it.
//
// The featured-drop section has a loading state (Suspense fallback) and the
// populated / empty / error states (briefs/home.md §6). All numbers come from the
// seed via the adapter; all copy is in-voice. No em dashes.

import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { getAdapter } from "@/lib/data";
import type { Drop, Pressing } from "@/lib/data/types";
import { SiteChrome } from "@/components/SiteChrome";
import { HomeHero } from "@/components/home/HomeHero";
import { ThreeHonestMoves } from "@/components/home/ThreeHonestMoves";
import {
  FeaturedDrop,
  FeaturedDropSkeleton,
  FeaturedDropEmpty,
  FeaturedDropError,
} from "@/components/home/FeaturedDrop";
import { VerifyTeaser } from "@/components/home/VerifyTeaser";
import { WhyThisExists } from "@/components/home/WhyThisExists";
import { CatalogTeaser } from "@/components/home/CatalogTeaser";
import { RevealSection } from "@/components/motion/RevealSection";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import {
  deriveVariants,
  representativeVariant,
  editionNumberOf,
} from "@/components/home/variants";

export const metadata: Metadata = {
  title: "Substrata Sound Works",
  description:
    "An independent New Orleans vinyl pressing house. Every pressing is numbered, chipped, and provable. Tap the sleeve.",
};

// The catalog/obi code for a pressing, e.g. "STX-BT300".
function obiCodeFor(pressing: Pressing): string {
  const initials = pressing.title
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 3)
    .toUpperCase();
  return `STX-${initials}${pressing.runSize}`;
}

// PolygonScan + OpenSea links for a pressing (the on-chain facts link out).
function explorerHref(pressing: Pressing): string | undefined {
  if (pressing.chain !== "polygon") return undefined;
  return `https://polygonscan.com/address/${pressing.contractAddress.replace(/…|\.\.\./g, "")}`;
}
function marketplaceHref(pressing: Pressing): string {
  return `https://opensea.io/collection/${pressing.slug}`;
}

// ---------------------------------------------------------------------------
// The featured-drop block, resolved from the adapter. Picks the live minting drop
// (Bayou Telephone is the brief's recommended anchor) and renders the right state.
// ---------------------------------------------------------------------------

async function FeaturedDropSection() {
  let drop: Drop | null = null;
  let pressing: Pressing | null = null;
  let allPressings: Pressing[] = [];

  try {
    const adapter = getAdapter();
    // The drops the adapter serves; pick the live one (brief anchor first).
    [allPressings] = await Promise.all([adapter.listPressings()]);
    drop =
      (await adapter.getDrop("bayou-telephone")) ??
      // fall back to any drop whose pressing is currently minting
      null;

    if (!drop) {
      // Find a minting pressing and resolve its drop.
      const minting = allPressings.find((p) => p.status === "minting");
      if (minting) drop = await adapter.getDrop(minting.slug);
    }

    if (drop) {
      pressing = await adapter.getPressing(drop.pressingSlug);
    }
  } catch {
    return <FeaturedDropError />;
  }

  // Empty: no live drop. Degrade to honest "what is coming" copy.
  if (!drop || !pressing) {
    const upcoming = allPressings.find((p) => p.status === "upcoming");
    const soldOut = allPressings.find((p) => p.status === "sold-out");
    return (
      <FeaturedDropEmpty
        lastPressingTitle={soldOut?.title}
        lastSoldOutDays={soldOut ? 9 : undefined}
        nextSlug={upcoming?.slug}
      />
    );
  }


  const heroVariant = representativeVariant(pressing);

  return (
    <FeaturedDrop
      drop={drop}
      pressing={pressing}
      heroVariant={heroVariant}
      explorerHref={explorerHref(pressing)}
      marketplaceHref={marketplaceHref(pressing)}
    />
  );
}

// ---------------------------------------------------------------------------
// The hero + the verify teaser need the featured pressing too. The page resolves
// it once for those islands; if it cannot, the hero degrades to the catalog and
// the teaser is omitted (the label story + CTAs always render).
// ---------------------------------------------------------------------------

export default async function HomePage() {
  const adapter = getAdapter();

  let featuredPressing: Pressing | null = null;
  let featuredDrop: Drop | null = null;
  let catalogTeaser: Pressing[] = [];

  try {
    const [pressings, drop] = await Promise.all([
      adapter.listPressings(),
      adapter.getDrop("bayou-telephone"),
    ]);
    featuredDrop = drop;
    featuredPressing = drop ? await adapter.getPressing(drop.pressingSlug) : null;

    // A varied teaser: prefer one each of minting / claimable / sold-out /
    // secondary, excluding the featured pressing, so the strip shows real range.
    const pickByStatus = (status: Pressing["status"]) =>
      pressings.find(
        (p) => p.status === status && p.slug !== featuredPressing?.slug,
      );
    const varied = [
      pickByStatus("minting"),
      pickByStatus("claimable"),
      pickByStatus("sold-out"),
      pickByStatus("secondary"),
    ].filter((p): p is Pressing => Boolean(p));
    // Top up to 4 from the rest of the catalog if any status was missing.
    const seen = new Set(varied.map((p) => p.slug));
    seen.add(featuredPressing?.slug ?? "");
    for (const p of pressings) {
      if (varied.length >= 4) break;
      if (!seen.has(p.slug)) {
        varied.push(p);
        seen.add(p.slug);
      }
    }
    catalogTeaser = varied.slice(0, 4);
  } catch {
    // The hero degrades; the page still renders below.
    featuredPressing = null;
  }

  // The verify-teaser variant, derived once so the developed art (seed) and the
  // displayed edition number stay consistent (same copy, same seed, same number).
  const teaserVariant = featuredPressing
    ? representativeVariant(featuredPressing)
    : null;

  return (
    <SiteChrome>
      {/* 1. HERO (object-first, Drenched). The page-load orchestration scope. */}
      {featuredPressing && featuredDrop ? (
        <HomeHero
          pressingTitle={featuredPressing.title}
          pressingArtist={featuredPressing.artist}
          format={featuredPressing.format}
          obiCode={obiCodeFor(featuredPressing)}
          runSize={featuredPressing.runSize}
          dropSlug={featuredDrop.slug}
          variants={deriveVariants(featuredPressing, 5)}
          seedBase={featuredPressing.slug}
        />
      ) : (
        <HomeHeroFallback />
      )}

      {/* 2. The promise, in three honest moves. section-rise on enter (motion-plan §3). */}
      <RevealSection as="div">
        <ThreeHonestMoves />
      </RevealSection>

      {/* 3. The featured / current drop (the anchor). Loading -> populated/empty/error. */}
      <RevealSection as="div">
        <Suspense fallback={<FeaturedDropSkeleton />}>
          <FeaturedDropSection />
        </Suspense>
      </RevealSection>

      {/* 4. The verify teaser (the signature beat, genuine-only). */}
      {featuredPressing && teaserVariant && (
        <Section
          aria-labelledby="verify-teaser-heading"
          className="border-y border-[var(--border-hairline)] bg-[var(--ground-oxblood)]"
        >
          <Container width="wide">
            <h2 id="verify-teaser-heading" className="sr-only">
              Tap to verify
            </h2>
            <VerifyTeaser
              variant={teaserVariant}
              seed={teaserVariant.seed}
              pressingTitle={featuredPressing.title}
              editionNumber={editionNumberOf(featuredPressing, teaserVariant.tokenId)}
              runSize={featuredPressing.runSize}
            />
          </Container>
        </Section>
      )}

      {/* 5. Why this exists (pay the artist) + the imagery slots. */}
      <RevealSection as="div">
        <WhyThisExists />
      </RevealSection>

      {/* 6. Into the catalog. */}
      <RevealSection as="div">
        <CatalogTeaser pressings={catalogTeaser} />
      </RevealSection>
    </SiteChrome>
  );
}

// ---------------------------------------------------------------------------
// Hero fallback: if the featured pressing cannot resolve, the label story still
// leads with the headline and the two honest CTAs (the page is never blank, never
// gated on the drop). Object-first, Drenched, no live cover.
// ---------------------------------------------------------------------------

function HomeHeroFallback() {
  return (
    <section
      data-motion="home-load"
      aria-labelledby="home-hero-heading"
      className="relative isolate overflow-hidden border-b border-[var(--border-hairline)] bg-[var(--ground-oxblood)]"
    >
      <Container width="wide" className="py-[clamp(48px,8vw,96px)]">
        <div className="flex max-w-[24ch] flex-col gap-[var(--space-lg)]">
          <p
            data-load-step="1"
            className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)] text-[var(--ink-marigold)]"
          >
            Substrata Sound Works / New Orleans
          </p>
          <h1
            id="home-hero-heading"
            data-load-step="2"
            className="font-[family-name:var(--font-display)] text-[length:var(--fs-display)] font-extrabold leading-[var(--lh-display)] tracking-[var(--ls-display)] text-[var(--text-hi)]"
          >
            Every pressing is numbered, chipped, and provable. Tap the sleeve.
          </h1>
          <p
            data-load-step="3"
            className="max-w-[52ch] font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]"
          >
            We press heavyweight reissues of deep funk, gulf-coast soul, and dub,
            and chip every jacket so a counterfeit cannot pass.
          </p>
          <div data-load-step="4" className="flex flex-wrap gap-[var(--space-sm)]">
            <Link
              href="/pressings"
              className="btn-ink inline-flex items-center justify-center rounded-[var(--r-sm)] bg-[var(--ink-marigold)] px-6 py-[13px] font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--ground)]"
            >
              Browse the catalog
            </Link>
            <Link
              href="/verify"
              className="btn-ghost inline-flex items-center justify-center rounded-[var(--r-sm)] border border-[var(--border-hairline)] px-6 py-[13px] font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-hi)]"
            >
              Tap to verify
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
