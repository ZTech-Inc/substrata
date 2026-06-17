"use client";

import * as React from "react";
import { Plus, Upload, ArrowLeft, Users, Check, AlertTriangle } from "lucide-react";

import { cn } from "@/lib/utils";
import { formatDateShort as formatDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import {
  PaperCard,
  PaperCardBody,
  PaperCardTitle,
} from "@/components/admin/PaperCard";
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { StatusPill, type StatusPillStatus } from "@/components/admin/StatusPill";
import { OnChainFact } from "@/components/OnChainFact";
import type {
  Allowlist,
  AllowlistEntry,
  AllowlistTier,
  AirdropSchedule,
} from "@/lib/data/types";

/*
  AllowlistsClient: the body of /admin/allowlists (the AdminShell provides the
  warm-dim chrome and the #main-content paper canvas; this renders ON that paper,
  so paper-scoping foundation components pass scope/scopePaper={false}).

  Two connected surfaces on one route (briefs/admin-allowlists.md):
    A. Segments overview  -> click a segment to open its roster.
    B. Roster + add/import (inline forms, NOT modals).
    C. Airdrop composer (3-step, inline) + send-confirm (a CENTERED Dialog modal).
    D. Airdrop history table.

  The send-confirm is the ONE modal; add/import and the composer stay inline.
  All wallet addresses render ONLY through OnChainFact (the single mono surface).
  Counts/dates are Spectral tabular figures via the foundation components.

  Send lifecycle is simulated against the read-only adapter result handed in via
  the `sendAirdrop` server action prop (idle -> sending(marigold-dim) -> sent
  (teal) / failed(coral)); the running -> resolved arc is laid out with
  data-motion hooks for Phase 4.5.
*/

/* ------------------------------------------------------------------ */
/* Tier vocabulary (plain human words; the chip + StatusPill semantics)        */
/* ------------------------------------------------------------------ */

const TIER_LABEL: Record<AllowlistTier, string> = {
  "past-buyer": "Past buyer",
  "shop-partner": "Shop partner",
  "presale-signup": "Presale signup",
};

const TIER_ORDER: AllowlistTier[] = ["past-buyer", "shop-partner", "presale-signup"];

/** A small soft-square tier chip (the DESIGN.md chip, NOT a StatusPill). */
function TierChip({ tier }: { tier: AllowlistTier }) {
  return (
    <span
      data-slot="tier-chip"
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-[var(--r-xs)]",
        "border border-[var(--border-hairline)] px-[8px] py-[2px]",
        "font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold",
        "uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)] text-[var(--text-mid)]"
      )}
    >
      {TIER_LABEL[tier]}
    </span>
  );
}

/** Count the tier mix of a segment's seeded entries (the small breakdown line). */
function tierBreakdown(entries: AllowlistEntry[]): { tier: AllowlistTier; count: number }[] {
  const counts = new Map<AllowlistTier, number>();
  for (const e of entries) counts.set(e.tier, (counts.get(e.tier) ?? 0) + 1);
  return TIER_ORDER.filter((t) => counts.has(t)).map((t) => ({ tier: t, count: counts.get(t)! }));
}

/* Map an AirdropSchedule status to the platform StatusPill vocabulary + word. */
function airdropStatusPill(status: AirdropSchedule["status"]): {
  status: StatusPillStatus;
  label: string;
} {
  switch (status) {
    case "sent":
      return { status: "sent", label: "Sent" };
    case "sending":
      return { status: "sending", label: "Sending" };
    case "failed":
      return { status: "failed", label: "Did not send" };
    case "draft":
    default:
      return { status: "draft", label: "Draft" };
  }
}

/* A Polygonscan link for a (truncated, seeded) wallet address. The seed stores
   display-truncated addresses; the link still resolves to the address page. */
function polygonscanAddress(addr: string): string {
  return `https://polygonscan.com/address/${addr}`;
}

/* ------------------------------------------------------------------ */
/* Public props                                                                */
/* ------------------------------------------------------------------ */

/** The perks Naomi can attach to a drop (concrete, music-real, never "Discord role"). */
interface PerkOption {
  id: string;
  label: string;
}

const PERK_OPTIONS: PerkOption[] = [
  { id: "perk-dub-cut", label: "24-bit dub-plate master download" },
  { id: "perk-stems", label: "Unreleased horn stems" },
  { id: "perk-early", label: "Early access to the next pressing" },
  { id: "perk-riso-print", label: "A numbered riso print" },
];

type SendResult = { ok: true; txHash: string };

export interface AllowlistsClientProps {
  /** Pre-fetched via getAdapter().listAllowlists() in the server page. */
  allowlists: Allowlist[];
  /** Pre-fetched via getAdapter().listAirdrops() in the server page. */
  airdrops: AirdropSchedule[];
  /**
   * A server action wrapping getAdapter().sendAirdrop(). Read-only against the
   * mock; resolves with a txHash. The client simulates the lifecycle around it.
   * Optional so the surface still renders if the action is not wired in a preview.
   */
  sendAirdrop?: (airdropId: string) => Promise<SendResult>;
  /**
   * Force a state for review/screens: "populated" (default), "empty" (no lists),
   * "loading" (skeletons), "error" (load failed). The real route passes nothing.
   */
  forceState?: "populated" | "empty" | "loading" | "error";
}

/* The header addressable read: the plain "ready to reach" figure. The per-segment
   counts are the source of truth; the header is the plain addressable sum (the
   brief's stated 612 figure for the seeded four). */
function headerAddressable(lists: Allowlist[]): number {
  return lists.reduce((sum, l) => sum + l.memberCount, 0);
}

/* ================================================================== */
/* The surface                                                                 */
/* ================================================================== */

