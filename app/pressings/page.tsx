// app/pressings/page.tsx
//
// /pressings: the Substrata pressing catalog.
//
// Server component: awaits getAdapter().listPressings(), passes the full
// array to the CatalogClient island. The island owns filter/sort/URL state.
//
// Dark-surface treatment: entirely on the warm-dim espresso/oxblood ground.
// No paper stock (paper is for admin data canvases per DESIGN.md §1).
// Image gate: SKIPPED per brief (generative SVG tiles; no lib/images.ts slots
// needed on this page).
//
// Structure:
//   <SiteChrome>
//     - Catalog header (hand-set Big Shoulders Display, poster-rhythm)
//     - CatalogClient island (filter bar, FilterSheet modal, jacket wall)
//   </SiteChrome>

import type { Metadata } from "next";
import React from "react";
import { Suspense } from "react";
import { getAdapter } from "@/lib/data";
import { SiteChrome } from "@/components/SiteChrome";
import { CatalogClient } from "./_components/CatalogClient";
import { JacketCard } from "@/components/JacketCard";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pressings | Substrata Sound Works",
  description:
    "Browse the full Substrata catalog: limited deep-funk, Gulf-coast soul, second-line brass, and dub pressings, each numbered, chipped, and provable.",
};

// ---------------------------------------------------------------------------
// Skeleton grid shown during streaming (Suspense boundary)
// ---------------------------------------------------------------------------

function CatalogSkeleton() {
  return (
    <section aria-label="Loading pressings" className="px-5 py-10 sm:px-6 lg:px-8">
      {/* Skeleton for the featured card */}
      <div className="mb-6">
        <JacketCard loading featured className="max-w-sm" />
      </div>
      {/* Skeleton grid: 3 cards on wide, 2 on mid, 1 on narrow */}
      <ul
        className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        aria-hidden="true"
      >
        {Array.from({ length: 9 }).map((_, i) => (
          <li key={i}>
            <JacketCard loading />
          </li>
        ))}
      </ul>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Async data layer: fetches pressings and renders the client island
// ---------------------------------------------------------------------------

async function CatalogData() {
  const pressings = await getAdapter().listPressings();
  return <CatalogClient pressings={pressings} />;
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function PressingsPage() {
  return (
    <SiteChrome>
      {/* Catalog header: hand-set Big Shoulders Display, poster-rhythm */}
      <header
        className={cn(
          "relative overflow-hidden",
          "px-5 pt-14 pb-10 sm:px-6 sm:pt-16 sm:pb-12 lg:px-8 lg:pt-20 lg:pb-14",
          // Oxblood ground for the header band (a warm feature panel, not space-black)
          "bg-[var(--ground-oxblood)]",
          // Hairline rule at the bottom separates header from the filter bar
          "border-b border-[var(--border-hairline)]",
        )}
      >
        {/* Decorative riso overprint accent: a faint second-color field */}
        <div
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-0 -z-0",
            "opacity-[0.07]",
            "[background:linear-gradient(135deg,var(--ink-marigold)_0%,transparent_55%)]",
          )}
        />

        <div className="relative z-10 max-w-5xl">
          {/* Eyebrow */}
          <p
            className={cn(
              "mb-3 font-[family-name:var(--font-display)]",
              "text-[length:var(--fs-label)] font-semibold",
              "uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
              "text-[var(--ink-marigold)]",
            )}
          >
            Substrata Sound Works
          </p>

          {/* Display title */}
          <h1
            className={cn(
              "font-[family-name:var(--font-display)] font-extrabold",
              "text-[length:var(--fs-display)] leading-[var(--lh-display)]",
              "tracking-[var(--ls-display)]",
              "text-[var(--text-hi)]",
            )}
          >
            Pressings
          </h1>

          {/* Spectral subhead: plainspoken, crate-digger register */}
          <p
            className={cn(
              "mt-4 font-[family-name:var(--font-body)] text-[length:var(--fs-body)]",
              "leading-[var(--lh-body)] text-[var(--text-mid)]",
              "max-w-[52ch]",
            )}
          >
            Every record Substrata has pressed: numbered, chipped, and provable.
            Deep-funk, Gulf-coast soul, second-line brass, and dub, all limited runs.
          </p>
        </div>
      </header>

      {/* Filter bar + jacket wall, with a Suspense boundary so the filter bar
          appears immediately while pressings stream in */}
      <Suspense fallback={<CatalogSkeleton />}>
        <CatalogData />
      </Suspense>
    </SiteChrome>
  );
}
