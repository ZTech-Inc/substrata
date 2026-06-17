"use client";

import * as React from "react";
import {
  ChevronLeft,
  RotateCw,
  ExternalLink,
  Check,
  Info,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { StatusPill } from "@/components/admin/StatusPill";
import { PaperCard } from "@/components/admin/PaperCard";
import { CoverTile } from "@/components/collection/CoverTile";
import { OnChainFact } from "@/components/OnChainFact";

import {
  type CollectionRow,
  type ReadinessItem,
  toRarityRows,
  groupRarity,
  allCategoriesSum,
  readinessItems,
  isReadyToPublish,
  thingsLeft,
  metadataLine,
  formatDate,
  formatMaticPrice,
} from "./collection-view";
import { RarityEditor } from "./RarityEditor";
import { PublishModal } from "./PublishModal";

/*
  CollectionBuilder: the single-collection detail/edit state.

  A two-region layout (briefs/admin-collections.md §5b): a left rail of section
  anchors (Overview, Rarity sheet, Metadata & marketplace, Mint config) on wide,
  collapsing to a horizontal anchor strip then stacked sections on narrow; the
  right is the working canvas. The header is the readiness read ("Ready to
  publish" / "2 things left before you can publish"), the loudest thing here.

  The builder holds the live rarity working copy (so the readiness read and the
  publish gate update as Naomi edits), the metadata/marketplace load-check async
  lifecycle, and the publish confirm modal. The on-chain facts are the only mono
  on the page.
*/

const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "rarity", label: "Rarity sheet" },
  { id: "metadata", label: "Metadata & marketplace" },
  { id: "mint", label: "Mint config" },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

