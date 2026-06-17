// app/pressings/[slug]/not-found.tsx
//
// The not-found state for a pressing slug that does not resolve (briefs/pressing-detail.md
// §6 "Empty / not-found"). A plain, in-voice 404-within-catalog, never a raw Next.js 404.
// Wrapped in SiteChrome so the chrome stays consistent. The pressing count is stated
// plainly (the catalog has 11 pressings; copy says "all our pressings" so it never goes
// stale against the exact count, while still pointing back to /pressings).

import Link from "next/link";
import { SiteChrome } from "@/components/SiteChrome";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";

export default function PressingNotFound() {
  return (
    <SiteChrome>
      <Section aria-labelledby="pressing-not-found-heading">
        <Container width="narrow" className="flex flex-col gap-[var(--space-lg)]">
          <p className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)] text-[var(--ink-marigold)]">
            Pressing not found
          </p>
          <h1
            id="pressing-not-found-heading"
            className="font-[family-name:var(--font-display)] text-[length:var(--fs-headline)] font-bold leading-[var(--lh-headline)] tracking-[var(--ls-headline)] text-[var(--text-hi)]"
          >
            We could not find that pressing.
          </h1>
          <p className="max-w-[60ch] font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
            It may have been a different cut, or a record we have not pressed. Dig
            through the full catalog and you will find the one you are after.
          </p>
          <div className="flex flex-wrap items-center gap-[var(--space-sm)]">
            <Button render={<Link href="/pressings" />} className="btn-ink">
              Browse all our pressings
            </Button>
            <Button variant="ghost" render={<Link href="/verify" />} className="btn-ghost">
              Tap to verify a record
            </Button>
          </div>
        </Container>
      </Section>
    </SiteChrome>
  );
}
