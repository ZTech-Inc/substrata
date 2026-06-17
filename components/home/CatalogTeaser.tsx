// components/home/CatalogTeaser.tsx
//
// "Into the catalog" (briefs/home.md §5.6): a teaser strip of a few other
// pressings (live generative covers, title/artist, run/remaining at a glance)
// leading to /pressings, the collector's hunting ground. Cards are short and
// scannable (JacketCard), never prose; each is the warm Raised-Sleeve hover-lift.
//
// Server component. The pressings are passed in (the page does the adapter call);
// this picks a varied few so the teaser shows real range (a live mint, a claimable,
// a sold-out, a secondary), not four of the same status. No em dashes.

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { JacketCard } from "@/components/JacketCard";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import type { Pressing } from "@/lib/data/types";

export function CatalogTeaser({ pressings }: { pressings: Pressing[] }) {
  if (pressings.length === 0) return null;

  return (
    <Section aria-labelledby="catalog-teaser-heading">
      <Container width="wide">
        <div className="mb-[var(--space-xl)] flex flex-wrap items-end justify-between gap-[var(--space-md)]">
          <div className="flex max-w-[52ch] flex-col gap-[var(--space-sm)]">
            <p
              className={cn(
                "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
                "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
                "text-[var(--ink-marigold)]",
              )}
            >
              The crate
            </p>
            <h2
              id="catalog-teaser-heading"
              className={cn(
                "font-[family-name:var(--font-display)] font-bold",
                "text-[length:var(--fs-headline)] leading-[var(--lh-headline)] tracking-[var(--ls-headline)]",
                "text-[var(--text-hi)]",
              )}
            >
              More to dig through
            </h2>
          </div>
          <Link
            href="/pressings"
            className={cn(
              "underline-draw inline-flex items-center font-[family-name:var(--font-display)]",
              "text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)]",
              "text-[var(--text-hi)]",
            )}
          >
            See the whole catalog
          </Link>
        </div>

        <ul className="grid gap-[var(--space-lg)] sm:grid-cols-2 lg:grid-cols-4">
          {pressings.map((pressing) => (
            <li key={pressing.id} className="flex">
              <JacketCard pressing={pressing} className="w-full" />
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}

export default CatalogTeaser;