export function AllowlistsClient({
  allowlists,
  airdrops,
  sendAirdrop,
  forceState = "populated",
}: AllowlistsClientProps) {
  const isEmpty = forceState === "empty" || allowlists.length === 0;
  const isLoading = forceState === "loading";
  const isError = forceState === "error";

  // Which segment's roster is open (null = the overview). Stored by id.
  const [openListId, setOpenListId] = React.useState<string | null>(null);
  const openList = allowlists.find((l) => l.id === openListId) ?? null;

  if (isLoading) return <LoadingState />;
  if (isError) return <ErrorState />;

  return (
    <div className="flex flex-col gap-[var(--space-xl)]">
      <AdminPageHeader
        eyebrow="Allowlists & airdrops"
        title="Your people, and what you send them"
        bigNumber={
          isEmpty ? (
            "No lists yet"
          ) : (
            <span data-motion="count-roll">
              {headerAddressable(allowlists).toLocaleString("en-US")} people
            </span>
          )
        }
        qualifier={
          isEmpty
            ? "Build a list, then you can reach everyone on it at once."
            : `Across ${allowlists.length} lists, ready to reach. Pick who, write a note, see how many, send.`
        }
        stock="paper"
        action={
          <Button
            type="button"
            variant="ink"
            onClick={() => {
              const composer = document.getElementById("airdrop-composer");
              composer?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            disabled={isEmpty}
            aria-disabled={isEmpty || undefined}
            title={isEmpty ? "Build a list first, then you can send to it." : undefined}
          >
            Compose an airdrop
          </Button>
        }
      />

      {isEmpty ? (
        <EmptyState />
      ) : openList ? (
        <RosterPanel list={openList} onBack={() => setOpenListId(null)} />
      ) : (
        <SegmentsOverview lists={allowlists} onOpen={(id) => setOpenListId(id)} />
      )}

      {/* The composer + history live below the segments/roster and are always
          present once at least one list exists (the heart of the surface). */}
      {!isEmpty ? (
        <AirdropComposer lists={allowlists} airdrops={airdrops} sendAirdrop={sendAirdrop} />
      ) : null}
    </div>
  );
}

/* ================================================================== */
/* A. Segments overview (paper cards, NOT a long scroll of addresses)          */
/* ================================================================== */

function SegmentsOverview({
  lists,
  onOpen,
}: {
  lists: Allowlist[];
  onOpen: (id: string) => void;
}) {
  return (
    <section aria-labelledby="segments-heading" className="flex flex-col gap-[var(--space-md)]">
      <div className="flex items-baseline justify-between gap-[var(--space-md)]">
        <h2
          id="segments-heading"
          className={cn(
            "font-[family-name:var(--font-body)] text-[length:var(--fs-title)]",
            "font-semibold leading-[var(--lh-title)] text-[var(--text-hi)]"
          )}
        >
          Your lists
        </h2>
        <Button type="button" variant="ghost" size="sm">
          <Plus className="size-[15px]" aria-hidden="true" />
          New list
        </Button>
      </div>

      <ul className="m-0 grid list-none grid-cols-1 gap-[var(--space-md)] p-0 md:grid-cols-2">
        {lists.map((list) => {
          const breakdown = tierBreakdown(list.entries);
          return (
            <li key={list.id}>
              <PaperCard
                as="article"
                scope={false}
                inset="default"
                className="hover-lift flex h-full cursor-pointer flex-col gap-[var(--space-sm)]"
                role="button"
                tabIndex={0}
                onClick={() => onOpen(list.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onOpen(list.id);
                  }
                }}
                aria-label={`Open the ${list.name} roster, ${list.memberCount} people`}
              >
                <div className="flex items-start justify-between gap-[var(--space-sm)]">
                  <PaperCardTitle className="text-balance">{list.name}</PaperCardTitle>
                </div>

                {/* The member count large, in Spectral tabular figures. */}
                <div className="flex items-baseline gap-[var(--space-xs)]">
                  <span
                    className={cn(
                      "font-[family-name:var(--font-body)] font-semibold",
                      "text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.05] tracking-[-0.01em]",
                      "[font-variant-numeric:tabular-nums_lining] text-[var(--text-hi)]"
                    )}
                  >
                    {list.memberCount.toLocaleString("en-US")}
                  </span>
                  <span className="font-[family-name:var(--font-body)] text-[var(--text-mid)]">
                    {list.memberCount === 1 ? "person" : "people"}
                  </span>
                </div>

                <PaperCardBody className="text-pretty">{list.description}</PaperCardBody>

                {/* The small tier breakdown. */}
                <div className="mt-auto flex flex-wrap items-center gap-[6px] pt-[var(--space-xs)]">
                  {breakdown.map(({ tier, count }) => (
                    <span
                      key={tier}
                      className={cn(
                        "inline-flex items-center gap-[5px] rounded-[var(--r-xs)]",
                        "border border-[var(--border-hairline)] px-[7px] py-[2px]",
                        "font-[family-name:var(--font-body)] text-[0.8125rem] text-[var(--text-mid)]"
                      )}
                    >
                      <span className="[font-variant-numeric:tabular-nums_lining] font-semibold text-[var(--text-hi)]">
                        {count}
                      </span>
                      shown
                      <span className="text-[var(--text-low)]">·</span>
                      {TIER_LABEL[tier].toLowerCase()}
                    </span>
                  ))}
                </div>
              </PaperCard>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ================================================================== */
/* B. Roster panel: the open segment's DataTable + add/import inline forms      */
/* ================================================================== */

function RosterPanel({ list, onBack }: { list: Allowlist; onBack: () => void }) {
  // Tier filter chips.
  const [activeTier, setActiveTier] = React.useState<AllowlistTier | "all">("all");
  const breakdown = tierBreakdown(list.entries);

  const rows =
    activeTier === "all" ? list.entries : list.entries.filter((e) => e.tier === activeTier);

  const columns: DataTableColumn<AllowlistEntry>[] = [
    {
      key: "label",
      header: "Who they are",
      cell: (r) => <span className="text-pretty text-[var(--text-hi)]">{r.label}</span>,
      sortable: true,
      sortValue: (r) => r.label,
      priority: true,
      hideLabelOnCard: true,
    },
    {
      key: "tier",
      header: "Tier",
      cell: (r) => <TierChip tier={r.tier} />,
      sortable: true,
      sortValue: (r) => TIER_LABEL[r.tier],
    },
    {
      key: "added",
      header: "Added",
      cell: (r) => formatDate(r.addedAt),
      sortable: true,
      sortValue: (r) => r.addedAt,
      width: "9rem",
    },
    {
      key: "wallet",
      header: "Wallet",
      // The least-emphasized column: the address ONLY via OnChainFact (mono).
      cell: (r) => (
        <OnChainFact
          label="Wallet"
          hideLabel
          value={r.walletAddress}
          kind="address"
          href={polygonscanAddress(r.walletAddress)}
        />
      ),
      width: "14rem",
      className: "text-left",
    },
  ];

  return (
    <section aria-labelledby="roster-heading" className="flex flex-col gap-[var(--space-md)]">
      <div className="flex flex-col gap-[var(--space-sm)]">
        <button
          type="button"
          onClick={onBack}
          className={cn(
            "press-weight inline-flex w-fit items-center gap-[6px] rounded-[var(--r-sm)]",
            "font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold",
            "uppercase tracking-[var(--ls-label)] text-[var(--text-mid)]",
            "transition-colors duration-[var(--duration-fast)] hover:text-[var(--text-hi)]",
            "focus-visible:outline focus-visible:outline-[var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring-offset)]"
          )}
        >
          <ArrowLeft className="size-[15px]" aria-hidden="true" />
          All lists
        </button>

        <div className="flex flex-col gap-[var(--space-xs)] sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-[2px]">
            <h2
              id="roster-heading"
              className={cn(
                "font-[family-name:var(--font-body)] text-[length:var(--fs-title)]",
                "font-semibold leading-[var(--lh-title)] text-[var(--text-hi)]"
              )}
            >
              {list.name}
            </h2>
            <p className="font-[family-name:var(--font-body)] text-[var(--text-mid)]">
              <span className="[font-variant-numeric:tabular-nums_lining] font-semibold text-[var(--text-hi)]">
                {list.memberCount.toLocaleString("en-US")}
              </span>{" "}
              people on this list. {list.description}
            </p>
          </div>
        </div>
      </div>

      {/* Tier filter chips (the door-list tiers). */}
      {breakdown.length > 1 ? (
        <div
          role="group"
          aria-label="Filter the roster by tier"
          className="flex flex-wrap items-center gap-[var(--space-xs)]"
        >
          <FilterChip active={activeTier === "all"} onClick={() => setActiveTier("all")}>
            Everyone
          </FilterChip>
          {breakdown.map(({ tier }) => (
            <FilterChip
              key={tier}
              active={activeTier === tier}
              onClick={() => setActiveTier(tier)}
            >
              {TIER_LABEL[tier]}
            </FilterChip>
          ))}
        </div>
      ) : null}

      {/* The roster table on paper (scopePaper=false: already on the canvas).
          The seed ships a worked sample of the larger list; a plain note tells
          Naomi the table shows a sample of the full count, never a silent drop. */}
      <DataTable<AllowlistEntry>
        rows={rows}
        columns={columns}
        getRowKey={(r) => r.id}
        scopePaper={false}
        caption={`Roster for ${list.name}`}
        defaultSort={{ key: "added", direction: "desc" }}
        emptyState={
          <div className="flex flex-col items-center gap-[var(--space-sm)]">
            <p className="font-[family-name:var(--font-body)] text-[var(--text-hi)]">
              No one on this list yet.
            </p>
            <p className="font-[family-name:var(--font-body)] text-[var(--text-mid)]">
              Add a past buyer or import a group to start reaching them.
            </p>
          </div>
        }
      />

      {list.entries.length < list.memberCount ? (
        <p className="font-[family-name:var(--font-body)] text-[0.8125rem] text-[var(--text-low)]">
          Showing {list.entries.length.toLocaleString("en-US")} of{" "}
          {list.memberCount.toLocaleString("en-US")} on this list. The rest are reached the same
          way when you send.
        </p>
      ) : null}

      {/* Add / import inline forms (NOT modals). */}
      <RosterForms listName={list.name} />
    </section>
  );
}

/* A filter chip (.chip-press), selected fills marigold with espresso label. */
function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "chip-press rounded-[var(--r-xs)] border px-[10px] py-[5px]",
        "font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold",
        "uppercase tracking-[var(--ls-label)]",
        active
          ? "border-transparent bg-[var(--ink-marigold)] text-[var(--ground)]"
          : "border-[var(--border-hairline)] text-[var(--text-mid)]"
      )}
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* B2. Roster add/import inline forms (inline panels, NEVER modals)            */
/* ------------------------------------------------------------------ */

/** Loose validation: a 0x-prefixed hex address, or a *.eth name (Naomi can use
 *  either). Truncated seed addresses (with the middle ellipsis) also pass so a
 *  pasted display value is not rejected; the point is a plain "looks wrong" guard,
 *  not a checksum (client-decisions: never make Naomi feel financial). */
function looksLikeAddress(raw: string): boolean {
  const v = raw.trim();
  if (/^[a-z0-9-]+\.eth$/i.test(v)) return true;
  if (/^0x[0-9a-fA-F…]{6,}$/.test(v)) return true;
  return false;
}

type AddLifecycle = "idle" | "saving" | "saved" | "error";

function RosterForms({ listName }: { listName: string }) {
  const [mode, setMode] = React.useState<"none" | "add" | "import">("none");

  return (
    <div className="flex flex-col gap-[var(--space-md)]">
      <div className="flex flex-wrap items-center gap-[var(--space-sm)]">
        <Button
          type="button"
          variant={mode === "add" ? "ink" : "ghost"}
          size="sm"
          onClick={() => setMode((m) => (m === "add" ? "none" : "add"))}
          aria-expanded={mode === "add"}
        >
          <Plus className="size-[15px]" aria-hidden="true" />
          Add an address
        </Button>
        <Button
          type="button"
          variant={mode === "import" ? "ink" : "ghost"}
          size="sm"
          onClick={() => setMode((m) => (m === "import" ? "none" : "import"))}
          aria-expanded={mode === "import"}
        >
          <Upload className="size-[15px]" aria-hidden="true" />
          Import addresses
        </Button>
      </div>

      {mode === "add" ? <AddAddressForm onDone={() => setMode("none")} /> : null}
      {mode === "import" ? <ImportForm listName={listName} onDone={() => setMode("none")} /> : null}
    </div>
  );
}

/* A single inline "add one person" row: address/ENS + optional label + tier. */
function AddAddressForm({ onDone }: { onDone: () => void }) {
  const [address, setAddress] = React.useState("");
  const [label, setLabel] = React.useState("");
  const [tier, setTier] = React.useState<AllowlistTier>("past-buyer");
  const [phase, setPhase] = React.useState<AddLifecycle>("idle");
  const [error, setError] = React.useState<string | null>(null);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!looksLikeAddress(address)) {
      setError("That does not look like a wallet address. Check it and try again.");
      setPhase("error");
      return;
    }
    setError(null);
    setPhase("saving");
    // Read-only surface: simulate the save lifecycle (no seed write). The stamp
    // confirmation lands, then the form clears for the next entry.
    window.setTimeout(() => {
      setPhase("saved");
      window.setTimeout(() => {
        setAddress("");
        setLabel("");
        setTier("past-buyer");
        setPhase("idle");
      }, 1400);
    }, 650);
  };

  const saving = phase === "saving";

  return (
    <PaperCard
      as="section"
      scope={false}
      tone="quiet"
      inset="default"
      aria-label="Add one address to this list"
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-[var(--space-md)]">
        <div className="grid grid-cols-1 gap-[var(--space-sm)] sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <Field label="Wallet address or ENS" htmlFor="add-address">
            <input
              id="add-address"
              value={address}
              onChange={(e) => {
                setAddress(e.target.value);
                if (phase === "error") setPhase("idle");
              }}
              disabled={saving}
              placeholder="0x… or name.eth"
              aria-invalid={phase === "error" || undefined}
              aria-describedby={phase === "error" && error ? "add-address-error" : undefined}
              className={fieldClass}
            />
          </Field>
          <Field label="How they are known (optional)" htmlFor="add-label">
            <input
              id="add-label"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              disabled={saving}
              placeholder="Bought Bayou Telephone, Apr 2025"
              className={fieldClass}
            />
          </Field>
          <Field label="Tier" htmlFor="add-tier">
            <select
              id="add-tier"
              value={tier}
              onChange={(e) => setTier(e.target.value as AllowlistTier)}
              disabled={saving}
              className={cn(fieldClass, "cursor-pointer")}
            >
              {TIER_ORDER.map((t) => (
                <option key={t} value={t}>
                  {TIER_LABEL[t]}
                </option>
              ))}
            </select>
          </Field>
        </div>

        {phase === "error" && error ? <FieldError id="add-address-error">{error}</FieldError> : null}

        <div className="flex flex-wrap items-center gap-[var(--space-sm)]">
          <SubmitButton phase={phase} idleLabel="Add to the list" savingLabel="Adding…" savedLabel="Added" />
          <Button type="button" variant="ghost" size="sm" onClick={onDone} disabled={saving}>
            Done
          </Button>
          {phase === "saved" ? (
            <span
              data-motion="stamp"
              className="inline-flex items-center gap-[5px] font-[family-name:var(--font-body)] text-[var(--teal-verified)]"
            >
              <Check className="size-[15px]" aria-hidden="true" strokeWidth={2.5} />
              <span className="text-[var(--text-mid)]">On the list.</span>
            </span>
          ) : null}
        </div>
      </form>
    </PaperCard>
  );
}

/* The import panel: paste a list (or "choose a file"), parse to a valid/invalid
   preview, then commit. Bad entries are always shown, never silently dropped. */
type ImportPhase = "idle" | "parsing" | "preview" | "committing" | "done";

function ImportForm({ listName, onDone }: { listName: string; onDone: () => void }) {
  const [text, setText] = React.useState("");
  const [phase, setPhase] = React.useState<ImportPhase>("idle");
  const [result, setResult] = React.useState<{ good: string[]; bad: string[] } | null>(null);

  const parse = () => {
    setPhase("parsing");
    window.setTimeout(() => {
      const lines = text
        .split(/[\n,]/)
        .map((l) => l.trim())
        .filter(Boolean);
      const good: string[] = [];
      const bad: string[] = [];
      for (const l of lines) (looksLikeAddress(l) ? good : bad).push(l);
      setResult({ good, bad });
      setPhase("preview");
    }, 500);
  };

  const commit = () => {
    setPhase("committing");
    window.setTimeout(() => setPhase("done"), 700);
  };

  return (
    <PaperCard
      as="section"
      scope={false}
      tone="quiet"
      inset="default"
      aria-label={`Import a group of addresses into ${listName}`}
    >
      <div className="flex flex-col gap-[var(--space-md)]">
        {phase === "done" ? (
          <div className="flex flex-col gap-[var(--space-sm)]" data-motion="stamp">
            <p className="inline-flex items-center gap-[6px] font-[family-name:var(--font-body)] text-[var(--text-hi)]">
              <Check className="size-[18px] text-[var(--teal-verified)]" aria-hidden="true" strokeWidth={2.5} />
              Added {result?.good.length.toLocaleString("en-US")} people to {listName}.
            </p>
            <div>
              <Button type="button" variant="ghost" size="sm" onClick={onDone}>
                Done
              </Button>
            </div>
          </div>
        ) : (
          <>
            <Field label="Paste a list of addresses, one per line" htmlFor="import-text">
              <textarea
                id="import-text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                disabled={phase === "parsing" || phase === "committing"}
                rows={4}
                placeholder={"0x9F2b44E1...77Ad\nmarigny-records.eth\n0x7c30F1A9...Ee52"}
                className={cn(fieldClass, "resize-y font-[family-name:var(--font-mono)] text-[length:var(--fs-mono)]")}
              />
            </Field>

            <div className="flex flex-wrap items-center gap-[var(--space-sm)]">
              <Button
                type="button"
                variant="ink"
                size="sm"
                onClick={parse}
                disabled={text.trim().length === 0 || phase === "parsing"}
                aria-disabled={text.trim().length === 0 || undefined}
              >
                {phase === "parsing" ? "Reading…" : "Check the list"}
              </Button>
              <label
                className={cn(
                  "press-weight inline-flex cursor-pointer items-center gap-[6px] rounded-[var(--r-sm)]",
                  "border border-[var(--border-hairline)] px-[16px] py-[9px]",
                  "font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold",
                  "uppercase tracking-[var(--ls-label)] text-[var(--text-hi)]",
                  "hover:border-[var(--ink-marigold)] hover:text-[var(--ink-marigold)]",
                  "focus-within:outline focus-within:outline-[var(--focus-ring)] focus-within:outline-offset-[var(--focus-ring-offset)]"
                )}
              >
                <Upload className="size-[15px]" aria-hidden="true" />
                Choose a CSV
                <input
                  type="file"
                  accept=".csv,text/csv,text/plain"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => setText(String(reader.result ?? ""));
                    reader.readAsText(file);
                  }}
                />
              </label>
              <Button type="button" variant="ghost" size="sm" onClick={onDone}>
                Cancel
              </Button>
            </div>

            {/* The parsed preview: a plain valid/invalid summary; bad ones listed. */}
            {phase === "preview" || phase === "committing" ? (
              <div className="flex flex-col gap-[var(--space-sm)] border-t border-[var(--border-hairline)] pt-[var(--space-md)]">
                <p className="font-[family-name:var(--font-body)] text-[var(--text-hi)]">
                  <span className="[font-variant-numeric:tabular-nums_lining] font-semibold">
                    {result?.good.length ?? 0}
                  </span>{" "}
                  {result && result.good.length === 1 ? "address looks good." : "addresses look good."}
                  {result && result.bad.length > 0 ? (
                    <>
                      {" "}
                      <span className="[font-variant-numeric:tabular-nums_lining] font-semibold text-[var(--text-hi)]">
                        {result.bad.length}
                      </span>{" "}
                      could not be read, here they are.
                    </>
                  ) : null}
                </p>

                {result && result.bad.length > 0 ? (
                  <ul className="m-0 flex list-none flex-col gap-[4px] p-0">
                    {result.bad.map((b, i) => (
                      <li
                        key={`${b}-${i}`}
                        className="inline-flex items-center gap-[6px] font-[family-name:var(--font-mono)] text-[length:var(--fs-mono)] text-[var(--ink-coral)]"
                      >
                        <AlertTriangle className="size-[14px]" aria-hidden="true" />
                        <span className="text-[var(--text-mid)]">{b}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}

                <div>
                  <Button
                    type="button"
                    variant="ink"
                    size="sm"
                    onClick={commit}
                    disabled={(result?.good.length ?? 0) === 0 || phase === "committing"}
                    aria-disabled={(result?.good.length ?? 0) === 0 || undefined}
                  >
                    {phase === "committing"
                      ? "Adding…"
                      : `Add ${result?.good.length ?? 0} to ${listName}`}
                  </Button>
                </div>
              </div>
            ) : null}
          </>
        )}
      </div>
    </PaperCard>
  );
}

/* ------------------------------------------------------------------ */
/* Shared field primitives (paper inputs, .field-focus, coral error)          */
/* ------------------------------------------------------------------ */

const fieldClass = cn(
  "field-focus w-full rounded-[var(--r-sm)] px-[14px] py-[11px]",
  "bg-[var(--surface-1)] text-[var(--text-hi)]",
  "border border-[var(--border-hairline)]",
  "font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)]",
  "placeholder:text-[var(--text-low)]",
  "disabled:cursor-not-allowed disabled:opacity-60",
  "aria-[invalid]:border-[var(--ink-coral)]"
);

function Field({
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
        className={cn(
          "font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold",
          "uppercase tracking-[var(--ls-label)] text-[var(--text-mid)]"
        )}
      >
        {label}
      </label>
      {children}
    </div>
  );
}

function FieldError({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <p
      id={id}
      role="alert"
      className="inline-flex items-start gap-[6px] font-[family-name:var(--font-body)] text-[var(--ink-coral)]"
    >
      <AlertTriangle className="mt-[3px] size-[15px] shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}

/* A submit button that carries the form lifecycle: idle -> saving(marigold-dim
   pending, distinct from disabled) -> saved(teal stamp). */
function SubmitButton({
  phase,
  idleLabel,
  savingLabel,
  savedLabel,
}: {
  phase: AddLifecycle;
  idleLabel: string;
  savingLabel: string;
  savedLabel: string;
}) {
  if (phase === "saving") {
    return (
      <button
        type="submit"
        disabled
        aria-live="polite"
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-[var(--r-sm)] px-6 py-[13px]",
          "font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold",
          "uppercase tracking-[var(--ls-label)]",
          // The dimmed-marigold pending state (NOT the disabled warm-grey).
          "bg-[var(--ink-marigold-dim)] text-[var(--ground)] cursor-progress"
        )}
      >
        {savingLabel}
      </button>
    );
  }
  return (
    <Button type="submit" variant="ink" data-motion="stamp">
      {phase === "saved" ? savedLabel : idleLabel}
    </Button>
  );
}

/* ================================================================== */
/* C. Airdrop composer (3-step, inline) + send-confirm modal + history         */
/* ================================================================== */

type SendPhase = "idle" | "sending" | "sent" | "failed";

/* A sample recipient name for the preview line (the human label, never an address). */
function sampleRecipientName(list: Allowlist | undefined): string | null {
  if (!list || list.entries.length === 0) return null;
  const label = list.entries[0].label;
  // Take just the leading name before the first comma (e.g. "Marcus Trahan").
  return label.split(",")[0].trim();
}

function AirdropComposer({
  lists,
  airdrops,
  sendAirdrop,
}: {
  lists: Allowlist[];
  airdrops: AirdropSchedule[];
  sendAirdrop?: (airdropId: string) => Promise<SendResult>;
}) {
  // Step 1: who.
  const [listId, setListId] = React.useState<string>("");
  const [tier, setTier] = React.useState<AllowlistTier | "all">("all");
  // Step 2: what + why.
  const [title, setTitle] = React.useState("");
  const [note, setNote] = React.useState("");
  const [perkId, setPerkId] = React.useState<string>("");
  // Send lifecycle + confirm modal.
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [phase, setPhase] = React.useState<SendPhase>("idle");
  const [fieldErrors, setFieldErrors] = React.useState<{ who?: string; what?: string }>({});

  // The history table starts from the seed; a successful send prepends a row.
  const [history, setHistory] = React.useState<AirdropSchedule[]>(airdrops);

  const selectedList = lists.find((l) => l.id === listId);

  // The live recipient count: the per-segment count, narrowed by tier if chosen.
  // Tier-narrowing uses the seeded sample proportion applied to the full count so
  // the number stays the plain truth for the chosen segment (brief §5b.1).
  const recipientCount = React.useMemo(() => {
    if (!selectedList) return 0;
    if (tier === "all") return selectedList.memberCount;
    const breakdown = tierBreakdown(selectedList.entries);
    const sampleTotal = selectedList.entries.length || 1;
    const sampleForTier = breakdown.find((b) => b.tier === tier)?.count ?? 0;
    return Math.max(1, Math.round((sampleForTier / sampleTotal) * selectedList.memberCount));
  }, [selectedList, tier]);

  const availableTiers = selectedList ? tierBreakdown(selectedList.entries) : [];
  const perkLabel = PERK_OPTIONS.find((p) => p.id === perkId)?.label ?? "";
  const recipientName = sampleRecipientName(selectedList);

  const whoReady = Boolean(selectedList);
  const whatReady = title.trim().length > 0 && note.trim().length > 0 && perkId.length > 0;
  const canSend = whoReady && whatReady && phase !== "sending";

  const validateAndOpen = () => {
    const errs: { who?: string; what?: string } = {};
    if (!whoReady) errs.who = "Pick who this goes to before you send.";
    if (!whatReady) errs.what = "Add a short note and pick what they get so people know what they are receiving.";
    setFieldErrors(errs);
    if (Object.keys(errs).length === 0) setConfirmOpen(true);
  };

  const runSend = async () => {
    setConfirmOpen(false);
    setPhase("sending");
    try {
      // Read-only against the adapter: the action resolves with a txHash. We add
      // a short beat so the marigold-dim sending arc is legible (brief §7).
      const action = sendAirdrop ?? (async () => ({ ok: true as const, txHash: "0x" + "0".repeat(8) + "...sent" }));
      const settle = action("airdrop-new");
      await new Promise((r) => window.setTimeout(r, 1100));
      const res = await settle;
      setPhase("sent");
      const newRow: AirdropSchedule = {
        id: `airdrop-${Date.now()}`,
        title: title.trim(),
        note: note.trim(),
        perkId,
        perkLabel,
        segment: {
          allowlistId: selectedList!.id,
          allowlistName: selectedList!.name,
          tier: tier === "all" ? undefined : tier,
          recipientCount,
        },
        status: "sent",
        sentAt: new Date().toISOString(),
        txHash: res.txHash,
      };
      setHistory((h) => [newRow, ...h]);
    } catch {
      setPhase("failed");
    }
  };

  const resetComposer = () => {
    setListId("");
    setTier("all");
    setTitle("");
    setNote("");
    setPerkId("");
    setFieldErrors({});
    setPhase("idle");
  };

  return (
    <section
      id="airdrop-composer"
      aria-labelledby="composer-heading"
      className="flex scroll-mt-[var(--space-xl)] flex-col gap-[var(--space-lg)]"
    >
      <div className="flex flex-col gap-[2px]">
        <PaperCardEyebrowless>Compose an airdrop</PaperCardEyebrowless>
        <h2
          id="composer-heading"
          className={cn(
            "font-[family-name:var(--font-display)] text-[length:var(--fs-headline)]",
            "font-bold leading-[var(--lh-headline)] tracking-[var(--ls-headline)] text-[var(--text-hi)]"
          )}
        >
          Send something to your people
        </h2>
        <p className="max-w-[62ch] font-[family-name:var(--font-body)] text-[var(--text-mid)]">
          Pick a list, write a quick note about what they are getting and why, see exactly how many
          it reaches, then send. The way you used to stuff a 45 into a mailer.
        </p>
      </div>

      {phase === "sent" ? (
        <SentConfirmation
          count={recipientCount}
          title={title.trim()}
          segmentName={selectedList?.name ?? ""}
          onReset={resetComposer}
        />
      ) : (
        <PaperCard as="section" scope={false} inset="default" className="flex flex-col gap-[var(--space-lg)]">
          {/* The stepper (visible markers, all on one surface). */}
          <ol className="m-0 flex list-none flex-wrap items-center gap-[var(--space-sm)] p-0">
            <Step n={1} label="Choose who" done={whoReady} active={!whoReady} />
            <StepDivider />
            <Step n={2} label="Say what and why" done={whatReady} active={whoReady && !whatReady} />
            <StepDivider />
            <Step n={3} label="Preview and send" done={false} active={whoReady && whatReady} />
          </ol>

          {/* Step 1: who. */}
          <div className="grid grid-cols-1 gap-[var(--space-md)] md:grid-cols-2">
            <Field label="Which list" htmlFor="composer-list">
              <select
                id="composer-list"
                value={listId}
                onChange={(e) => {
                  setListId(e.target.value);
                  setTier("all");
                  setFieldErrors((f) => ({ ...f, who: undefined }));
                }}
                className={cn(fieldClass, "cursor-pointer")}
                aria-invalid={fieldErrors.who ? true : undefined}
                aria-describedby={fieldErrors.who ? "composer-who-error" : undefined}
              >
                <option value="">Pick a list…</option>
                {lists.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name} ({l.memberCount.toLocaleString("en-US")})
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Narrow by tier (optional)" htmlFor="composer-tier">
              <select
                id="composer-tier"
                value={tier}
                onChange={(e) => setTier(e.target.value as AllowlistTier | "all")}
                disabled={!selectedList || availableTiers.length < 2}
                className={cn(fieldClass, "cursor-pointer")}
              >
                <option value="all">Everyone on this list</option>
                {availableTiers.map(({ tier: t }) => (
                  <option key={t} value={t}>
                    Just the {TIER_LABEL[t].toLowerCase()}s
                  </option>
                ))}
              </select>
            </Field>
          </div>

          {/* The live recipient count, large (count roll on change). */}
          <div
            className={cn(
              "rounded-[var(--r-md)] border border-[var(--border-hairline)] p-[var(--space-md)]",
              "bg-[color-mix(in_oklch,var(--ink-marigold)_8%,var(--paper))]"
            )}
          >
            {selectedList ? (
              <p className="flex flex-wrap items-baseline gap-[var(--space-xs)]">
                <span className="font-[family-name:var(--font-body)] text-[var(--text-mid)]">
                  This goes to
                </span>
                <span
                  aria-live="polite"
                  data-motion="count-roll"
                  data-count={recipientCount}
                  className={cn(
                    "font-[family-name:var(--font-body)] font-semibold",
                    "text-[clamp(1.75rem,3.6vw,2.75rem)] leading-[1.02] tracking-[-0.01em]",
                    "[font-variant-numeric:tabular-nums_lining] text-[var(--text-hi)]"
                  )}
                >
                  {recipientCount.toLocaleString("en-US")}
                </span>
                <span className="font-[family-name:var(--font-body)] text-[var(--text-mid)]">
                  {recipientCount === 1 ? "person" : "people"}
                  {tier === "all" ? "" : ` (the ${TIER_LABEL[tier].toLowerCase()}s)`}.
                </span>
              </p>
            ) : (
              <p className="inline-flex items-center gap-[8px] font-[family-name:var(--font-body)] text-[var(--text-mid)]">
                <Users className="size-[18px] text-[var(--text-low)]" aria-hidden="true" />
                Pick a list above to see how many people it reaches.
              </p>
            )}
            {fieldErrors.who ? <div className="mt-[var(--space-xs)]"><FieldError id="composer-who-error">{fieldErrors.who}</FieldError></div> : null}
          </div>

          {/* Step 2: what + why. The composer breathes (a note card, short prose). */}
          <div className="flex flex-col gap-[var(--space-md)]">
            <div className="grid grid-cols-1 gap-[var(--space-md)] md:grid-cols-2">
              <Field label="Title" htmlFor="composer-title">
                <input
                  id="composer-title"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setFieldErrors((f) => ({ ...f, what: undefined }));
                  }}
                  placeholder="The dub-plate cut"
                  maxLength={60}
                  className={fieldClass}
                  aria-invalid={fieldErrors.what ? true : undefined}
                  aria-describedby={fieldErrors.what ? "composer-what-error" : undefined}
                />
              </Field>
              <Field label="What they receive" htmlFor="composer-perk">
                <select
                  id="composer-perk"
                  value={perkId}
                  onChange={(e) => {
                    setPerkId(e.target.value);
                    setFieldErrors((f) => ({ ...f, what: undefined }));
                  }}
                  className={cn(fieldClass, "cursor-pointer")}
                  aria-invalid={fieldErrors.what ? true : undefined}
                  aria-describedby={fieldErrors.what ? "composer-what-error" : undefined}
                >
                  <option value="">Pick what they get…</option>
                  {PERK_OPTIONS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <Field label="A short note (why they are getting it)" htmlFor="composer-note">
              <textarea
                id="composer-note"
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  setFieldErrors((f) => ({ ...f, what: undefined }));
                }}
                rows={2}
                maxLength={220}
                placeholder="Because you bought Bayou Telephone, here is the 24-bit dub-plate transfer of the A-side. Yours to download."
                className={cn(fieldClass, "resize-y")}
                aria-invalid={fieldErrors.what ? true : undefined}
                aria-describedby={fieldErrors.what ? "composer-what-error" : undefined}
              />
            </Field>
            {fieldErrors.what ? <FieldError id="composer-what-error">{fieldErrors.what}</FieldError> : null}
          </div>

          {/* Step 3: preview + send. */}
          <div className="flex flex-col gap-[var(--space-md)] border-t border-[var(--border-hairline)] pt-[var(--space-md)]">
            <PaperCardEyebrowless>Preview</PaperCardEyebrowless>
            {whoReady && whatReady ? (
              <div className="flex flex-col gap-[var(--space-xs)]">
                <p className="font-[family-name:var(--font-body)] text-[var(--text-hi)]">
                  <span className="[font-variant-numeric:tabular-nums_lining] font-semibold">
                    {recipientCount.toLocaleString("en-US")}
                  </span>{" "}
                  people get <span className="font-semibold">{title.trim()}</span>
                  {perkLabel ? `: ${perkLabel}.` : "."}
                </p>
                {recipientName ? (
                  <p className="font-[family-name:var(--font-body)] text-[var(--text-mid)]">
                    {recipientName} and {(recipientCount - 1).toLocaleString("en-US")} others on{" "}
                    {selectedList?.name}.
                  </p>
                ) : null}
                <p className="font-[family-name:var(--font-body)] text-[var(--text-mid)]">
                  Sending is on us. No cost to anyone receiving it.
                </p>
              </div>
            ) : (
              <p className="font-[family-name:var(--font-body)] text-[var(--text-mid)]">
                Finish picking who and what above, and the full preview shows here before you send.
              </p>
            )}

            <div className="flex flex-wrap items-center gap-[var(--space-md)]">
              {phase === "sending" ? (
                <SendingArc count={recipientCount} />
              ) : (
                <Button
                  type="button"
                  variant="ink"
                  onClick={validateAndOpen}
                  disabled={!canSend}
                  aria-disabled={!canSend || undefined}
                  title={!canSend ? "Pick who and what before you can send." : undefined}
                >
                  Send the airdrop
                </Button>
              )}
              {phase === "failed" ? (
                <button
                  type="button"
                  onClick={validateAndOpen}
                  className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--ink-coral)] underline underline-offset-2"
                >
                  Try again
                </button>
              ) : null}
            </div>

            {phase === "failed" ? (
              <FieldError>
                The airdrop did not send. No one received it, so nothing is duplicated if you try
                again.
              </FieldError>
            ) : null}
          </div>
        </PaperCard>
      )}

      {/* The send-confirm modal: the ONE centered Dialog on this surface. */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Send {title.trim() || "this airdrop"} to {recipientCount.toLocaleString("en-US")}{" "}
              {recipientCount === 1 ? "person" : "people"}?
            </DialogTitle>
            <DialogDescription>
              Everyone on {selectedList?.name ?? "this list"} receives{" "}
              {perkLabel || "this"} at once. You cannot un-send it, so this is the last check before
              it goes.
            </DialogDescription>
          </DialogHeader>

          {/* The who + how-many restated inside the modal (the brief's hard rule). */}
          <div className="flex flex-col gap-[var(--space-xs)] rounded-[var(--r-sm)] border border-[var(--border-hairline)] bg-[color-mix(in_oklch,var(--ink-marigold)_10%,var(--surface-2))] p-[var(--space-md)]">
            <p className="flex items-baseline gap-[var(--space-xs)]">
              <span
                className={cn(
                  "font-[family-name:var(--font-body)] font-semibold",
                  "text-[clamp(1.5rem,3vw,2rem)] leading-none tracking-[-0.01em]",
                  "[font-variant-numeric:tabular-nums_lining] text-[var(--text-hi)]"
                )}
              >
                {recipientCount.toLocaleString("en-US")}
              </span>
              <span className="font-[family-name:var(--font-body)] text-[var(--text-mid)]">
                {recipientCount === 1 ? "person" : "people"} on {selectedList?.name}
              </span>
            </p>
            {recipientName ? (
              <p className="font-[family-name:var(--font-body)] text-[var(--text-mid)]">
                {recipientName} and {(recipientCount - 1).toLocaleString("en-US")} others.
              </p>
            ) : null}
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setConfirmOpen(false)}>
              Not yet
            </Button>
            <Button type="button" variant="ink" onClick={runSend} data-motion="stamp">
              Send to {recipientCount.toLocaleString("en-US")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* D. History of past airdrops. */}
      <AirdropHistory airdrops={history} />
    </section>
  );
}

