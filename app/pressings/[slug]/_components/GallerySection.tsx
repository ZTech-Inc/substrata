// app/pressings/[slug]/_components/GallerySection.tsx
//
// The server wrapper for the generative cover gallery (briefs/pressing-detail.md §5).
// Holds the section heading (in voice, names the thing), the #gallery anchor (the hero
// "See the variants" CTA scrolls here), and a short honest framing line, then hands the
// CoverGallery client component the server-computed initial page (drawn to reflect the
// rarity distribution) plus the full conceptual run for jump-to-number and load-more.
//
// Server component: it does the O(runSize) variant build and the initial-page sampling
// up front, so the client island ships only the paged window of live tiles. This is the
// perf split (brief §10): the whole run is addressable, only a page paints.

import * as React from "react";
import { cn } from "@/lib/utils";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import type { Pressing } from "@/lib/data/types";
import { CoverGallery } from "./CoverGallery";
import { buildPressingVariants, initialGalleryPage } from "./variants";

const GALLERY_PAGE_SIZE = 24;

export function GallerySection({ pressing }: { pressing: Pressing }) {
  const variants = buildPressingVariants(pressing);
  const initial = initialGalleryPage(variants, GALLERY_PAGE_SIZE);

  // PolygonScan token link base for the inspector's token-id fact.
  const contractBare = pressing.contractAddress.replace(/…|\.\.\./g, "");
  const tokenExplorerBase =
    pressing.chain === "polygon"
      ? `https://polygonscan.com/token/${contractBare}?a=`
      : undefined;

  const scarceCount = variants.scarce.length;

  return (
    <Section id="gallery" aria-labelledby="gallery-heading" className="scroll-mt-24">
      <Container width="wide" className="flex flex-col gap-[var(--space-lg)]">
        <div className="flex flex-col gap-[var(--space-sm)]">
          <p className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)] text-[var(--ink-marigold)]">
            The run, copy by copy
          </p>
          <h2
            id="gallery-heading"
            className={cn(
              "font-[family-name:var(--font-display)] font-bold",
              "text-[length:var(--fs-headline)] leading-[var(--lh-headline)] tracking-[var(--ls-headline)]",
              "text-[var(--text-hi)]",
            )}
          >
            Every numbered copy is its own sleeve.
          </h2>
          <p className="max-w-[68ch] font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
            Each of the {pressing.runSize} copies in this run carries a cover printed from
            the same trait set, recombined into one variant per pressing. Open any copy to
            read the traits it carries.
            {scarceCount > 0 ? (
              <>
                {" "}
                The {scarceCount} rare copies, the teal overprint pass and the foil run-out,
                are marked where they fall.
              </>
            ) : null}
          </p>
        </div>

        <CoverGallery
          allVariants={variants.all}
          initialVariants={initial}
          pageSize={GALLERY_PAGE_SIZE}
          runSize={pressing.runSize}
          startTokenId={pressing.tokenIdRange.start}
          pressingTitle={pressing.title}
          pressingArtist={pressing.artist}
          contractAddress={pressing.contractAddress}
          tokenStandard={pressing.tokenStandard}
          tokenExplorerBase={tokenExplorerBase}
        />
      </Container>
    </Section>
  );
}

export default GallerySection;