export function CollectionBuilder({
  row,
  onBack,
}: {
  row: CollectionRow;
  onBack: () => void;
}) {
  const pressing = row.pressing;

  // The live, editable rarity working copy. Seeded once from the adapter record
  // (the parent keys this builder by collection id, so opening a different
  // collection remounts with a fresh seed: no reset effect needed). The editor
  // mutates this copy and reports the sum status back up so the readiness header
  // and the publish gate react live. The adapter is never written.
  const [rarityRows, setRarityRows] = React.useState(() =>
    toRarityRows(pressing.raritySheet)
  );

  const categories = React.useMemo(
    () => groupRarity(rarityRows, pressing.runSize),
    [rarityRows, pressing.runSize]
  );
  const raritySums = allCategoriesSum(categories);

  // The marketplace + metadata check states are local working state (a runnable
  // async action), seeded from the record, then advanced through the lifecycle.
  const [checks, setChecks] = React.useState(() => deriveChecks(row));

  const readiness = React.useMemo<ReadinessItem[]>(
    () =>
      readinessItems(
        {
          ...pressing,
          metadataPinned: checks.metadata === "pinned",
          opensearRenderCheck: checks.openSea,
          magicEdenRenderCheck: checks.magicEden,
        },
        raritySums
      ),
    [pressing, checks, raritySums]
  );
  const ready = isReadyToPublish(readiness);
  const left = thingsLeft(readiness);

  // Publish lifecycle: gated behind the centered confirm modal.
  const [published, setPublished] = React.useState(row.published);
  const [modalOpen, setModalOpen] = React.useState(false);

  // The publish button is rendered aria-disabled (not hard-disabled) until the
  // edition is ready, so it stays focusable and its tooltip can name what is
  // missing (briefs/admin-collections.md §5b.4); the click is guarded instead.
  const canPublish = ready && !published;
  const openPublish = () => {
    if (canPublish) setModalOpen(true);
  };

  const [activeSection, setActiveSection] = React.useState<SectionId>("overview");

  // Section anchors scroll to their region (by id, so no render-time ref reads)
  // and mark themselves active.
  const goToSection = (id: SectionId) => {
    setActiveSection(id);
    if (typeof document !== "undefined") {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const price = formatMaticPrice(pressing.price);

  return (
    <div className="flex flex-col gap-[var(--space-lg)]">
      {/* Breadcrumb + back path */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-[var(--space-xs)]">
        <Button variant="ghost" size="sm" onClick={onBack} className="!px-3">
          <ChevronLeft className="size-4" aria-hidden="true" />
          Collections
        </Button>
        <span className="text-[var(--text-low)]" aria-hidden="true">
          /
        </span>
        <span className="font-[family-name:var(--font-body)] text-[var(--text-mid)]">
          {row.title}
        </span>
      </nav>

      {/* The readiness header (the one-number read for this surface) */}
      <ReadinessHeader
        ready={ready || published}
        left={left}
        published={published}
        readiness={readiness}
        publishAction={
          <Button
            variant="ink"
            type="button"
            aria-disabled={!canPublish}
            onClick={openPublish}
            title={
              published
                ? "This edition is already published"
                : ready
                  ? `Publish the ${row.title} edition`
                  : `${left} ${left === 1 ? "thing is" : "things are"} left before you can publish`
            }
          >
            {published ? (
              <>
                <Check className="size-4" aria-hidden="true" />
                Published
              </>
            ) : (
              "Publish the edition"
            )}
          </Button>
        }
      />

      <div className="flex flex-col gap-[var(--space-lg)] lg:flex-row lg:items-start lg:gap-[var(--space-xl)]">
        {/* Left rail of section anchors (wide) / horizontal strip (narrow) */}
        <SectionRail active={activeSection} onSelect={goToSection} />

        {/* The working canvas */}
        <div className="flex min-w-0 flex-1 flex-col gap-[var(--space-lg)]">
          {/* ---- Overview band ---- */}
          <PaperCard
            as="section"
            id="overview"
            aria-labelledby="overview-heading"
            className="scroll-mt-[var(--space-lg)]"
          >
            <div className="flex flex-col gap-[var(--space-lg)] sm:flex-row sm:items-start">
              <div className="flex-none self-center sm:self-start">
                <span className="block size-[132px] overflow-hidden rounded-[var(--r-md)] ring-1 ring-[var(--border-hairline)] sm:size-[148px]">
                  <CoverTile
                    seed={row.coverSeed}
                    size={148}
                    theme="paper"
                    alt={`A representative cover variant for ${row.title} by ${row.artist}`}
                    idSuffix={`builder-${row.slug}`}
                  />
                </span>
              </div>

              <div className="flex min-w-0 flex-1 flex-col gap-[var(--space-sm)]">
                <div className="flex flex-col gap-[2px]">
                  <h2
                    id="overview-heading"
                    className="font-[family-name:var(--font-display)] text-[length:var(--fs-headline)] font-bold uppercase leading-[var(--lh-headline)] tracking-[var(--ls-headline)] text-[var(--text-hi)]"
                  >
                    {row.title}
                  </h2>
                  <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-title)] italic text-[var(--text-mid)]">
                    {row.artist}
                  </p>
                </div>

                <dl className="flex flex-wrap gap-x-[var(--space-lg)] gap-y-[var(--space-xs)]">
                  <OverviewFact label="Run size" value={`${pressing.runSize} copies`} />
                  <OverviewFact label="Minted" value={`${row.minted} of ${pressing.runSize}`} />
                  <OverviewFact label="Release" value={formatDate(pressing.releaseDate)} />
                  <OverviewFact label="Format" value={pressing.format} />
                </dl>

                {/* On-chain facts: the ONLY mono on the page. */}
                <div className="mt-[var(--space-xs)] flex flex-wrap gap-[var(--space-xs)]">
                  <OnChainFact
                    label="Contract"
                    value={pressing.contractAddress}
                    kind="address"
                    href={`https://polygonscan.com/address/${pressing.contractAddress}`}
                  />
                  <OnChainFact
                    label="Token ids"
                    value={`${pressing.tokenIdRange.start}…${pressing.tokenIdRange.end}`}
                    kind="token-id"
                    truncate={false}
                  />
                  <OnChainFact
                    label="Standard"
                    value={pressing.tokenStandard}
                    kind="standard"
                  />
                  {pressing.metadataUri ? (
                    <OnChainFact
                      label="Metadata"
                      value={pressing.metadataUri}
                      kind="uri"
                      href={`https://ipfs.io/ipfs/${pressing.metadataUri.replace("ipfs://", "")}`}
                    />
                  ) : null}
                </div>
              </div>
            </div>
          </PaperCard>

          {/* ---- Rarity sheet editor ---- */}
          <section
            id="rarity"
            aria-labelledby="rarity-heading"
            className="scroll-mt-[var(--space-lg)]"
          >
            <RarityEditor
              rows={rarityRows}
              runSize={pressing.runSize}
              onChange={setRarityRows}
            />
          </section>

          {/* ---- Metadata & marketplace load-check ---- */}
          <section
            id="metadata"
            aria-labelledby="metadata-heading"
            className="scroll-mt-[var(--space-lg)]"
          >
            <MetadataMarketplacePanel
              row={row}
              checks={checks}
              onChecksChange={setChecks}
            />
          </section>

          {/* ---- Mint config ---- */}
          <section
            id="mint"
            aria-labelledby="mint-heading"
            className="scroll-mt-[var(--space-lg)]"
          >
            <MintConfigPanel price={price} />
          </section>

          {/* Foot publish action (mirrors the header, for end-of-scroll reach) */}
          <div className="flex flex-col items-start gap-[var(--space-sm)] border-t border-[var(--border-hairline)] pt-[var(--space-lg)] sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-[52ch] font-[family-name:var(--font-body)] text-[var(--text-mid)]">
              {published
                ? "This edition is live. Buyers can mint and claim their numbered twin."
                : ready
                  ? "Everything checks out. Publish when you are ready to let records ship."
                  : `${left} ${left === 1 ? "thing is" : "things are"} left before you can publish. The checklist is up top.`}
            </p>
            <Button
              variant="ink"
              type="button"
              aria-disabled={!canPublish}
              onClick={openPublish}
              title={
                canPublish
                  ? `Publish the ${row.title} edition`
                  : published
                    ? "This edition is already published"
                    : `${left} ${left === 1 ? "thing is" : "things are"} left before you can publish`
              }
            >
              {published ? "Published" : "Publish the edition"}
            </Button>
          </div>
        </div>
      </div>

      <PublishModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        title={row.title}
        runSize={pressing.runSize}
        onPublished={() => setPublished(true)}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Readiness header                                                           */
/* -------------------------------------------------------------------------- */

function ReadinessHeader({
  ready,
  left,
  published,
  readiness,
  publishAction,
}: {
  ready: boolean;
  left: number;
  published: boolean;
  readiness: ReadinessItem[];
  publishAction: React.ReactNode;
}) {
  const bigRead = published
    ? "Published"
    : ready
      ? "Ready to publish"
      : `${left} ${left === 1 ? "thing" : "things"} left`;

  return (
    <PaperCard
      as="section"
      tone={ready || published ? "quiet" : "default"}
      aria-labelledby="readiness-heading"
    >
      <div className="flex flex-col gap-[var(--space-md)] md:flex-row md:items-start md:justify-between">
        <div className="flex items-stretch gap-[var(--space-md)]">
          <span
            aria-hidden="true"
            className={[
              "w-[3px] flex-none self-stretch rounded-[var(--r-xs)]",
              ready || published ? "bg-[var(--teal-verified)]" : "bg-[var(--ink-marigold-dim)]",
            ].join(" ")}
          />
          <div className="flex flex-col gap-[2px]">
            <p className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-mid)]">
              Before you publish
            </p>
            <h1
              id="readiness-heading"
              className="font-[family-name:var(--font-body)] text-[clamp(1.6rem,3.2vw,2.4rem)] font-semibold leading-[1.1] text-[var(--text-hi)]"
            >
              {bigRead}
            </h1>
            <p className="font-[family-name:var(--font-body)] text-[var(--text-mid)]">
              {published
                ? "This edition is live to mint and claim."
                : ready
                  ? "The rarity sheet sums, the metadata is pinned, and both marketplaces render the sample mint."
                  : "Finish each item below and the Publish button turns on."}
            </p>
          </div>
        </div>

        <div className="flex-none">{publishAction}</div>
      </div>

      {/* The readiness checklist: each item a StatusPill (word + mark + colour). */}
      <ul className="mt-[var(--space-md)] flex list-none flex-col gap-[var(--space-xs)] p-0 sm:flex-row sm:flex-wrap sm:gap-[var(--space-sm)]">
        {readiness.map((item) => (
          <li key={item.id} className="flex items-center gap-[var(--space-xs)]">
            <StatusPill
              status={item.done ? "passed" : "pending"}
              label={item.done ? item.label : item.todo}
              size="sm"
            />
          </li>
        ))}
      </ul>
    </PaperCard>
  );
}

/* -------------------------------------------------------------------------- */
/* Section rail                                                               */
/* -------------------------------------------------------------------------- */

function SectionRail({
  active,
  onSelect,
}: {
  active: SectionId;
  onSelect: (id: SectionId) => void;
}) {
  return (
    <nav
      aria-label="Builder sections"
      className="lg:sticky lg:top-[var(--space-lg)] lg:w-[200px] lg:flex-none"
    >
      <ul className="flex list-none flex-row flex-wrap gap-[var(--space-xs)] overflow-x-auto p-0 lg:flex-col lg:gap-[2px]">
        {SECTIONS.map((s) => {
          const isActive = active === s.id;
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => onSelect(s.id)}
                aria-current={isActive ? "true" : undefined}
                className={[
                  "press-weight w-full whitespace-nowrap rounded-[var(--r-sm)] px-[var(--space-sm)] py-[9px] text-left",
                  "font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)]",
                  "transition-colors duration-[var(--duration-base)] [transition-timing-function:var(--ease-tonearm)]",
                  isActive
                    ? "bg-[color-mix(in_oklch,var(--ink-marigold)_16%,var(--paper))] text-[var(--text-hi)]"
                    : "text-[var(--text-mid)] hover:text-[var(--text-hi)]",
                ].join(" ")}
              >
                {s.label}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/* -------------------------------------------------------------------------- */
/* Overview fact (a label + a Spectral value, never mono)                     */
/* -------------------------------------------------------------------------- */

function OverviewFact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-[1px]">
      <dt className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]">
        {label}
      </dt>
      <dd className="m-0 font-[family-name:var(--font-body)] font-medium text-[var(--text-hi)] [font-variant-numeric:tabular-nums_lining]">
        {value}
      </dd>
    </div>
  );
}

/* ========================================================================== */
/* Metadata & marketplace load-check panel                                    */
/* ========================================================================== */

type MetadataState = "pinned" | "building" | "failed";
type RenderState = "pass" | "fail" | "pending";

interface ChecksState {
  metadata: MetadataState;
  openSea: RenderState;
  magicEden: RenderState;
  /** A check could not run at all (network), distinct from a fail verdict. */
  runError: boolean;
}

function deriveChecks(row: CollectionRow): ChecksState {
  return {
    metadata: row.pressing.metadataPinned ? "pinned" : "building",
    openSea: row.pressing.opensearRenderCheck ?? "pending",
    magicEden: row.pressing.magicEdenRenderCheck ?? "pending",
    runError: false,
  };
}

function MetadataMarketplacePanel({
  row,
  checks,
  onChecksChange,
}: {
  row: CollectionRow;
  checks: ChecksState;
  onChecksChange: React.Dispatch<React.SetStateAction<ChecksState>>;
}) {
  const [running, setRunning] = React.useState(false);
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([]);

  React.useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
    },
    []
  );

  const runCheck = () => {
    if (running) return;
    setRunning(true);
    // Both pills go to checking together (marigold-dim), then settle independently.
    onChecksChange((c) => ({ ...c, openSea: "pending", magicEden: "pending", runError: false }));

    // Resolve to the record's real outcome so the demo stays honest: a pinned
    // edition's marketplaces pass; an unpinned one cannot render yet (fail).
    const willPass = row.pressing.metadataPinned;
    timers.current.push(
      setTimeout(() => {
        onChecksChange((c) => ({ ...c, openSea: willPass ? "pass" : "fail" }));
      }, 900)
    );
    timers.current.push(
      setTimeout(() => {
        onChecksChange((c) => ({ ...c, magicEden: willPass ? "pass" : "fail" }));
        setRunning(false);
      }, 1500)
    );
  };

  const metaPill = (() => {
    switch (checks.metadata) {
      case "pinned":
        return { status: "pinned" as const, label: "Pinned to IPFS" };
      case "failed":
        return { status: "failed" as const, label: "Pinning failed" };
      case "building":
      default:
        return { status: "building" as const, label: "Pinning" };
    }
  })();

  return (
    <PaperCard as="section" aria-labelledby="metadata-heading">
      <header className="flex flex-col gap-[2px]">
        <p className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-mid)]">
          The actual deliverable
        </p>
        <h2
          id="metadata-heading"
          className="font-[family-name:var(--font-body)] text-[length:var(--fs-title)] font-semibold text-[var(--text-hi)]"
        >
          Metadata and marketplace
        </h2>
      </header>

      <div className="mt-[var(--space-md)] grid gap-[var(--space-lg)] lg:grid-cols-[1fr_minmax(220px,280px)]">
        {/* The three checks */}
        <div className="flex flex-col gap-[var(--space-sm)]">
          <CheckLine
            pill={<StatusPill status={metaPill.status} label={metaPill.label} />}
            line={metadataLine(row.pressing)}
            detail={
              row.pressing.metadataUri ? (
                <OnChainFact
                  label="URI"
                  value={row.pressing.metadataUri}
                  kind="uri"
                  href={`https://ipfs.io/ipfs/${row.pressing.metadataUri.replace("ipfs://", "")}`}
                />
              ) : (
                <span className="text-[0.9rem] text-[var(--text-mid)]">
                  Nothing pinned yet. Finish the rarity sheet first.
                </span>
              )
            }
            action={
              checks.metadata === "failed" ? (
                <Button variant="ghost" size="sm" type="button">
                  <RotateCw className="size-4" aria-hidden="true" />
                  Re-pin
                </Button>
              ) : null
            }
          />

          <CheckLine
            pill={
              <StatusPill
                status={renderStatus(checks.openSea)}
                label={`OpenSea ${renderLabel(checks.openSea)}`}
              />
            }
            line={
              checks.openSea === "fail"
                ? "Did not render on OpenSea. The metadata image link is broken. Re-pin and re-run."
                : checks.openSea === "pass"
                  ? "The sample mint renders correctly on OpenSea."
                  : "Checking the sample mint on OpenSea."
            }
            action={
              checks.openSea === "pass" ? (
                <a
                  href={`https://opensea.io/assets/matic/${row.pressing.contractAddress}/${row.pressing.tokenIdRange.start}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline-draw press-weight inline-flex items-center gap-[6px] font-[family-name:var(--font-body)] text-[0.9rem] text-[var(--text-on-paper)]"
                >
                  View the sample on OpenSea
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                </a>
              ) : null
            }
          />

          <CheckLine
            pill={
              <StatusPill
                status={renderStatus(checks.magicEden)}
                label={`Magic Eden ${renderLabel(checks.magicEden)}`}
              />
            }
            line={
              checks.magicEden === "fail"
                ? "Did not render on Magic Eden. The metadata image link is broken. Re-pin and re-run."
                : checks.magicEden === "pass"
                  ? "The sample mint renders correctly on Magic Eden."
                  : "Checking the sample mint on Magic Eden."
            }
            action={
              checks.magicEden === "pass" ? (
                <a
                  href={`https://magiceden.io/item-details/polygon/${row.pressing.contractAddress}/${row.pressing.tokenIdRange.start}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline-draw press-weight inline-flex items-center gap-[6px] font-[family-name:var(--font-body)] text-[0.9rem] text-[var(--text-on-paper)]"
                >
                  View the sample on Magic Eden
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                </a>
              ) : null
            }
          />

          {checks.runError ? (
            <p className="font-[family-name:var(--font-body)] text-[0.9rem] text-[var(--ink-coral)]">
              We could not reach a marketplace to check. Try again.
            </p>
          ) : null}

          <div className="pt-[var(--space-xs)]">
            <Button
              variant="ghost"
              size="sm"
                onClick={runCheck}
              disabled={running}
              aria-disabled={running}
            >
              {running ? (
                <>
                  <RotateCw className="size-4 motion-safe:animate-spin" aria-hidden="true" />
                  Checking OpenSea and Magic Eden
                </>
              ) : (
                <>
                  <RotateCw className="size-4" aria-hidden="true" />
                  Run the marketplace check
                </>
              )}
            </Button>
          </div>
        </div>

        {/* The honest artifact: the sample mint as it appears on the marketplace */}
        <aside
          aria-label="Sample mint preview"
          className="flex flex-col gap-[var(--space-xs)] rounded-[var(--r-md)] border border-[var(--border-hairline)] bg-[color-mix(in_oklch,var(--border-paper)_18%,var(--paper))] p-[var(--space-sm)]"
        >
          <p className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]">
            What a buyer sees
          </p>
          <span className="block aspect-square w-full overflow-hidden rounded-[var(--r-sm)] ring-1 ring-[var(--border-hairline)]">
            <CoverTile
              seed={row.coverSeed}
              size={240}
              theme="paper"
              alt={`Sample mint preview for ${row.title}`}
              idSuffix={`preview-${row.slug}`}
            />
          </span>
          <p className="font-[family-name:var(--font-body)] font-semibold text-[var(--text-hi)]">
            {row.title} #{row.pressing.tokenIdRange.start}
          </p>
          <p className="font-[family-name:var(--font-body)] text-[0.9rem] text-[var(--text-mid)]">
            {row.artist}
          </p>
        </aside>
      </div>
    </PaperCard>
  );
}

