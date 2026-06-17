"use client";

// app/pressings/[slug]/error.tsx
//
// The error boundary for the pressing-detail route (briefs/pressing-detail.md §6
// "Error"). Plain, what/why/fix, in voice, with a working "Try again" that calls the
// Next.js reset(). A route-level error.tsx must be a client component. It is wrapped
// in SiteChrome so the chrome stays consistent even when the page body failed to load.
//
// This covers the whole-page failure (the pressing itself could not load). The
// narrower "only the on-chain facts failed" case is handled inline inside the facts
// block, so a chain blip never takes down the page.

import * as React from "react";
import Link from "next/link";
import { SiteChrome } from "@/components/SiteChrome";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";

export default function PressingError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    // Surface the failure for diagnostics without alarming the reader.
    console.error("Pressing detail failed to load:", error);
  }, [error]);

  return (
    <SiteChrome>
      <Section aria-labelledby="pressing-error-heading">
        <Container width="narrow" className="flex flex-col gap-[var(--space-lg)]">
          <p className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)] text-[var(--ink-coral)]">
            Something went sideways
          </p>
          <h1
            id="pressing-error-heading"
            className="font-[family-name:var(--font-display)] text-[length:var(--fs-headline)] font-bold leading-[var(--lh-headline)] tracking-[var(--ls-headline)] text-[var(--text-hi)]"
          >
            We could not load this pressing just now.
          </h1>
          <p className="max-w-[60ch] font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
            This is on us, not your record. Refresh, or come back in a minute and the
            full release should be here, art, rarity sheet, and all.
          </p>
          <div className="flex flex-wrap items-center gap-[var(--space-sm)]">
            <Button onClick={() => reset()} className="btn-ink">
              Try again
            </Button>
            <Button variant="ghost" render={<Link href="/pressings" />} className="btn-ghost">
              Back to the catalog
            </Button>
          </div>
        </Container>
      </Section>
    </SiteChrome>
  );
}
