// app/pressings/[slug]/loading.tsx
//
// The loading skeleton for the pressing-detail route (briefs/pressing-detail.md §6
// "Loading"). Skeletons hold the hero frame, the gallery grid, the rarity-sheet rows,
// and the metadata block so nothing shifts as the real content paints in. Warm
// Surface-1 / Surface-2 blocks on the dim ground, no infinite shimmer (banned).
// Wrapped in SiteChrome so the chrome is identical to the populated page.

import { SiteChrome } from "@/components/SiteChrome";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";

function Block({ className }: { className?: string }) {
  return <div className={`rounded-[var(--r-sm)] bg-[var(--surface-2)] ${className ?? ""}`} />;
}

export default function PressingLoading() {
  return (
    <SiteChrome>
      <div aria-hidden="true">
        {/* Hero / object block skeleton. */}
        <Section className="border-b border-[var(--border-hairline)] bg-[var(--ground-oxblood)]">
          <Container width="wide">
            <div className="grid gap-[var(--space-xl)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center">
              <div className="mx-auto w-full max-w-[min(92vw,520px)]">
                <div className="aspect-square w-full rounded-[var(--r-lg)] border border-[var(--border-hairline)] bg-[color-mix(in_oklch,var(--surface-2)_70%,var(--ground)_30%)]" />
              </div>
              <div className="flex flex-col gap-[var(--space-md)]">
                <Block className="h-3 w-1/3" />
                <Block className="h-12 w-3/4" />
                <Block className="h-5 w-1/2" />
                <Block className="mt-2 h-24 w-full" />
                <div className="mt-2 flex gap-2">
                  <Block className="h-11 w-44" />
                  <Block className="h-11 w-40" />
                </div>
              </div>
            </div>
          </Container>
        </Section>

        {/* Gallery grid skeleton. */}
        <Section>
          <Container width="wide" className="flex flex-col gap-[var(--space-lg)]">
            <Block className="h-7 w-56" />
            <div className="grid grid-cols-2 gap-[var(--space-md)] sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
              {Array.from({ length: 12 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-square w-full rounded-[var(--r-md)] border border-[var(--border-hairline)] bg-[color-mix(in_oklch,var(--surface-2)_70%,var(--ground)_30%)]"
                />
              ))}
            </div>
          </Container>
        </Section>

        {/* Rarity sheet + metadata skeleton. */}
        <Section className="border-t border-[var(--border-hairline)]">
          <Container width="wide" className="grid gap-[var(--space-xl)] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <div className="flex flex-col gap-[var(--space-sm)] rounded-[var(--r-lg)] bg-[var(--paper)] p-[var(--space-lg)]">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-4 w-full rounded-[var(--r-xs)] bg-[color-mix(in_oklch,var(--border-paper)_45%,transparent)]" />
              ))}
            </div>
            <div className="flex flex-col gap-[var(--space-md)]">
              <Block className="h-6 w-40" />
              <Block className="h-9 w-full" />
              <Block className="h-9 w-full" />
              <Block className="h-9 w-2/3" />
            </div>
          </Container>
        </Section>
      </div>
      <span className="sr-only">Loading the pressing</span>
    </SiteChrome>
  );
}