function CheckLine({
  pill,
  line,
  detail,
  action,
}: {
  pill: React.ReactNode;
  line: string;
  detail?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-[6px] border-b border-[var(--border-hairline)] pb-[var(--space-sm)] last:border-b-0 last:pb-0">
      <div className="flex flex-wrap items-center justify-between gap-[var(--space-sm)]">
        {pill}
        {action}
      </div>
      <p className="font-[family-name:var(--font-body)] text-[0.95rem] leading-[1.5] text-[var(--text-mid)]">
        {line}
      </p>
      {detail ? <div>{detail}</div> : null}
    </div>
  );
}

function renderStatus(s: RenderState) {
  return s === "pass" ? ("renders" as const) : s === "fail" ? ("failed" as const) : ("checking" as const);
}
function renderLabel(s: RenderState) {
  return s === "pass" ? "renders" : s === "fail" ? "did not render" : "checking";
}

/* ========================================================================== */
/* Mint config panel                                                          */
/* ========================================================================== */

function MintConfigPanel({
  price,
}: {
  price: { matic: string; usd: string };
}) {
  return (
    <PaperCard as="section" aria-labelledby="mint-heading">
      <header className="flex flex-col gap-[2px]">
        <p className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-mid)]">
          What a buyer sees
        </p>
        <h2
          id="mint-heading"
          className="font-[family-name:var(--font-body)] text-[length:var(--fs-title)] font-semibold text-[var(--text-hi)]"
        >
          Mint config
        </h2>
      </header>

      <div className="mt-[var(--space-md)] grid gap-[var(--space-md)] sm:grid-cols-2">
        <MintField label="Price" htmlFor="mint-price">
          <div className="flex items-baseline gap-[var(--space-xs)]">
            <input
              id="mint-price"
              type="text"
              defaultValue={price.matic}
              readOnly
              className="field-focus w-[150px] rounded-[var(--r-sm)] border border-[var(--border-hairline)] bg-[var(--ground)] px-[14px] py-[11px] font-[family-name:var(--font-body)] text-[var(--text-hi)] [font-variant-numeric:tabular-nums_lining]"
            />
            <span className="font-[family-name:var(--font-body)] text-[0.9rem] text-[var(--text-mid)]">
              ({price.usd})
            </span>
          </div>
        </MintField>

        <MintField label="Allowlist window" htmlFor="mint-allowlist">
          <input
            id="mint-allowlist"
            type="text"
            defaultValue="Opens to past buyers June 20, 6:00 PM CT"
            readOnly
            className="field-focus w-full rounded-[var(--r-sm)] border border-[var(--border-hairline)] bg-[var(--ground)] px-[14px] py-[11px] font-[family-name:var(--font-body)] text-[var(--text-hi)]"
          />
          <p className="mt-[6px] font-[family-name:var(--font-body)] text-[0.85rem] text-[var(--text-mid)]">
            Who can mint early lives on the{" "}
            <a
              href="/admin/allowlists"
              className="underline-draw press-weight font-medium text-[var(--text-on-paper)]"
            >
              allowlists surface
            </a>
            .
          </p>
        </MintField>

        <MintField label="Public window" htmlFor="mint-public">
          <input
            id="mint-public"
            type="text"
            defaultValue="Opens to everyone June 24"
            readOnly
            className="field-focus w-full rounded-[var(--r-sm)] border border-[var(--border-hairline)] bg-[var(--ground)] px-[14px] py-[11px] font-[family-name:var(--font-body)] text-[var(--text-hi)]"
          />
        </MintField>

        <div className="flex items-start gap-[var(--space-xs)] rounded-[var(--r-sm)] border border-[var(--border-hairline)] bg-[color-mix(in_oklch,var(--border-paper)_16%,var(--paper))] p-[var(--space-sm)]">
          <Info className="mt-[2px] size-4 flex-none text-[var(--text-low)]" aria-hidden="true" />
          <p className="font-[family-name:var(--font-body)] text-[0.9rem] leading-[1.5] text-[var(--text-mid)]">
            A buyer sees this exact price and these windows on the public drop page, mirrored
            from here.
          </p>
        </div>
      </div>
    </PaperCard>
  );
}

function MintField({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-[6px]">
      <label
        htmlFor={htmlFor}
        className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]"
      >
        {label}
      </label>
      {children}
    </div>
  );
}
