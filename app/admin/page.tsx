import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import {
  Disc3,
  Send,
  Coins,
  ScanLine,
  ArrowUpRight,
  CircleCheck,
} from "lucide-react";

import { getAdapter } from "@/lib/data";
import type {
  VerificationLogEntry,
  FlaggedCluster,
  Pressing,
  RoyaltySplit,
} from "@/lib/data/types";
import { cn } from "@/lib/utils";

import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import {
  PaperCard,
  PaperCardEyebrow,
  PaperCardTitle,
} from "@/components/admin/PaperCard";
import { StatusPill } from "@/components/admin/StatusPill";
import { OnChainFact } from "@/components/OnChainFact";
import { Button } from "@/components/ui/button";

import { FlaggedClusterCallout } from "@/components/admin/hub/FlaggedClusterCallout";
import { ExportLogButton } from "@/components/admin/hub/ExportLogButton";
import { HubSkeleton } from "@/components/admin/hub/HubSkeleton";
import { PanelError } from "@/components/admin/hub/PanelError";

/** A resilient fetch wrapper: a failed adapter call surfaces as a panel-level
 *  error (the brief: one panel fails, the rest of the hub is fine), never a
 *  thrown whole-page crash. */
type Loaded<T> = { ok: true; data: T } | { ok: false };

async function safe<T>(p: Promise<T>): Promise<Loaded<T>> {
  try {
    return { ok: true, data: await p };
  } catch {
    return { ok: false };
  }
}

export const metadata: Metadata = {
  title: "Operator hub",
  description:
    "The back office at a glance: this week's verifications, the flagged-cluster watch, active drops, royalties owed to the artists, and a way into every working surface.",
};

/* ==========================================================================
   The Operator Hub (briefs/admin.md §5b). A server component: it awaits the
   adapter, derives Naomi's one-number-per-concern figures, and renders the
   header band, the prominent flagged-cluster callout, the unequal-weight
   summary grid (recent verifications / active drops / royalties owed-vs-paid /
   shortcuts), and the thin operational status strip.

   The shell (sidebar + topbar) is provided by app/admin/layout.tsx; this file
   builds only the body, which sits on the paper data canvas the shell scopes.
   Everything reads ink-on-warm-paper: a label's back office under a fluorescent
   tube, never clinical white SaaS.
   ========================================================================== */

/* -------------------------------------------------------------------------- */
/* Derivation helpers (pure; operate on the adapter's read-only data).        */
/* -------------------------------------------------------------------------- */

const NOW = new Date("2026-06-14T15:00:00Z");

