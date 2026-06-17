import * as React from "react";
import { PaperCard } from "@/components/admin/PaperCard";

/*
  HubSkeleton: the hub's loading state (briefs/admin.md §6 Loading).

  The shell (sidebar + topbar) renders instantly from the layout; only the data
  body waits. While it loads, the panels show PAPER-TONED skeleton rows: hairline
  placeholders on the warm paper stock, NOT spinners and NOT a pulse-shimmer (the
  banned motion). They simply settle into the real content when it streams in (a
  swap, not an animation). The big header number shows a brief skeleton bar.

  This is the Suspense fallback for the async hub body, so the static chrome is
  never blocked behind the data fetch.
*/

function Bar({ w, h = 12 }: { w: string; h?: number }) {
  return (
    <span
      aria-hidden="true"
      className="block rounded-[var(--r-xs)] bg-[color-mix(in_oklch,var(--border-paper)_55%,transparent)]"
      style={{ width: w, height: h }}
    />
  );
}

export function HubSkeleton() {
  return (
    <div className="flex flex-col gap-[var(--space-lg)]" aria-hidden="true">
      {/* Header band skeleton: eyebrow + title + the one big number bar. */}
      <div className="flex flex-col gap-[var(--space-md)] pb-[var(--space-xs)]">
        <Bar w="120px" h={11} />
        <Bar w="min(420px,80%)" h={20} />
        <div className="flex items-stretch gap-[var(--space-md)] pt-[var(--space-xs)]">
          <span className="w-[3px] flex-none self-stretch rounded-[var(--r-xs)] bg-[color-mix(in_oklch,var(--border-paper)_70%,transparent)]" />
          <div className="flex flex-col gap-[8px]">
            <Bar w="140px" h={40} />
            <Bar w="min(520px,90%)" h={12} />
          </div>
        </div>
      </div>

      {/* The grid of panel skeletons (the same unequal-weight 7/5 rhythm). */}
      <div className="grid grid-cols-1 gap-[var(--space-lg)] lg:grid-cols-12">
        <PanelSkeleton rows={5} className="lg:col-span-7" />
        <PanelSkeleton rows={3} className="lg:col-span-5" />
        <PanelSkeleton rows={3} className="lg:col-span-7" />
        <PanelSkeleton rows={4} className="lg:col-span-5" />
      </div>

      <span className="sr-only" role="status">
        Loading the operator hub
      </span>
    </div>
  );
}

function PanelSkeleton({ rows, className }: { rows: number; className?: string }) {
  return (
    <PaperCard inset="default" className={className}>
      <div className="flex flex-col gap-[var(--space-md)]">
        <div className="flex flex-col gap-[6px]">
          <Bar w="110px" h={11} />
          <Bar w="160px" h={18} />
        </div>
        <div className="flex flex-col gap-[var(--space-sm)]">
          {Array.from({ length: rows }).map((_, i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-[var(--space-md)] border-b border-[var(--border-hairline)] pb-[var(--space-sm)] last:border-b-0"
            >
              <Bar w={`${50 + ((i * 13) % 30)}%`} h={12} />
              <Bar w="64px" h={12} />
            </div>
          ))}
        </div>
        <Bar w="150px" h={11} />
      </div>
    </PaperCard>
  );
}

export default HubSkeleton;