/* The marigold-dim "sending" arc -> resolves to sent(teal)/failed(coral). The
   structural hook data-motion="send-arc" lets Phase 4.5 drive the running arc. */
function SendingArc({ count }: { count: number }) {
  return (
    <span
      data-motion="send-arc"
      data-arc-state="running"
      aria-live="polite"
      className={cn(
        "inline-flex items-center gap-[8px] rounded-[var(--r-sm)] px-6 py-[13px]",
        "font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold",
        "uppercase tracking-[var(--ls-label)]",
        "bg-[var(--ink-marigold-dim)] text-[var(--ground)] cursor-progress"
      )}
    >
      <ArcGlyph />
      Sending to {count.toLocaleString("en-US")} people…
    </span>
  );
}

/* A small SVG arc that Phase 4.5 sweeps (running) then stamps teal/coral. Static
   and readable with zero motion; the word carries the meaning. */
function ArcGlyph() {
  return (
    <svg viewBox="0 0 20 20" className="size-[16px]" aria-hidden="true" data-motion="send-arc-glyph">
      <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2.5" />
      <path d="M10 2 a8 8 0 0 1 8 8" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/* The resolved success state: calm, settled, a little proud. Teal Sent mark. */
function SentConfirmation({
  count,
  title,
  segmentName,
  onReset,
}: {
  count: number;
  title: string;
  segmentName: string;
  onReset: () => void;
}) {
  return (
    <PaperCard
      as="section"
      scope={false}
      inset="lg"
      className="flex flex-col gap-[var(--space-md)]"
      aria-label="Airdrop sent"
    >
      <div className="flex items-center gap-[var(--space-sm)]" data-motion="stamp">
        <span
          className="inline-flex size-[44px] shrink-0 items-center justify-center rounded-[var(--r-full)] bg-[var(--teal-verified)] text-[var(--ground)]"
          aria-hidden="true"
        >
          <Check className="size-[24px]" strokeWidth={3} />
        </span>
        <StatusPill status="sent" label="Sent" />
      </div>

      <div className="flex flex-col gap-[var(--space-xs)]">
        <h3
          className={cn(
            "font-[family-name:var(--font-display)] text-[length:var(--fs-headline)]",
            "font-bold leading-[var(--lh-headline)] tracking-[var(--ls-headline)] text-[var(--text-hi)]"
          )}
        >
          Sent. {count.toLocaleString("en-US")} people just got {title || "the airdrop"}.
        </h3>
        <p className="max-w-[62ch] font-[family-name:var(--font-body)] text-[var(--text-mid)]">
          Everyone on {segmentName} can claim it now. It is at the top of your history below, and you
          can see the transaction there. Nothing else to do.
        </p>
      </div>

      <div>
        <Button type="button" variant="ghost" size="sm" onClick={onReset}>
          Compose another
        </Button>
      </div>
    </PaperCard>
  );
}

/* The past-airdrops history table (drop title, segment, count, date, status). */
function AirdropHistory({ airdrops }: { airdrops: AirdropSchedule[] }) {
  const columns: DataTableColumn<AirdropSchedule>[] = [
    {
      key: "title",
      header: "What you sent",
      cell: (r) => (
        <div className="flex flex-col gap-[2px]">
          <span className="font-semibold text-[var(--text-hi)]">{r.title}</span>
          <span className="text-[0.8125rem] text-[var(--text-mid)]">{r.perkLabel}</span>
        </div>
      ),
      sortable: true,
      sortValue: (r) => r.title,
      priority: true,
      hideLabelOnCard: true,
    },
    {
      key: "segment",
      header: "Who got it",
      cell: (r) => <span className="text-[var(--text-mid)]">{r.segment.allowlistName}</span>,
      sortable: true,
      sortValue: (r) => r.segment.allowlistName,
    },
    {
      key: "count",
      header: "People",
      cell: (r) => r.segment.recipientCount.toLocaleString("en-US"),
      numeric: true,
      sortable: true,
      sortValue: (r) => r.segment.recipientCount,
      width: "7rem",
    },
    {
      key: "sent",
      header: "Sent",
      cell: (r) => (r.sentAt ? formatDate(r.sentAt) : "Not yet"),
      sortable: true,
      sortValue: (r) => r.sentAt ?? "",
      width: "9rem",
    },
    {
      key: "status",
      header: "Status",
      cell: (r) => {
        const p = airdropStatusPill(r.status);
        return <StatusPill status={p.status} label={p.label} size="sm" />;
      },
      sortable: true,
      sortValue: (r) => r.status,
      width: "9rem",
    },
  ];

  return (
    <section aria-labelledby="history-heading" className="flex flex-col gap-[var(--space-sm)]">
      <h3
        id="history-heading"
        className={cn(
          "font-[family-name:var(--font-body)] text-[length:var(--fs-title)]",
          "font-semibold leading-[var(--lh-title)] text-[var(--text-hi)]"
        )}
      >
        What you have sent
      </h3>
      <DataTable<AirdropSchedule>
        rows={airdrops}
        columns={columns}
        getRowKey={(r) => r.id}
        scopePaper={false}
        caption="A history of past airdrops"
        defaultSort={{ key: "sent", direction: "desc" }}
        emptyState={
          <p className="font-[family-name:var(--font-body)] text-[var(--text-mid)]">
            Nothing sent yet. Compose your first airdrop above.
          </p>
        }
      />
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Stepper + small composer chrome                                            */
/* ------------------------------------------------------------------ */

function Step({
  n,
  label,
  done,
  active,
}: {
  n: number;
  label: string;
  done: boolean;
  active: boolean;
}) {
  return (
    <li className="flex items-center gap-[8px]">
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex size-[24px] items-center justify-center rounded-[var(--r-full)]",
          "font-[family-name:var(--font-display)] text-[0.8125rem] font-semibold",
          done
            ? "bg-[var(--teal-verified)] text-[var(--ground)]"
            : active
              ? "bg-[var(--ink-marigold)] text-[var(--ground)]"
              : "border border-[var(--border-hairline)] text-[var(--text-low)]"
        )}
      >
        {done ? <Check className="size-[14px]" strokeWidth={3} /> : n}
      </span>
      <span
        className={cn(
          "font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold",
          "uppercase tracking-[var(--ls-label)]",
          active || done ? "text-[var(--text-hi)]" : "text-[var(--text-low)]"
        )}
      >
        {label}
      </span>
    </li>
  );
}

function StepDivider() {
  return <li aria-hidden="true" className="h-px w-[20px] bg-[var(--border-hairline)]" />;
}

/* A small Label-type eyebrow used inside composer sections (Spectral page, so a
   distinct lightweight eyebrow, not the PaperCardEyebrow which expects a card). */
function PaperCardEyebrowless({ children }: { children: React.ReactNode }) {
  return (
    <p
      className={cn(
        "font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold",
        "uppercase tracking-[var(--ls-label)] text-[var(--text-mid)]"
      )}
    >
      {children}
    </p>
  );
}

/* ================================================================== */
/* States: empty, loading, error                                              */
/* ================================================================== */

function EmptyState() {
  return (
    <PaperCard as="section" scope={false} inset="lg" className="flex flex-col items-start gap-[var(--space-md)]">
      <div className="flex flex-col gap-[var(--space-xs)]">
        <h2
          className={cn(
            "font-[family-name:var(--font-display)] text-[length:var(--fs-headline)]",
            "font-bold leading-[var(--lh-headline)] tracking-[var(--ls-headline)] text-[var(--text-hi)]"
          )}
        >
          No lists yet
        </h2>
        <p className="max-w-[60ch] font-[family-name:var(--font-body)] text-[var(--text-mid)]">
          A list is a group of people you can reach, like everyone who bought a pressing, or your
          shop partners. Build your first one, then you can write them a note and send.
        </p>
      </div>
      <Button type="button" variant="ink">
        <Plus className="size-[15px]" aria-hidden="true" />
        New list
      </Button>

      {/* The composer, disabled and warm-neutral (NOT a pale-ink button). */}
      <div className="mt-[var(--space-sm)] w-full rounded-[var(--r-md)] border border-dashed border-[var(--border-hairline)] bg-[color-mix(in_oklch,var(--border-paper)_18%,var(--paper))] p-[var(--space-lg)]">
        <p className="font-[family-name:var(--font-body)] text-[var(--text-mid)]">
          Build a list first, then you can send to it.
        </p>
      </div>
    </PaperCard>
  );
}

function LoadingState() {
  return (
    <div className="flex flex-col gap-[var(--space-xl)]" aria-busy="true">
      <span className="sr-only" role="status">
        Loading your lists
      </span>
      {/* Header skeleton. */}
      <div className="flex flex-col gap-[var(--space-sm)]">
        <span className="block h-[12px] w-[180px] rounded-[var(--r-xs)] bg-[color-mix(in_oklch,var(--border-paper)_55%,transparent)]" />
        <span className="block h-[44px] w-[280px] rounded-[var(--r-xs)] bg-[color-mix(in_oklch,var(--border-paper)_45%,transparent)]" />
        <span className="block h-[14px] w-[60%] rounded-[var(--r-xs)] bg-[color-mix(in_oklch,var(--border-paper)_40%,transparent)]" />
      </div>
      {/* Segment-card skeletons. */}
      <ul className="m-0 grid list-none grid-cols-1 gap-[var(--space-md)] p-0 md:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <li
            key={i}
            className="flex flex-col gap-[var(--space-sm)] rounded-[var(--r-md)] border border-[var(--border-paper)] bg-[var(--paper)] p-[var(--space-lg)] shadow-[var(--shadow-paper-card)]"
          >
            <span className="block h-[16px] w-[60%] rounded-[var(--r-xs)] bg-[color-mix(in_oklch,var(--border-paper)_50%,transparent)]" />
            <span className="block h-[34px] w-[40%] rounded-[var(--r-xs)] bg-[color-mix(in_oklch,var(--border-paper)_45%,transparent)]" />
            <span className="block h-[12px] w-[85%] rounded-[var(--r-xs)] bg-[color-mix(in_oklch,var(--border-paper)_38%,transparent)]" />
          </li>
        ))}
      </ul>
    </div>
  );
}

function ErrorState() {
  return (
    <div className="flex flex-col gap-[var(--space-lg)]">
      <PaperCard as="section" tone="alert" scope={false} inset="lg" className="flex flex-col items-start gap-[var(--space-sm)]">
        <p className="inline-flex items-center gap-[8px] font-[family-name:var(--font-body)] text-[var(--text-hi)]">
          <AlertTriangle className="size-[20px] text-[var(--ink-coral)]" aria-hidden="true" />
          We could not load your lists just now.
        </p>
        <p className="font-[family-name:var(--font-body)] text-[var(--text-mid)]">
          The lists are safe; this is on our end. Try again in a moment.
        </p>
        <Button type="button" variant="ink" onClick={() => window.location.reload()}>
          Try again
        </Button>
      </PaperCard>
    </div>
  );
}

export default AllowlistsClient;
