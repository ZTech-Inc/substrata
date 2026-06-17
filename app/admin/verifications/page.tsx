import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckCircle2, Disc3, OctagonX } from "lucide-react";

import { getAdapter } from "@/lib/data";
import type {
  VerificationLogEntry,
  FlaggedCluster,
  Pressing,
} from "@/lib/data/types";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import {
  VerificationLog,
  type VerificationFilters,
  type ResultFilter,
  type ClusterCallout,
  type PressingOption,
} from "./VerificationLog";

export const metadata: Metadata = {
  title: "Verifications",
  description:
    "The verification log: every tap and obi scan with its result, pressing, rough location, and time. Filterable, exportable, with a flagged-cluster alarm.",
};

/*
  /admin/verifications, the verification log (briefs/admin-verifications.md).

  This is a server component: it reads everything through getAdapter() (the only
  data path), computes the summary aggregates and runs the flagged-cluster
  detector server-side, then renders the one-big-number header and hands the
  interactive feed to the VerificationLog client component.

  The surface exists for one job: Naomi spots a run of failed verifications from
  one place and realizes bootlegs are circulating. So the alarm leads (the
  flagged-this-week number, then the cluster callout); the filterable feed is the
  evidence behind it.
*/

// Treat "now" as the latest tap in the data so the seeded snapshot reads as
// "this week" no matter when the build is viewed (the data is a fixed snapshot).
function resolveNow(log: VerificationLogEntry[]): number {
  let max = 0;
  for (const v of log) {
    const t = new Date(v.timestamp).getTime();
    if (t > max) max = t;
  }
  return max > 0 ? max : Date.now();
}

const ACTIVE_RESULTS: ResultFilter[] = ["genuine", "already-claimed", "flagged"];

/* ---- The cluster threshold (brief §10, resolved by the craft runner) ----
   A location trips the flagged-cluster callout when, within the last 7 days, it
   has >= 5 flagged taps AND at least half of its taps there came back flagged.
   The seeded Houston run (9 flagged of 11 taps, 82%) crosses it clearly; every
   scattered flagged tap (1 to 2 per place) does not. Defensible and stable. */
const CLUSTER_MIN_FLAGGED = 5;
const CLUSTER_MIN_SHARE = 0.5;
const CLUSTER_WINDOW_DAYS = 7;

interface PeriodCounts {
  genuine: number;
  claimed: number;
  flagged: number;
  total: number;
}

function countResults(rows: VerificationLogEntry[]): PeriodCounts {
  const c: PeriodCounts = { genuine: 0, claimed: 0, flagged: 0, total: rows.length };
  for (const r of rows) {
    if (r.result === "genuine") c.genuine += 1;
    else if (r.result === "already-claimed") c.claimed += 1;
    else if (r.result === "flagged") c.flagged += 1;
  }
  return c;
}

function inWindow(row: VerificationLogEntry, now: number, days: number): boolean {
  const cutoff = now - days * 86400000;
  return new Date(row.timestamp).getTime() >= cutoff;
}

/** The real calendar-day span of a set of rows (e.g. the flagged Houston run). */
function spanDays(rows: VerificationLogEntry[]): number {
  if (rows.length === 0) return 0;
  const times = rows.map((r) => new Date(r.timestamp).getTime());
  const lo = Math.min(...times);
  const hi = Math.max(...times);
  return Math.max(1, Math.ceil((hi - lo) / 86400000));
}

/** Decode the active filters from the URL search params. */
function decodeFilters(sp: Record<string, string | string[] | undefined>): VerificationFilters {
  const raw = (k: string): string | undefined => {
    const v = sp[k];
    return Array.isArray(v) ? v[0] : v;
  };
  const resultParam = raw("result");
  const results = resultParam
    ? (resultParam
        .split(",")
        .filter((r): r is ResultFilter => ACTIVE_RESULTS.includes(r as ResultFilter)))
    : [];
  const daysParam = Number(raw("days"));
  const days = Number.isFinite(daysParam) && daysParam > 0 ? daysParam : 7;
  return {
    results,
    pressingId: raw("pressing") ?? "all",
    location: raw("location") ?? "all",
    days,
  };
}

/* The platform verification-registry address (a platform-level on-chain fact for
   the handoff engineer). Modeled Polygon, resolvable on the explorer. */