/** "Sunday, June 14" style greeting date, in the label's plain register. */
function greetingDate(d: Date): string {
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

/** A plain relative time ("14 min ago", "2 hr ago", "yesterday"). */
function relativeTime(iso: string, now: Date): string {
  const then = new Date(iso).getTime();
  const diffMs = now.getTime() - then;
  const mins = Math.round(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.round(hours / 24);
  if (days === 1) return "yesterday";
  return `${days} days ago`;
}

/** Map a verification result to the platform StatusPill vocabulary + word. */
function resultPill(result: VerificationLogEntry["result"]): {
  status: "genuine" | "claimed" | "flagged";
  label: string;
} {
  switch (result) {
    case "genuine":
      return { status: "genuine", label: "Genuine" };
    case "already-claimed":
      return { status: "claimed", label: "Already claimed" };
    default:
      // flagged / error both read as "Could not verify" here (the hub is a
      // glance; the full log disambiguates a network error from a flag).
      return { status: "flagged", label: "Could not verify" };
  }
}

/** ETH figures render in Spectral tabular figures (NEVER mono): 2 dp, trimmed. */
function eth(amount: number): string {
  return amount.toFixed(2);
}

/* -------------------------------------------------------------------------- */

export default function AdminHubPage() {
  // The static chrome streams instantly; the data body waits behind Suspense,
  // showing the paper-toned skeleton until the adapter resolves (briefs/admin.md
  // §6 Loading). The shell (sidebar + topbar) is already instant in the layout.
  return (
    <Suspense fallback={<HubSkeleton />}>
      <HubBody />
    </Suspense>
  );
}

async function HubBody() {
  const adapter = getAdapter();

  // Each concern is fetched resiliently: if one adapter call fails, only that
  // panel shows an in-voice error, the rest of the hub renders (brief §6 Error).
  const [scansLoad, clustersLoad, pressingsLoad, royaltiesLoad] = await Promise.all([
    safe(adapter.listVerifications({ days: 7 })),
    safe(adapter.listFlaggedClusters()),
    safe(adapter.listPressings()),
    safe(adapter.listRoyalties()),
  ]);

  const weekScans = scansLoad.ok ? scansLoad.data : null;
  const cluster: FlaggedCluster | undefined = clustersLoad.ok ? clustersLoad.data[0] : undefined;
  const pressings = pressingsLoad.ok ? pressingsLoad.data : null;
  const royalties = royaltiesLoad.ok ? royaltiesLoad.data : null;

  // The alarm number + weekly tally (from the scans concern).
  const flaggedThisWeek = weekScans?.filter((v) => v.result === "flagged").length ?? 0;
  const genuineThisWeek = weekScans?.filter((v) => v.result === "genuine").length ?? 0;
  const claimedThisWeek = weekScans?.filter((v) => v.result === "already-claimed").length ?? 0;
  const recent = weekScans
    ? [...weekScans].sort((a, b) => b.timestamp.localeCompare(a.timestamp)).slice(0, 5)
    : [];

  // Active drops (from the pressings concern).
  const activeDrops: Pressing[] =
    pressings?.filter((p) => p.status === "minting" || p.status === "claimable") ?? [];
  const flagship = activeDrops.find((p) => p.status === "minting") ?? activeDrops[0];

  // Royalties: owed vs paid (from the royalties + pressings concerns).
  const earnedThisQuarter = royalties?.reduce((s, r) => s + r.earnedThisPeriodEth, 0) ?? 0;
  const owedNow = royalties?.reduce((s, r) => s + r.owedNowEth, 0) ?? 0;
  const largestOwed = royalties && pressings ? findLargestOwed(royalties, pressings) : null;
  const owedSplitCount = royalties?.filter((r) => r.owedNowEth > 0).length ?? 0;

  // Operational status (from the pressings concern).
  const published = pressings?.filter((p) => p.status !== "draft" && p.status !== "upcoming") ?? [];
  const pinnedCount = published.filter((p) => p.metadataPinned).length;
  const renderRunning = published.filter(
    (p) => p.opensearRenderCheck === "pending" || p.magicEdenRenderCheck === "pending"
  );
  const renderFailed = published.filter(
    (p) => p.opensearRenderCheck === "fail" || p.magicEdenRenderCheck === "fail"
  );

  // Empty state: a brand-new label, nothing operated yet. Only when the
  // data loaded and is genuinely empty (not when a fetch failed).
  const isEmpty =
    pressingsLoad.ok &&
    scansLoad.ok &&
    pressings!.filter((p) => p.status !== "draft").length === 0 &&
    weekScans!.length === 0;

  if (isEmpty) {
    return <HubEmptyState dateLabel={greetingDate(NOW)} />;
  }

  return (
    <div className="flex flex-col gap-[var(--space-lg)]">
      {/* ===== 1. The one-number header band ===== */}
      <AdminPageHeader
        eyebrow="Operator hub"
        title={`${greetingDate(NOW)}. Here is the shop.`}
        headingId="hub-heading"
        tone={!scansLoad.ok ? "default" : flaggedThisWeek > 0 ? "alarm" : "calm"}
        bigNumber={
          !scansLoad.ok ? (
            <span className="text-[var(--text-on-paper-mid)]">?</span>
          ) : flaggedThisWeek > 0 ? (
            <span data-motion="count-roll" data-motion-value={flaggedThisWeek}>
              {flaggedThisWeek}
            </span>
          ) : (
            <span data-motion="count-roll" data-motion-value={genuineThisWeek}>
              {genuineThisWeek}
            </span>
          )
        }
        qualifier={
          !scansLoad.ok
            ? "We could not read this week's scans just now. The rest of the hub is below. Try the panel's retry."
            : flaggedThisWeek > 0
              ? cluster
                ? `${flaggedThisWeek} scans we could not verify this week, ${cluster.flaggedCount} of them the same pressing near ${cluster.location}. The rest of the shop is steady.`
                : `${flaggedThisWeek} scans we could not verify in the last 7 days. Worth a look in the log.`
              : `All ${genuineThisWeek} scans this week came back genuine. Nothing to chase.`
        }
        secondary={
          scansLoad.ok ? (
            <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-on-paper-mid)]">
              <span className="[font-variant-numeric:tabular-nums_lining]">{genuineThisWeek}</span>{" "}
              genuine,{" "}
              <span className="[font-variant-numeric:tabular-nums_lining]">{claimedThisWeek}</span>{" "}
              already claimed,{" "}
              <span className="[font-variant-numeric:tabular-nums_lining]">{flaggedThisWeek}</span>{" "}
              we could not verify, in the last 7 days.
            </p>
          ) : undefined
        }
        action={
          <Button
            variant="ink"
            size="default"
            render={<Link href="/admin/allowlists?compose=1" />}
            className="btn-ink text-[var(--text-on-paper)]"
          >
            Compose an airdrop
          </Button>
        }
        stock="paper"
        className="pb-0"
      />

      {/* ===== 2. The prominent flagged-cluster callout (full-width coral) ===== */}
      {cluster ? (
        <FlaggedClusterCallout
          location={cluster.location}
          pressingTitle={cluster.pressingTitle}
          flaggedCount={cluster.flaggedCount}
          windowDays={cluster.windowDays}
          shareOfTaps={cluster.shareOfTaps}
          logHref="/admin/verifications?location=Houston"
        />
      ) : null}

      {/* ===== 3. The summary grid (unequal-weight panels, NOT a 3-stat row) ===== */}
      <div className="grid grid-cols-1 gap-[var(--space-lg)] lg:grid-cols-12">
        {/* Recent verifications: the widest panel (spans 7 of 12 at wide). */}
        <RecentVerificationsPanel
          recent={recent}
          failed={!scansLoad.ok}
          genuine={genuineThisWeek}
          claimed={claimedThisWeek}
          flagged={flaggedThisWeek}
          now={NOW}
          className="lg:col-span-7"
        />

        {/* Royalties owed vs paid: the mission, second loudest (spans 5). */}
        <RoyaltiesPanel
          earnedThisQuarter={earnedThisQuarter}
          owedNow={owedNow}
          owedSplitCount={owedSplitCount}
          largestOwed={largestOwed}
          failed={!royaltiesLoad.ok}
          className="lg:col-span-5"
        />

        {/* Active drops: the mint/claim activity (spans 7). */}
        <ActiveDropsPanel
          drops={activeDrops}
          flagship={flagship}
          failed={!pressingsLoad.ok}
          className="lg:col-span-7"
        />

        {/* Quick shortcuts: four tactile entries into the sub-surfaces (spans 5). */}
        <QuickShortcutsPanel exportRows={recent} now={NOW} className="lg:col-span-5" />
      </div>

      {/* ===== 4. The thin operational status strip ===== */}
      {pressingsLoad.ok ? (
        <OperationalStatusStrip
          publishedCount={published.length}
          pinnedCount={pinnedCount}
          running={renderRunning}
          failed={renderFailed}
        />
      ) : null}
    </div>
  );
}