const VERIFICATION_CONTRACT = "0x5B53Ff19A0c4E1d7c2F0a9B8e34D612aFae71C09";
const EXPLORER_BASE = "https://polygonscan.com";

export default function AdminVerificationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  // The AdminShell chrome (nav + topbar title) renders immediately from the
  // layout; the data-dependent body streams behind a Suspense boundary so a slow
  // adapter (e.g. a real API later) shows the paper-stock skeleton, never a blank
  // await or a centered spinner (briefs/admin-verifications.md §6 Loading).
  return (
    <Suspense fallback={<VerificationsSkeleton />}>
      <VerificationsContent searchParams={searchParams} />
    </Suspense>
  );
}

async function VerificationsContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const adapter = getAdapter();

  let allLog: VerificationLogEntry[] = [];
  let clusters: FlaggedCluster[] = [];
  let pressings: Pressing[] = [];
  let errored = false;

  try {
    [allLog, clusters, pressings] = await Promise.all([
      adapter.listVerifications(),
      adapter.listFlaggedClusters(),
      adapter.listPressings(),
    ]);
  } catch {
    errored = true;
  }

  const sp = await searchParams;
  const filters = decodeFilters(sp);

  // Empty (genuine first-run): no rows at all, the data is truly empty.
  const firstRun = !errored && allLog.length === 0;

  const now = resolveNow(allLog);

  // Newest-first ordering for the feed.
  const sorted = [...allLog].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  // The current window (the active time filter) is the denominator for the
  // "Showing X of Y" read; the active filters narrow it to the displayed rows.
  const windowRows = sorted.filter((r) => inWindow(r, now, filters.days));
  const displayedRows = windowRows.filter((r) => {
    if (filters.results.length > 0 && !filters.results.includes(r.result as ResultFilter)) {
      return false;
    }
    if (filters.pressingId !== "all" && r.pressingId !== filters.pressingId) return false;
    if (filters.location !== "all" && r.location !== filters.location) return false;
    return true;
  });

  // The one number: flagged in the last 7 days, with the prior-week trend.
  const thisWeek = sorted.filter((r) => inWindow(r, now, 7));
  const priorWeek = sorted.filter(
    (r) => !inWindow(r, now, 7) && inWindow(r, now, 14)
  );
  const weekCounts = countResults(thisWeek);
  const priorFlagged = countResults(priorWeek).flagged;

  const flaggedThisWeek = weekCounts.flagged;
  const trend = describeTrend(flaggedThisWeek, priorFlagged);
  const headerTone: "alarm" | "calm" | "default" =
    flaggedThisWeek > priorFlagged && flaggedThisWeek >= CLUSTER_MIN_FLAGGED
      ? "alarm"
      : flaggedThisWeek === 0
        ? "calm"
        : "default";

  // The live cluster: detected from the data, matched to the seeded cluster for
  // the pressing/contract metadata. We compute the share + window from the real
  // rows so the displayed numbers are honest, not the brief's illustrative ones.
  const cluster = errored ? null : detectCluster(sorted, now, clusters, pressings);

  // Filter option lists.
  const pressingOptions: PressingOption[] = buildPressingOptions(allLog, pressings);
  const locationOptions = Array.from(new Set(allLog.map((r) => r.location))).sort((a, b) =>
    a.localeCompare(b)
  );

  return (
    <div className="mx-auto flex w-full max-w-[1180px] flex-col">
      <AdminPageHeader
        eyebrow="Verification log"
        headingId="verifications-heading"
        title="Every tap, genuine or not"
        tone={firstRun ? "calm" : headerTone}
        stock="paper"
        // The one-big-number gets a count-roll motion hook (Phase 4.5 attaches
        // the roll to data-motion="count-roll"; here it is the static figure).
        bigNumber={
          <span data-motion="count-roll" data-value={flaggedThisWeek} className="inline-flex items-baseline gap-[0.4ch]">
            {flaggedThisWeek}
            <span className="font-[family-name:var(--font-display)] text-[0.34em] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-on-paper-mid)]">
              flagged this week
            </span>
          </span>
        }
        qualifier={firstRun ? "No taps logged yet. The first scan will land here." : trend}
        secondary={
          firstRun ? undefined : (
            <PeriodBreakdown counts={weekCounts} />
          )
        }
      />

      <VerificationLog
        rows={displayedRows}
        windowTotal={windowRows.length}
        filters={filters}
        pressingOptions={pressingOptions}
        locationOptions={locationOptions}
        cluster={cluster}
        verificationContract={{
          value: VERIFICATION_CONTRACT,
          href: `${EXPLORER_BASE}/address/${VERIFICATION_CONTRACT}`,
        }}
        explorerBase={EXPLORER_BASE}
        errored={errored}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Loading skeleton: paper-toned hairline placeholders at the feed's rhythm.    */
/* No shimmer (the banned motion); static blocks the real content replaces.     */
/* -------------------------------------------------------------------------- */

function SkelBar({ w, h = 12 }: { w: string; h?: number }) {
  return (
    <span
      aria-hidden="true"
      className="block rounded-[var(--r-xs)] bg-[color-mix(in_oklch,var(--border-paper)_55%,transparent)]"
      style={{ width: w, height: `${h}px` }}
    />
  );
}

function VerificationsSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-[var(--space-lg)]" role="status" aria-busy="true">
      <span className="sr-only">Loading the verification log</span>

      {/* Header: eyebrow, title, the big number block, a breakdown row. */}
      <div className="flex flex-col gap-[var(--space-md)] pb-[var(--space-lg)]">
        <SkelBar w="120px" h={10} />
        <SkelBar w="min(260px, 70%)" h={20} />
        <div className="flex items-stretch gap-[var(--space-md)]">
          <span aria-hidden="true" className="w-[3px] flex-none rounded-[var(--r-xs)] bg-[color-mix(in_oklch,var(--border-paper)_60%,transparent)]" />
          <div className="flex flex-col gap-[8px]">
            <SkelBar w="180px" h={44} />
            <SkelBar w="min(280px, 80%)" h={12} />
          </div>
        </div>
      </div>

      {/* Cluster callout placeholder (full-width panel). */}
      <div className="rounded-[var(--r-md)] border border-[var(--border-paper)] bg-[color-mix(in_oklch,var(--border-paper)_14%,var(--paper))] p-[var(--space-lg)]">
        <div className="flex flex-col gap-[var(--space-sm)]">
          <SkelBar w="min(420px, 85%)" h={18} />
          <SkelBar w="min(560px, 95%)" h={12} />
          <SkelBar w="180px" h={34} />
        </div>
      </div>

      {/* Filter bar placeholder. */}
      <div className="flex flex-wrap items-center gap-[var(--space-sm)]">
        <SkelBar w="120px" h={40} />
        <SkelBar w="120px" h={40} />
        <span className="ml-auto"><SkelBar w="200px" h={36} /></span>
      </div>

      {/* Feed skeleton rows on the paper canvas. */}
      <div className="flex flex-col">
        <div className="border-b border-[var(--border-paper)] py-[10px]">
          <SkelBar w="40%" h={10} />
        </div>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="flex items-center gap-[var(--space-md)] border-b border-[var(--border-paper)] py-[14px]">
            <SkelBar w="150px" h={20} />
            <SkelBar w="90px" h={12} />
            <span className="flex-1"><SkelBar w={`${55 + ((i * 7) % 35)}%`} h={12} /></span>
            <SkelBar w="120px" h={14} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* The period breakdown: an honest count row, each result with its mark.       */
/* Not a donut, not the banned big-number-plus-three-stat-cards template.      */
/* -------------------------------------------------------------------------- */

function PeriodBreakdown({ counts }: { counts: PeriodCounts }) {
  const items = [
    {
      key: "genuine",
      n: counts.genuine,
      word: "genuine",
      Icon: CheckCircle2,
      tint: "text-[var(--teal-verified)]",
    },
    {
      key: "claimed",
      n: counts.claimed,
      word: "already claimed",
      Icon: Disc3,
      tint: "text-[var(--ink-marigold-dim)]",
    },
    {
      key: "flagged",
      n: counts.flagged,
      word: "flagged",
      Icon: OctagonX,
      tint: "text-[var(--ink-coral)]",
    },
  ];
  return (
    <div className="flex flex-wrap items-center gap-x-[var(--space-lg)] gap-y-[var(--space-xs)]">
      {items.map(({ key, n, word, Icon, tint }) => (
        <span
          key={key}
          className="inline-flex items-center gap-[6px] font-[family-name:var(--font-body)] text-[0.9375rem] text-[var(--text-on-paper-mid)]"
        >
          <Icon className={`size-[15px] shrink-0 ${tint}`} aria-hidden="true" strokeWidth={2.25} />
          <span className="font-semibold text-[var(--text-hi)] [font-variant-numeric:tabular-nums_lining]">
            {n}
          </span>
          {word}
        </span>
      ))}
      <span className="font-[family-name:var(--font-body)] text-[0.9375rem] text-[var(--text-low)] [font-variant-numeric:tabular-nums_lining]">
        {counts.total} taps this week
      </span>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Trend copy (in voice, no em dashes)                                         */
/* -------------------------------------------------------------------------- */

function describeTrend(thisWeek: number, prior: number): string {
  if (thisWeek === 0) return "Nothing flagged this week. About as quiet as it gets.";
  if (prior === 0) return `Up from none the week before. Worth a look.`;
  if (thisWeek > prior) return `Up from ${prior} the week before.`;
  if (thisWeek < prior) return `Down from ${prior} the week before.`;
  return "About the usual.";
}

/* -------------------------------------------------------------------------- */
/* Cluster detection                                                           */
/* -------------------------------------------------------------------------- */

function detectCluster(
  sorted: VerificationLogEntry[],
  now: number,
  seededClusters: FlaggedCluster[],
  pressings: Pressing[]
): ClusterCallout | null {
  const windowRows = sorted.filter((r) => inWindow(r, now, CLUSTER_WINDOW_DAYS));

  // Group by location: total taps and flagged taps in the window.
  const byLocation = new Map<string, { total: number; flagged: VerificationLogEntry[] }>();
  for (const r of windowRows) {
    const bucket = byLocation.get(r.location) ?? { total: 0, flagged: [] };
    bucket.total += 1;
    if (r.result === "flagged") bucket.flagged.push(r);
    byLocation.set(r.location, bucket);
  }

  // Find the worst location that crosses the threshold.
  let best: { location: string; flagged: VerificationLogEntry[]; total: number; share: number } | null = null;
  for (const [location, { total, flagged }] of byLocation) {
    if (flagged.length < CLUSTER_MIN_FLAGGED) continue;
    const share = total > 0 ? flagged.length / total : 0;
    if (share < CLUSTER_MIN_SHARE) continue;
    if (!best || flagged.length > best.flagged.length) {
      best = { location, flagged, total, share };
    }
  }

  if (!best) return null;

  // Match the seeded cluster for the pressing/contract metadata.
  const seed = seededClusters.find((c) => c.location === best!.location);
  const pressing = seed ? pressings.find((p) => p.id === seed.pressingId) : undefined;

  const pressingTitle = seed?.pressingTitle ?? "one pressing";
  const pressingDetail = pressing
    ? `${pressing.artist} (${pressing.format})`
    : "the same pressing";
  const contractAddress = pressing?.contractAddress ?? VERIFICATION_CONTRACT;

  return {
    id: seed?.id ?? `cluster-${best.location}`,
    location: best.location,
    pressingTitle,
    pressingDetail,
    flaggedCount: best.flagged.length,
    tapsAtLocation: best.total,
    sharePercent: Math.round(best.share * 100),
    windowDays: spanDays(best.flagged),
    contractAddress,
    filter: {
      location: best.location,
      results: ["flagged"],
      days: CLUSTER_WINDOW_DAYS,
    },
  };
}

/* -------------------------------------------------------------------------- */
/* Pressing options (only pressings that actually appear in the log)           */
/* -------------------------------------------------------------------------- */

function buildPressingOptions(
  log: VerificationLogEntry[],
  pressings: Pressing[]
): PressingOption[] {
  const ids = new Set<string>();
  for (const r of log) if (r.pressingId) ids.add(r.pressingId);
  const options: PressingOption[] = [];
  for (const id of ids) {
    const p = pressings.find((x) => x.id === id);
    const fromLog = log.find((r) => r.pressingId === id)?.pressingTitle;
    options.push({ id, label: p?.title ?? fromLog ?? id });
  }
  return options.sort((a, b) => a.label.localeCompare(b.label));
}