/* ========================================================================== */
/* Panel: Recent verifications (the widest summary panel).                    */
/* ========================================================================== */

function RecentVerificationsPanel({
  recent,
  failed,
  genuine,
  claimed,
  flagged,
  now,
  className,
}: {
  recent: VerificationLogEntry[];
  failed: boolean;
  genuine: number;
  claimed: number;
  flagged: number;
  now: Date;
  className?: string;
}) {
  return (
    <PaperCard as="section" inset="default" className={className} aria-labelledby="recent-scans-heading">
      <div className="flex flex-col gap-[var(--space-md)]">
        <div className="flex items-baseline justify-between gap-[var(--space-md)]">
          <div className="flex flex-col gap-[2px]">
            <PaperCardEyebrow>Recent verifications</PaperCardEyebrow>
            <PaperCardTitle id="recent-scans-heading">The latest taps</PaperCardTitle>
          </div>
          {/* The honest weekly tally, plain Spectral tabular figures. */}
          {!failed ? (
            <p className="hidden shrink-0 text-right font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-on-paper-mid)] sm:block">
              <span className="[font-variant-numeric:tabular-nums_lining] text-[var(--text-hi)]">
                {genuine + claimed + flagged}
              </span>{" "}
              this week
            </p>
          ) : null}
        </div>

        {failed ? (
          <PanelError what="this week's scans" />
        ) : (
          <>
            {/* The 5-row preview. A real list with labelled fields, not a table (it
                is short); each row carries the result pill (icon + word, never
                colour alone), the pressing, the place, and the relative time. */}
            <ul className="m-0 flex list-none flex-col p-0">
              {recent.map((entry) => {
                const pill = resultPill(entry.result);
                const place = entry.location;
                return (
                  <li
                    key={entry.id}
                    className="row-tint flex flex-col gap-[6px] border-b border-[var(--border-hairline)] py-[var(--space-sm)] last:border-b-0 sm:flex-row sm:items-center sm:justify-between sm:gap-[var(--space-md)]"
                  >
                    <div className="flex min-w-0 items-center gap-[var(--space-sm)]">
                      <StatusPill status={pill.status} label={pill.label} size="sm" />
                      <span className="min-w-0 truncate font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-hi)]">
                        {entry.pressingTitle ?? "Unrecognized tag"}
                      </span>
                    </div>
                    <div className="flex min-w-0 items-center gap-[var(--space-xs)] font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-on-paper-mid)] sm:shrink-0">
                      <span className="min-w-0 truncate">{place}</span>
                      <span aria-hidden="true" className="text-[var(--text-low)]">
                        {"·"}
                      </span>
                      <span className="whitespace-nowrap [font-variant-numeric:tabular-nums_lining]">
                        {relativeTime(entry.timestamp, now)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}

        <PanelFooterLink href="/admin/verifications" label="Open the verification log" />
      </div>
    </PaperCard>
  );
}

/* ========================================================================== */
/* Panel: Royalties owed vs paid (the mission).                               */
/* ========================================================================== */

function RoyaltiesPanel({
  earnedThisQuarter,
  owedNow,
  owedSplitCount,
  largestOwed,
  failed,
  className,
}: {
  earnedThisQuarter: number;
  owedNow: number;
  owedSplitCount: number;
  largestOwed: { amountEth: number; recipientName: string; pressingTitle: string } | null;
  failed: boolean;
  className?: string;
}) {
  const allPaid = owedNow <= 0.0001;
  return (
    <PaperCard as="section" inset="default" className={className} aria-labelledby="royalties-heading">
      <div className="flex h-full flex-col gap-[var(--space-md)]">
        <div className="flex flex-col gap-[2px]">
          <PaperCardEyebrow>Royalties, owed vs paid</PaperCardEyebrow>
          <PaperCardTitle id="royalties-heading">What the artists are owed</PaperCardTitle>
        </div>

        {failed ? (
          <>
            <PanelError what="the royalty figures" />
            <div className="mt-auto">
              <PanelFooterLink href="/admin/royalties" label="Review royalty splits" />
            </div>
          </>
        ) : (
          <>
            {/* Two figures, Spectral tabular. Owed is the one that matters, so it
                leads; "owed" is calm (not an error) when zero: a clean win. */}
            <div className="grid grid-cols-2 gap-[var(--space-md)]">
              <FigureBlock
                label="Owed out now"
                value={eth(owedNow)}
                unit="ETH"
                tone={allPaid ? "calm" : "owed"}
                roll
              />
              <FigureBlock label="Earned this quarter" value={eth(earnedThisQuarter)} unit="ETH" tone="plain" />
            </div>

            {/* The single named amount: the mission made legible. */}
            <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-on-paper-mid)]">
              {allPaid ? (
                <>Every artist and estate is paid up. Nothing waiting to go out.</>
              ) : largestOwed ? (
                <>
                  The largest is{" "}
                  <span className="font-semibold text-[var(--text-hi)] [font-variant-numeric:tabular-nums_lining]">
                    {eth(largestOwed.amountEth)} ETH
                  </span>{" "}
                  owed to {largestOwed.recipientName}, from {largestOwed.pressingTitle}. {owedSplitCount}{" "}
                  {owedSplitCount === 1 ? "pressing has" : "pressings have"} a balance to send.
                </>
              ) : null}
            </p>

            <div className="mt-auto">
              <PanelFooterLink href="/admin/royalties" label="Review royalty splits" />
            </div>
          </>
        )}
      </div>
    </PaperCard>
  );
}

/* ========================================================================== */
/* Panel: Active drops (mint/claim activity).                                 */
/* ========================================================================== */

function ActiveDropsPanel({
  drops,
  flagship,
  failed,
  className,
}: {
  drops: Pressing[];
  flagship?: Pressing;
  failed: boolean;
  className?: string;
}) {
  return (
    <PaperCard as="section" inset="default" className={className} aria-labelledby="drops-heading">
      <div className="flex flex-col gap-[var(--space-md)]">
        <div className="flex flex-col gap-[2px]">
          <PaperCardEyebrow>Active drops</PaperCardEyebrow>
          <PaperCardTitle id="drops-heading">What is minting now</PaperCardTitle>
        </div>

        {failed ? (
          <PanelError what="the active drops" />
        ) : drops.length === 0 ? (
          <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-on-paper-mid)]">
            No drops are open right now. Every pressing is either sold out or trading secondhand.
            Start a new collection to open the next one.
          </p>
        ) : (
          <>
            <ul className="m-0 flex list-none flex-col gap-[var(--space-md)] p-0">
              {drops.map((p) => {
                const claimed = p.runSize - p.remaining;
                const pct = Math.round((claimed / p.runSize) * 100);
                return (
                  <li key={p.id} className="flex flex-col gap-[6px]">
                    <div className="flex items-baseline justify-between gap-[var(--space-sm)]">
                      <span className="min-w-0 truncate font-[family-name:var(--font-body)] text-[length:var(--fs-body)] font-semibold text-[var(--text-hi)]">
                        {p.title}
                      </span>
                      <span className="shrink-0 whitespace-nowrap font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-on-paper-mid)] [font-variant-numeric:tabular-nums_lining]">
                        {claimed} of {p.runSize} claimed
                      </span>
                    </div>
                    {/* The progress bar: marigold ink on the paper. The track is a
                        deeper warm tone so the marigold fill is clearly perceivable
                        (>= 3:1 against the track), and the fill carries a hairline so
                        its end is legible even where luminance is close. A label sits
                        beneath, so the bar is never the sole carrier of the number. */}
                    <div
                      className="h-[10px] w-full overflow-hidden rounded-[var(--r-full)] border border-[var(--border-paper)] bg-[color-mix(in_oklch,var(--text-on-paper-mid)_22%,var(--paper))]"
                      role="progressbar"
                      aria-valuenow={pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${p.title}: ${claimed} of ${p.runSize} claimed`}
                    >
                      <span
                        className="block h-full rounded-[var(--r-full)] bg-[var(--ink-marigold)] shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--ink-overprint)_60%,transparent)]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-on-paper-mid)]">
                      <span className="[font-variant-numeric:tabular-nums_lining]">{p.remaining}</span>{" "}
                      remaining {"·"} {p.status === "minting" ? "public mint open" : "claimable with a record"}
                    </p>
                  </li>
                );
              })}
            </ul>

            {/* The on-chain fact for the flagship collection: the ONLY mono on this
                page, through the OnChainFact pill, copyable, linking to Polygonscan.
                Plain label ("Collection"); Devon finds it correct, Naomi ignores it. */}
            {flagship ? (
              <div className="flex flex-wrap items-center gap-[var(--space-sm)] border-t border-[var(--border-hairline)] pt-[var(--space-sm)]">
                <span className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-on-paper-mid)]">
                  {flagship.title} lives at
                </span>
                <OnChainFact
                  label="Collection"
                  value={flagship.contractAddress}
                  kind="address"
                  href={`https://polygonscan.com/address/${flagship.contractAddress}`}
                />
              </div>
            ) : null}
          </>
        )}

        <PanelFooterLink href="/admin/collections" label="Manage collections" />
      </div>
    </PaperCard>
  );
}

/* ========================================================================== */
/* Panel: Quick shortcuts (four tactile entries).                             */
/* ========================================================================== */

function QuickShortcutsPanel({
  exportRows,
  now,
  className,
}: {
  exportRows: VerificationLogEntry[];
  now: Date;
  className?: string;
}) {
  return (
    <PaperCard as="section" inset="default" className={className} aria-labelledby="shortcuts-heading">
      <div className="flex h-full flex-col gap-[var(--space-md)]">
        <div className="flex flex-col gap-[2px]">
          <PaperCardEyebrow>Jump in</PaperCardEyebrow>
          <PaperCardTitle id="shortcuts-heading">Start a job</PaperCardTitle>
        </div>

        {/* A primary/ghost mix of verb+object actions; NOT identical cards. */}
        <div className="grid grid-cols-1 gap-[var(--space-sm)] sm:grid-cols-2">
          <Button
            variant="ink"
            size="default"
            render={<Link href="/admin/collections?new=1" />}
            className="btn-ink w-full justify-center text-[var(--text-on-paper)]"
          >
            <Disc3 className="size-[15px]" aria-hidden="true" strokeWidth={2.25} />
            New collection
          </Button>
          <Button
            variant="ghost"
            size="default"
            render={<Link href="/admin/allowlists?compose=1" />}
            className="btn-ghost w-full justify-center hover:text-[var(--text-on-paper)]"
          >
            <Send className="size-[15px]" aria-hidden="true" strokeWidth={2.25} />
            Compose an airdrop
          </Button>
          <Button
            variant="ghost"
            size="default"
            render={<Link href="/admin/royalties" />}
            className="btn-ghost w-full justify-center hover:text-[var(--text-on-paper)]"
          >
            <Coins className="size-[15px]" aria-hidden="true" strokeWidth={2.25} />
            Set a royalty split
          </Button>
          <ExportLogButton
            rows={exportRows.map((r) => ({
              result: resultPill(r.result).label,
              pressingTitle: r.pressingTitle ?? "Unrecognized tag",
              location: r.location,
              timestamp: relativeTime(r.timestamp, now),
            }))}
          />
        </div>
      </div>
    </PaperCard>
  );
}

/* ========================================================================== */
/* The thin operational status strip.                                         */
/* ========================================================================== */

function OperationalStatusStrip({
  publishedCount,
  pinnedCount,
  running,
  failed,
}: {
  publishedCount: number;
  pinnedCount: number;
  running: Pressing[];
  failed: Pressing[];
}) {
  const allPass = failed.length === 0 && running.length === 0;
  return (
    <PaperCard as="section" inset="sm" tone="quiet" aria-label="Operational status">
      <div className="flex flex-col gap-[var(--space-sm)] sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-[var(--space-md)] gap-y-[var(--space-xs)]">
          {failed.length > 0 ? (
            <StatusPill
              status="failed"
              label={`Render check failed on ${failed.length}`}
              size="default"
            />
          ) : running.length > 0 ? (
            <StatusPill
              status="building"
              label={`Render check running on ${running[0].title}`}
              size="default"
            />
          ) : (
            <StatusPill status="renders" label="All render checks passed" size="default" />
          )}

          <span className="inline-flex items-center gap-[6px] font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-on-paper-mid)]">
            {allPass ? (
              <CircleCheck className="size-[15px] text-[var(--teal-verified)]" aria-hidden="true" strokeWidth={2.25} />
            ) : null}
            Metadata pinned for{" "}
            <span className="[font-variant-numeric:tabular-nums_lining] text-[var(--text-hi)]">
              {pinnedCount}
            </span>{" "}
            of{" "}
            <span className="[font-variant-numeric:tabular-nums_lining] text-[var(--text-hi)]">
              {publishedCount}
            </span>{" "}
            published editions
          </span>
        </div>

        <Link
          href="/admin/collections"
          className="underline-draw self-start font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-on-paper-mid)] hover:text-[var(--text-hi)]"
        >
          See collection status
        </Link>
      </div>
    </PaperCard>
  );
}

/* ========================================================================== */
/* Small shared subparts.                                                      */
/* ========================================================================== */

function FigureBlock({
  label,
  value,
  unit,
  tone,
  roll = false,
}: {
  label: string;
  value: string;
  unit: string;
  /** tone drives the small accent rule: owed = marigold, calm (paid up) = teal. */
  tone: "owed" | "calm" | "plain";
  /** When true, the number carries the count-roll motion hook (Phase 4.5). */
  roll?: boolean;
}) {
  return (
    <div className="flex flex-col gap-[2px]">
      <span className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-on-paper-mid)]">
        {label}
      </span>
      <span className="flex items-stretch gap-[var(--space-sm)]">
        {/* A small accent rule by tone (reinforcement only; the figure itself is
            a warm text token and the calm/owed read also lives in the copy). */}
        {tone !== "plain" ? (
          <span
            aria-hidden="true"
            className={cn(
              "w-[3px] flex-none self-stretch rounded-[var(--r-xs)]",
              tone === "calm" ? "bg-[var(--teal-verified)]" : "bg-[var(--ink-marigold)]"
            )}
          />
        ) : null}
        <span className="flex items-baseline gap-[6px]">
          {/* The figure: large Spectral tabular, a warm text token (never an
              ink-as-text). The count-roll hook sits on this host span. */}
          <span
            data-motion={roll ? "count-roll" : undefined}
            className="font-[family-name:var(--font-body)] text-[clamp(1.6rem,3vw,2.1rem)] font-semibold leading-[1.05] tracking-[-0.01em] text-[var(--text-hi)] [font-variant-numeric:tabular-nums_lining]"
          >
            {value}
          </span>
          <span className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] font-semibold text-[var(--text-on-paper-mid)]">
            {unit}
          </span>
        </span>
      </span>
    </div>
  );
}

function PanelFooterLink({ href, label }: { href: string; label: string }) {
  // On the paper stock the inks fail AA as text, so the hover DEEPENS to the
  // espresso ink (AAA) rather than warming to marigold/overprint (which would
  // read as a clickable brand colour but fail contrast). The marigold accent is
  // carried by the arrow's small travel, not by the label colour.
  return (
    <Link
      href={href}
      className="group mt-[var(--space-xs)] inline-flex items-center gap-[4px] self-start font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-on-paper-mid)] transition-colors duration-[var(--duration-base)] [transition-timing-function:var(--ease-tonearm)] hover:text-[var(--text-on-paper)] focus-visible:outline focus-visible:outline-[var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring-offset)]"
    >
      {label}
      <ArrowUpRight
        className="size-[14px] text-[var(--text-low)] transition-[transform,color] duration-[var(--duration-base)] [transition-timing-function:var(--ease-tonearm)] group-hover:translate-x-[1px] group-hover:-translate-y-[1px] group-hover:text-[var(--ink-marigold)]"
        aria-hidden="true"
        strokeWidth={2.25}
      />
    </Link>
  );
}

/* ========================================================================== */
/* The empty state (a brand-new label, nothing operated yet).                 */
/* ========================================================================== */

function HubEmptyState({ dateLabel }: { dateLabel: string }) {
  return (
    <div className="flex flex-col gap-[var(--space-lg)]">
      <AdminPageHeader
        eyebrow="Operator hub"
        title="The shop is set up. Press your first edition."
        headingId="hub-heading"
        tone="default"
        bigNumber={<span className="text-[var(--text-mid)]">0</span>}
        qualifier="No scans yet. Once a record ships and someone taps the sleeve, every verification shows up here."
        stock="paper"
        className="pb-0"
      />

      <PaperCard as="section" inset="lg" aria-labelledby="empty-heading">
        <div className="flex max-w-[60ch] flex-col gap-[var(--space-md)]">
          <PaperCardEyebrow>First run</PaperCardEyebrow>
          <PaperCardTitle id="empty-heading">No collections yet</PaperCardTitle>
          <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-on-paper-mid)]">
            A collection is a pressing&apos;s digital edition: its cover art, its rarity sheet,
            and its metadata. Start one, set the run size and the royalty split, and it shows up
            here with its drop, its scans, and what the artists are owed. {dateLabel} is a good day
            to press the first one.
          </p>
          <div className="flex flex-col gap-[var(--space-sm)] sm:flex-row">
            <Button
              variant="ink"
              size="default"
              render={<Link href="/admin/collections?new=1" />}
              className="btn-ink text-[var(--text-on-paper)]"
            >
              <Disc3 className="size-[15px]" aria-hidden="true" strokeWidth={2.25} />
              New collection
            </Button>
            <Button
              variant="ghost"
              size="default"
              render={<Link href="/admin/verifications" />}
              className="btn-ghost hover:text-[var(--text-on-paper)]"
            >
              <ScanLine className="size-[15px]" aria-hidden="true" strokeWidth={2.25} />
              See the verification log
            </Button>
          </div>
        </div>
      </PaperCard>
    </div>
  );
}

/* ========================================================================== */
/* Derivation: the single largest amount owed, named in plain words.          */
/* ========================================================================== */

function findLargestOwed(
  royalties: RoyaltySplit[],
  pressings: Pressing[],
): { amountEth: number; recipientName: string; pressingTitle: string } | null {
  let best: { amountEth: number; recipientName: string; pressingTitle: string } | null = null;
  for (const split of royalties) {
    if (split.owedNowEth <= 0) continue;
    const pressing = pressings.find((p) => p.id === split.pressingId);
    // The artist/estate (not the label) is the recipient we name: the mission
    // is to pay the artists, so the artist's share of the owed amount leads.
    const artistRecipient =
      split.recipients.find((r) => r.role !== "label" && r.role !== "licensing-partner") ??
      split.recipients[0];
    // Their share of this pressing's owed balance.
    const amount = (split.owedNowEth * artistRecipient.splitPercent) / 100;
    if (!best || amount > best.amountEth) {
      best = {
        amountEth: amount,
        recipientName: artistRecipient.name,
        pressingTitle: pressing?.title ?? "a pressing",
      };
    }
  }
  return best;
}
