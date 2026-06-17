"use client";

// app/collector/_components/CollectorShell.tsx
//
// CollectorShell: the interactive heart of the /collector page.
// Manages connection state, the wallet-connect picker (centered modal),
// owned-editions data, perk-claim lifecycle, and transfer lifecycle.
//
// States managed here:
//   disconnected     -> "Your pressings live here" connect prompt
//   loading          -> skeleton shelf
//   connected-empty  -> no editions yet; paths to catalog + verify
//   connected-full   -> the shelf of owned editions (primary state)
//
// The mock connect resolves locally and cannot fail, so there is no network
// error state in this demo flow; when this is wired to a real adapter, add an
// "error" branch driven by a rejected connect with a retry that re-runs it.
//
// Perk claim lifecycle: idle -> claiming (dimmed-marigold) -> claimed (stamped)
// Transfer lifecycle:   idle -> confirm modal -> pending -> success/failed
//
// Demo: Marcus Trahan's wallet is treated as "the connected wallet" to show
// the 6-edition populated shelf. A second "try as" affordance lets reviewers
// switch to Renata Diaz's 3-edition view or the empty state.

import * as React from "react";
import Link from "next/link";
import {
  Wallet,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Send,
  ExternalLink,
  Loader2,
  CheckCircle2,
  Lock,
  ArrowUpRight,
} from "lucide-react";
import { WalletConnectModal } from "@/components/WalletConnectModal";
import { CoverTile } from "@/components/collection/CoverTile";
import { OnChainFact } from "@/components/OnChainFact";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { pad3, formatDate, formatDateShort } from "@/lib/format";
import type { Collector, OwnedEdition, Perk, ProvenanceEntry } from "@/lib/data/types";

// ---------------------------------------------------------------------------
// Demo wallet addresses from seed/collectors.ts
// ---------------------------------------------------------------------------

const DEMO_WALLETS: Array<{ label: string; address: string }> = [
  { label: "Marcus Trahan (6 editions)", address: "0x9F2b44E1...77Ad" },
  { label: "Renata Diaz (3 editions)",   address: "0x7c30F1A9...Ee52" },
  { label: "Empty shelf demo",           address: "0x0000demo...0000" },
];

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type ConnectionState = "disconnected" | "loading" | "connected";

interface PerkClaimState {
  editionId: string;
  perkId: string;
  phase: "claiming" | "claimed" | "failed";
}

interface TransferState {
  phase: "form" | "confirm" | "pending" | "success" | "failed";
  edition: OwnedEdition | null;
  recipient: string;
  txHash?: string;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function polygonScanTx(hash: string): string {
  return `https://polygonscan.com/tx/${hash}`;
}

function polygonScanAddr(addr: string): string {
  return `https://polygonscan.com/address/${addr}`;
}

// ---------------------------------------------------------------------------
// Provenance event label
// ---------------------------------------------------------------------------

function provenanceLabel(entry: ProvenanceEntry): string {
  switch (entry.event) {
    case "minted":      return "Minted";
    case "transferred": return "Transferred";
    case "verified":    return "Verified genuine";
    case "perk-claimed": return entry.note ?? "Perk claimed";
  }
}

// ---------------------------------------------------------------------------
// Perk stub (claim ticket treatment)
// ---------------------------------------------------------------------------

interface PerkRowProps {
  perk: Perk;
  editionId: string;
  claimState: PerkClaimState | undefined;
  onClaim: (editionId: string, perkId: string) => void;
}

function PerkRow({ perk, editionId, claimState, onClaim }: PerkRowProps) {
  const isClaimed = perk.claimed || claimState?.phase === "claimed";
  const isClaiming = claimState?.phase === "claiming";
  const isFailed = claimState?.phase === "failed";

  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-[var(--r-sm)] p-3",
        "border",
        isClaimed
          ? "border-[var(--border-hairline)] opacity-70"
          : "border-[var(--ink-marigold)] bg-[color-mix(in_oklch,var(--ink-marigold)_6%,transparent)]",
      )}
      aria-label={`Perk: ${perk.label}${isClaimed ? ", claimed" : ", ready to claim"}`}
    >
      {/* Stub icon: torn (claimed) or intact (unclaimed) */}
      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-[var(--r-xs)]",
          isClaimed
            ? "bg-[var(--surface-2)] text-[var(--text-low)]"
            : "bg-[color-mix(in_oklch,var(--ink-marigold)_18%,transparent)] text-[var(--ink-marigold)]",
        )}
      >
        {isClaimed ? (
          <CheckCircle2 className="size-4" />
        ) : isClaiming ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Lock className="size-4 rotate-0" />
        )}
      </span>

      <div className="flex flex-1 flex-col gap-0.5 min-w-0">
        <p
          className={cn(
            "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
            "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
            isClaimed ? "text-[var(--text-low)]" : "text-[var(--text-hi)]",
          )}
        >
          {perk.label}
        </p>
        {isClaimed && claimState?.phase === "claimed" && (
          <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--teal-verified)] leading-snug">
            Claimed. {perk.label.includes("download") ? "The file is in your downloads." : "Check your email for next steps."}
          </p>
        )}
        {isClaimed && !claimState && (
          <p className="font-[family-name:var(--font-body)] text-[0.8rem] text-[var(--text-low)] leading-snug">
            Already claimed
          </p>
        )}
        {isFailed && (
          <p className="font-[family-name:var(--font-body)] text-[0.8rem] text-[var(--ink-coral)] leading-snug">
            That did not go through. Try again.
          </p>
        )}
      </div>

      {/* Claim action (only for unclaimed) */}
      {!isClaimed && !isClaiming && (
        <button
          type="button"
          onClick={() => onClaim(editionId, perk.id)}
          className={cn(
            "press-weight shrink-0 rounded-[var(--r-xs)]",
            "bg-[var(--ink-marigold)] text-[var(--ground)]",
            "px-3 py-1.5",
            "font-[family-name:var(--font-display)] text-[0.7rem]",
            "font-semibold uppercase tracking-[var(--ls-label)]",
            "hover:bg-[var(--ink-overprint)] hover:text-[var(--text-hi)]",
            "transition-[background-color,color] duration-[var(--duration-base)]",
            "[transition-timing-function:var(--ease-tonearm)]",
            "focus-visible:outline focus-visible:outline-[var(--focus-ring)]",
            "focus-visible:outline-offset-[var(--focus-ring-offset)]",
          )}
        >
          Claim
        </button>
      )}

      {isClaiming && (
        <span
          className={cn(
            "shrink-0 rounded-[var(--r-xs)] px-3 py-1.5",
            "font-[family-name:var(--font-display)] text-[0.7rem]",
            "font-semibold uppercase tracking-[var(--ls-label)]",
            "text-[var(--ink-marigold-dim)] border border-[var(--ink-marigold-dim)]",
          )}
          aria-live="polite"
        >
          Claiming...
        </span>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Provenance panel (inline collapsible)
// ---------------------------------------------------------------------------

interface ProvenancePanelProps {
  entries: ProvenanceEntry[];
  isOpen: boolean;
  onToggle: () => void;
  pressingTitle: string;
}

function ProvenancePanel({ entries, isOpen, onToggle, pressingTitle }: ProvenancePanelProps) {
  return (
    <div className="mt-4 border-t border-[var(--border-hairline)] pt-4">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className={cn(
          "press-weight flex w-full items-center justify-between gap-2",
          "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
          "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
          "text-[var(--text-mid)] hover:text-[var(--text-hi)]",
          "transition-colors duration-[var(--duration-base)] [transition-timing-function:var(--ease-tonearm)]",
          "focus-visible:outline focus-visible:outline-[var(--focus-ring)]",
          "focus-visible:outline-offset-[var(--focus-ring-offset)]",
        )}
        aria-controls={`provenance-${pressingTitle.replace(/\s+/g, "-").toLowerCase()}`}
      >
        <span>Where this copy has been</span>
        {isOpen ? (
          <ChevronUp className="size-4 shrink-0" aria-hidden="true" />
        ) : (
          <ChevronDown className="size-4 shrink-0" aria-hidden="true" />
        )}
      </button>

      {/* CSS grid-template-rows accordion (motion-plan.md §5) */}
      <div
        id={`provenance-${pressingTitle.replace(/\s+/g, "-").toLowerCase()}`}
        className="disclosure-panel"
        data-open={isOpen}
      >
        <div className="disclosure-inner">
          <ol className="mt-3 flex flex-col gap-0 list-none p-0" role="list">
            {entries.map((entry, i) => (
              <li
                key={i}
                className={cn(
                  "row-tint flex flex-col gap-1 py-3",
                  "border-b border-[var(--border-hairline)] last:border-b-0",
                )}
              >
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <span
                    className={cn(
                      "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
                      "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
                      entry.event === "verified"
                        ? "text-[var(--teal-verified)]"
                        : "text-[var(--text-hi)]",
                    )}
                  >
                    {provenanceLabel(entry)}
                  </span>
                  <span className="font-[family-name:var(--font-body)] text-[0.8rem] text-[var(--text-low)] tabular-nums leading-tight">
                    {formatDate(entry.date)}
                  </span>
                </div>

                {/* On-chain facts for this entry */}
                {entry.txHash && (
                  <OnChainFact
                    label="Tx"
                    value={entry.txHash}
                    kind="tx-hash"
                    href={polygonScanTx(entry.txHash)}
                  />
                )}
                {entry.from && (
                  <OnChainFact
                    label="From"
                    value={entry.from}
                    kind="address"
                    href={polygonScanAddr(entry.from)}
                  />
                )}
                {entry.to && entry.to !== "0x9F2b44E1...77Ad" && entry.to !== "0x7c30F1A9...Ee52" && (
                  <OnChainFact
                    label="To"
                    value={entry.to}
                    kind="address"
                    href={polygonScanAddr(entry.to)}
                  />
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Transfer form + confirm modal
// ---------------------------------------------------------------------------

interface TransferFormProps {
  edition: OwnedEdition;
  onInitiateTransfer: (recipient: string) => void;
}

function TransferForm({ edition, onInitiateTransfer }: TransferFormProps) {
  const [recipient, setRecipient] = React.useState("");
  const [error, setError] = React.useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = recipient.trim();
    if (!trimmed.startsWith("0x") || trimmed.length < 10) {
      setError("Enter a valid wallet address starting with 0x.");
      return;
    }
    setError("");
    onInitiateTransfer(trimmed);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 border-t border-[var(--border-hairline)] pt-4">
      <p
        className={cn(
          "mb-2 font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
          "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
          "text-[var(--text-mid)]",
        )}
      >
        Transfer this edition
      </p>
      <div className="flex flex-col gap-2">
        <label
          htmlFor={`recipient-${edition.id}`}
          className={cn(
            "font-[family-name:var(--font-body)] text-[0.8rem] text-[var(--text-mid)]",
          )}
        >
          Recipient wallet address
        </label>
        <input
          id={`recipient-${edition.id}`}
          type="text"
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
          placeholder="0x..."
          className={cn(
            "field-focus rounded-[var(--r-sm)]",
            "bg-[var(--ground)] text-[var(--text-hi)]",
            "border border-[var(--border-hairline)]",
            "px-3 py-2",
            "font-[family-name:var(--font-body)] text-[length:var(--fs-body)]",
            "placeholder:text-[var(--text-low)]",
            "w-full",
            error && "border-[var(--ink-coral)]",
          )}
          aria-describedby={error ? `recipient-error-${edition.id}` : undefined}
        />
        {error && (
          <p
            id={`recipient-error-${edition.id}`}
            role="alert"
            className="font-[family-name:var(--font-body)] text-[0.8rem] text-[var(--ink-coral)]"
          >
            {error}
          </p>
        )}
        <Button
          type="submit"
          variant="coral"
          size="sm"
          className="self-start"
        >
          <Send className="size-3.5" aria-hidden="true" />
          Transfer this edition
        </Button>
      </div>
    </form>
  );
}

// ---------------------------------------------------------------------------
// Edition card (the shelf item)
// ---------------------------------------------------------------------------

interface EditionCardProps {
  edition: OwnedEdition;
  isVerifiedGenuine: boolean;
  claimStates: Map<string, PerkClaimState>;
  onClaim: (editionId: string, perkId: string) => void;
  onTransfer: (edition: OwnedEdition, recipient: string) => void;
  transferState: TransferState | null;
}

function EditionCard({
  edition,
  isVerifiedGenuine,
  claimStates,
  onClaim,
  onTransfer,
  transferState,
}: EditionCardProps) {
  const [provenanceOpen, setProvenanceOpen] = React.useState(false);
  const [transferFormOpen, setTransferFormOpen] = React.useState(false);

  const contractAddress = `0x7A3b...F${edition.pressingId.slice(-3)}`;
  const metadataUri = `ipfs://bafybe${edition.tokenId.toString(36).padStart(6, "0")}...q4ar`;
  const contractHref = `https://polygonscan.com/address/${contractAddress}`;
  const openSeaHref = `https://opensea.io/assets/matic/${contractAddress}/${edition.tokenId}`;

  const unclaimedPerks = edition.perks.filter((p) => {
    if (p.claimed) return false;
    const state = claimStates.get(edition.id + ":" + p.id);
    return state?.phase !== "claimed";
  });
  const unclaimedCount = unclaimedPerks.length;

  // Check provenance for a verified entry
  const hasVerified = edition.provenance.some((e) => e.event === "verified") || isVerifiedGenuine;

  const isPending = transferState?.phase === "pending" && transferState.edition?.id === edition.id;
  const isSuccess = transferState?.phase === "success" && transferState.edition?.id === edition.id;

  return (
    <article
      data-slot="edition-card"
      className={cn(
        "hover-lift group relative flex flex-col overflow-hidden",
        "rounded-[var(--r-md)] border border-[var(--border-hairline)]",
        "bg-[var(--surface-1)] text-[var(--text-hi)]",
        "shadow-[var(--shadow-resting-jacket)]",
        "p-5",
        isPending && "opacity-70 pointer-events-none",
        isSuccess && "opacity-50",
      )}
    >
      {/* Cover frame */}
      <div className="relative mb-4 aspect-square w-full overflow-hidden rounded-[var(--r-sm)] bg-[var(--ground-oxblood)]">
        <CoverTile
          seed={edition.coverVariant.seed}
          variant={edition.coverVariant}
          theme="dim"
          size={360}
          decorative
        />

        {/* Verified teal mark (teal = genuine only) */}
        {hasVerified && (
          <div
            className={cn(
              "absolute bottom-2 right-2",
              "flex items-center gap-1 rounded-[var(--r-full)] px-2.5 py-1",
              "bg-[var(--teal-verified)] text-[var(--ground)]",
              "font-[family-name:var(--font-display)] text-[0.65rem]",
              "font-semibold uppercase tracking-[var(--ls-label)]",
            )}
            aria-label="This copy was verified genuine"
          >
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            Genuine
          </div>
        )}
      </div>

      {/* Edition info */}
      <div className="flex flex-1 flex-col gap-1.5">
        {/* Genre eyebrow */}
        <p
          className={cn(
            "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
            "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
            "text-[var(--text-low)]",
          )}
        >
          {edition.pressingArtist}
        </p>

        {/* Title */}
        <h3
          className={cn(
            "font-[family-name:var(--font-display)] font-bold",
            "leading-[var(--lh-headline)] tracking-[var(--ls-headline)]",
            "text-[length:var(--fs-headline)] text-[var(--text-hi)]",
          )}
        >
          {edition.pressingTitle}
        </h3>

        {/* Edition number + run size in Spectral tabular figures, NEVER mono */}
        <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-mid)] tabular-nums">
          Pressing {pad3(edition.editionNumber)} of {edition.runSize}
        </p>

        {/* On-chain facts row */}
        <div className="mt-1 flex flex-wrap gap-1.5">
          <OnChainFact
            label="Token"
            value={`#${edition.tokenId}`}
            kind="token-id"
          />
          <OnChainFact
            label="Contract"
            value={contractAddress}
            kind="address"
            href={contractHref}
          />
          <OnChainFact
            label="Metadata"
            value={metadataUri}
            kind="uri"
          />
          <OnChainFact
            label="Standard"
            value="ERC-1155"
            kind="standard"
          />
        </div>

        {/* Mint date */}
        <p className="font-[family-name:var(--font-body)] text-[0.8rem] text-[var(--text-low)] tabular-nums">
          Minted {formatDateShort(edition.mintDate)}
        </p>
      </div>

      {/* Perks section */}
      {edition.perks.length > 0 && (
        <div className="mt-5 border-t border-[var(--border-hairline)] pt-4">
          <p
            className={cn(
              "mb-3 font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
              "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
              "text-[var(--text-mid)]",
            )}
          >
            {unclaimedCount > 0 ? (
              <span>
                Perks
                <span className="ml-1.5 rounded-[var(--r-full)] bg-[var(--ink-marigold)] px-1.5 py-0.5 text-[var(--ground)] text-[0.65rem]">
                  {unclaimedCount} to claim
                </span>
              </span>
            ) : (
              "Perks"
            )}
          </p>
          <ul className="flex flex-col gap-2 list-none p-0" role="list">
            {edition.perks.map((perk) => {
              const perkClaimKey = edition.id + ":" + perk.id;
              const perkState = claimStates.get(perkClaimKey);
              return (
                <li key={perk.id}>
                  <PerkRow
                    perk={perk}
                    editionId={edition.id}
                    claimState={perkState}
                    onClaim={onClaim}
                  />
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Provenance (inline collapsible) */}
      <ProvenancePanel
        entries={edition.provenance}
        isOpen={provenanceOpen}
        onToggle={() => setProvenanceOpen((v) => !v)}
        pressingTitle={edition.pressingTitle}
      />

      {/* Action row */}
      {!isSuccess && (
        <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--border-hairline)] pt-4">
          {/* Verify physical copy */}
          <Link
            href="/verify"
            className={cn(
              "press-weight inline-flex items-center gap-1.5 rounded-[var(--r-sm)]",
              "bg-[var(--surface-2)] text-[var(--text-hi)]",
              "border border-[var(--border-hairline)]",
              "px-3 py-2",
              "font-[family-name:var(--font-display)] text-[0.7rem]",
              "font-semibold uppercase tracking-[var(--ls-label)]",
              "hover:border-[var(--ink-marigold)] hover:text-[var(--ink-marigold)]",
              "transition-[border-color,color] duration-[var(--duration-base)]",
              "[transition-timing-function:var(--ease-tonearm)]",
              "focus-visible:outline focus-visible:outline-[var(--focus-ring)]",
              "focus-visible:outline-offset-[var(--focus-ring-offset)]",
            )}
          >
            <ShieldCheck className="size-3.5" aria-hidden="true" />
            Verify the physical copy
          </Link>

          {/* View on marketplace */}
          <a
            href={openSeaHref}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "press-weight inline-flex items-center gap-1.5 rounded-[var(--r-sm)]",
              "bg-transparent text-[var(--text-mid)]",
              "border border-[var(--border-hairline)]",
              "px-3 py-2",
              "font-[family-name:var(--font-display)] text-[0.7rem]",
              "font-semibold uppercase tracking-[var(--ls-label)]",
              "hover:border-[var(--ink-marigold)] hover:text-[var(--ink-marigold)]",
              "transition-[border-color,color] duration-[var(--duration-base)]",
              "[transition-timing-function:var(--ease-tonearm)]",
              "focus-visible:outline focus-visible:outline-[var(--focus-ring)]",
              "focus-visible:outline-offset-[var(--focus-ring-offset)]",
            )}
          >
            <ExternalLink className="size-3.5" aria-hidden="true" />
            View on the marketplace
          </a>

          {/* Transfer toggle */}
          <button
            type="button"
            onClick={() => setTransferFormOpen((v) => !v)}
            className={cn(
              "press-weight inline-flex items-center gap-1.5 rounded-[var(--r-sm)]",
              "bg-transparent text-[var(--text-mid)]",
              "border border-[var(--border-hairline)]",
              "px-3 py-2",
              "font-[family-name:var(--font-display)] text-[0.7rem]",
              "font-semibold uppercase tracking-[var(--ls-label)]",
              "hover:border-[var(--ink-coral)] hover:text-[var(--ink-coral)]",
              "transition-[border-color,color] duration-[var(--duration-base)]",
              "[transition-timing-function:var(--ease-tonearm)]",
              "focus-visible:outline focus-visible:outline-[var(--focus-ring)]",
              "focus-visible:outline-offset-[var(--focus-ring-offset)]",
            )}
            aria-expanded={transferFormOpen}
          >
            <Send className="size-3.5" aria-hidden="true" />
            {transferFormOpen ? "Cancel transfer" : "Transfer this edition"}
          </button>
        </div>
      )}

      {/* Success state */}
      {isSuccess && (
        <div
          role="status"
          className={cn(
            "mt-4 flex items-start gap-3 rounded-[var(--r-sm)] p-3",
            "border border-[var(--teal-verified)]",
            "bg-[color-mix(in_oklch,var(--teal-verified)_10%,transparent)]",
          )}
        >
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[var(--teal-verified)]" aria-hidden="true" />
          <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-hi)]">
            Transferred. This edition has left your shelf. The digital token is now on its way.
          </p>
        </div>
      )}

      {/* Pending transfer */}
      {isPending && (
        <div
          role="status"
          aria-live="polite"
          className={cn(
            "mt-4 flex items-center gap-3 rounded-[var(--r-sm)] p-3",
            "border border-[var(--ink-marigold-dim)]",
          )}
        >
          <Loader2 className="size-5 shrink-0 text-[var(--ink-marigold-dim)] animate-spin" aria-hidden="true" />
          <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--ink-marigold-dim)]">
            Transfer in progress...
          </p>
        </div>
      )}

      {/* Transfer form (inline; confirm is a modal) */}
      {transferFormOpen && !isPending && !isSuccess && (
        <TransferForm
          edition={edition}
          onInitiateTransfer={(recipient) => onTransfer(edition, recipient)}
        />
      )}

      {/* Transfer failed inline */}
      {transferState?.phase === "failed" && transferState.edition?.id === edition.id && (
        <div
          role="alert"
          className={cn(
            "mt-4 rounded-[var(--r-sm)] p-3",
            "border border-[var(--ink-coral)]",
            "bg-[color-mix(in_oklch,var(--ink-coral)_10%,transparent)]",
            "font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-hi)]",
          )}
        >
          The transfer did not go through. The edition is still on your shelf. Try again.
        </div>
      )}
    </article>
  );
}

// ---------------------------------------------------------------------------
// CollectorShell (main export)
// ---------------------------------------------------------------------------

interface CollectorShellProps {
  initialCollectors: Collector[];
}

export function CollectorShell({ initialCollectors }: CollectorShellProps) {
  // Connection state
  const [connState, setConnState] = React.useState<ConnectionState>("disconnected");
  const [walletAddress, setWalletAddress] = React.useState<string | null>(null);
  const [walletPickerOpen, setWalletPickerOpen] = React.useState(false);

  // Collector data (resolved after connect)
  const [collector, setCollector] = React.useState<Collector | null>(null);

  // Perk claim states: keyed by "editionId:perkId"
  const [claimStates, setClaimStates] = React.useState<Map<string, PerkClaimState>>(new Map());

  // Transfer state
  const [transferState, setTransferState] = React.useState<TransferState | null>(null);
  const [transferConfirmOpen, setTransferConfirmOpen] = React.useState(false);

  // Demo switcher (hidden in production, visible for portfolio review)
  const [demoPicker, setDemoPicker] = React.useState(false);

  // Simulate connecting: resolve collector from demo wallets
  const handleConnect = React.useCallback((walletId: string) => {
    // For the demo, walletId is the demo wallet address (we pass address as walletId)
    const chosenAddress = walletId.startsWith("0x") ? walletId : DEMO_WALLETS[0].address;
    setWalletAddress(chosenAddress);
    setConnState("loading");

    // Simulate a brief adapter call
    setTimeout(() => {
      const found = initialCollectors.find((c) => c.walletAddress === chosenAddress);
      if (found) {
        setCollector(found);
        setConnState("connected");
      } else if (chosenAddress === "0x0000demo...0000") {
        // Explicitly empty
        setCollector({ walletAddress: chosenAddress, ownedEditions: [], totalPerksUnclaimed: 0 });
        setConnState("connected");
      } else {
        // Seed the first collector as default (Marcus) for non-seeded demo wallets
        setCollector(initialCollectors[0] ?? null);
        setConnState("connected");
      }
    }, 600);
  }, [initialCollectors]);

  // Perk claim
  const handleClaim = React.useCallback((editionId: string, perkId: string) => {
    const key = editionId + ":" + perkId;
    setClaimStates((prev) => {
      const next = new Map(prev);
      next.set(key, { editionId, perkId, phase: "claiming" });
      return next;
    });

    // Simulate adapter claimPerk
    setTimeout(() => {
      setClaimStates((prev) => {
        const next = new Map(prev);
        next.set(key, { editionId, perkId, phase: "claimed" });
        return next;
      });
    }, 1400);
  }, []);

  // Transfer: initiate (shows confirm modal)
  const handleTransferInitiate = React.useCallback((edition: OwnedEdition, recipient: string) => {
    setTransferState({ phase: "confirm", edition, recipient });
    setTransferConfirmOpen(true);
  }, []);

  // Transfer: confirm
  const handleTransferConfirm = React.useCallback(() => {
    if (!transferState?.edition) return;
    setTransferConfirmOpen(false);
    setTransferState((prev) => prev ? { ...prev, phase: "pending" } : null);

    // Simulate adapter transferEdition
    setTimeout(() => {
      setTransferState((prev) => prev ? { ...prev, phase: "success", txHash: "0xa3f7...99bd" } : null);
      // Remove from local collector state
      if (collector) {
        setCollector({
          ...collector,
          ownedEditions: collector.ownedEditions.filter((e) => e.id !== transferState.edition?.id),
        });
      }
    }, 1800);
  }, [transferState, collector]);

  // Transfer: cancel
  const handleTransferCancel = React.useCallback(() => {
    setTransferConfirmOpen(false);
    setTransferState(null);
  }, []);

  // Switch demo wallet
  const handleDemoSwitch = React.useCallback((address: string) => {
    setDemoPicker(false);
    setCollector(null);
    setConnState("loading");
    setWalletAddress(address);
    setClaimStates(new Map());
    setTransferState(null);
    setTimeout(() => {
      if (address === "0x0000demo...0000") {
        setCollector({ walletAddress: address, ownedEditions: [], totalPerksUnclaimed: 0 });
      } else {
        const found = initialCollectors.find((c) => c.walletAddress === address);
        setCollector(found ?? initialCollectors[0] ?? null);
      }
      setConnState("connected");
    }, 500);
  }, [initialCollectors]);

  const editions = collector?.ownedEditions ?? [];
  const totalUnclaimed = editions.reduce((sum, ed) => {
    return sum + ed.perks.filter((p) => {
      if (p.claimed) return false;
      const key = ed.id + ":" + p.id;
      const state = claimStates.get(key);
      return state?.phase !== "claimed";
    }).length;
  }, 0);

  // ---------------------------------------------------------------------------
  // Render: disconnected
  // ---------------------------------------------------------------------------

  if (connState === "disconnected") {
    return (
      <>
        <div className="flex flex-col items-center justify-center px-6 py-24 text-center">
          {/* Evocative shelf silhouette: a simple SVG row of record spines */}
          <div className="mb-8 w-full max-w-xs opacity-20" aria-hidden="true">
            <svg viewBox="0 0 280 80" xmlns="http://www.w3.org/2000/svg" className="w-full">
              {[0, 44, 88, 132, 176, 220].map((x, i) => (
                <rect
                  key={i}
                  x={x}
                  y={4}
                  width={36}
                  height={72}
                  rx={2}
                  fill={i % 3 === 0 ? "var(--ink-marigold)" : i % 3 === 1 ? "var(--ink-coral)" : "var(--surface-2)"}
                  opacity={0.6 - i * 0.05}
                />
              ))}
              {/* Shelf ledge */}
              <rect x={0} y={76} width={280} height={4} rx={1} fill="var(--border-hairline)" />
            </svg>
          </div>

          <h1
            className={cn(
              "font-[family-name:var(--font-display)] font-bold",
              "text-[length:var(--fs-headline)] leading-[var(--lh-headline)] tracking-[var(--ls-headline)]",
              "text-[var(--text-hi)] mb-3",
            )}
          >
            Your pressings live here.
          </h1>
          <p
            className={cn(
              "font-[family-name:var(--font-body)] text-[length:var(--fs-body)]",
              "leading-[var(--lh-body)] text-[var(--text-mid)] max-w-sm mb-8",
            )}
          >
            Connect a wallet to see your shelf: every Substrata edition you own, the perks attached, and the provenance of each numbered copy.
          </p>

          <Button
            variant="ink"
            onClick={() => setWalletPickerOpen(true)}
            className="gap-2"
          >
            <Wallet className="size-4" aria-hidden="true" />
            Connect a wallet
          </Button>
        </div>

        {/* Centered wallet picker modal */}
        <WalletConnectModal
          open={walletPickerOpen}
          onOpenChange={setWalletPickerOpen}
          onConnect={handleConnect}
          wallets={[
            { id: DEMO_WALLETS[0].address, name: "MetaMask", hint: "Demo: Marcus Trahan's shelf (6 editions)" },
            { id: DEMO_WALLETS[1].address, name: "Coinbase Wallet", hint: "Demo: Renata Diaz's shelf (3 editions)" },
            { id: "0x0000demo...0000", name: "Rainbow", hint: "Demo: empty shelf" },
            { id: "0xCustomwallet", name: "WalletConnect", hint: "Scan to connect" },
          ]}
        />
      </>
    );
  }

  // ---------------------------------------------------------------------------
  // Render: loading
  // ---------------------------------------------------------------------------

  if (connState === "loading") {
    return (
      <div className="px-6 py-12 max-w-screen-xl mx-auto" aria-live="polite" aria-label="Loading your shelf">
        {/* Summary skeleton */}
        <div className="mb-10 flex flex-col gap-2">
          <div className="h-4 w-48 rounded-[var(--r-xs)] bg-[var(--surface-2)] animate-pulse" />
          <div className="h-8 w-72 rounded-[var(--r-xs)] bg-[var(--surface-2)] animate-pulse" />
        </div>
        {/* Edition card skeletons */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              aria-hidden="true"
              className={cn(
                "flex flex-col overflow-hidden rounded-[var(--r-md)]",
                "border border-[var(--border-hairline)] bg-[var(--surface-1)]",
                "shadow-[var(--shadow-resting-jacket)] p-5",
              )}
            >
              <div className="mb-4 aspect-square w-full rounded-[var(--r-sm)] bg-[color-mix(in_oklch,var(--surface-2)_70%,var(--ground)_30%)] animate-pulse" />
              <div className="flex flex-col gap-2">
                <div className="h-2.5 w-1/3 rounded-[var(--r-xs)] bg-[var(--surface-2)] animate-pulse" />
                <div className="h-5 w-2/3 rounded-[var(--r-xs)] bg-[var(--surface-2)] animate-pulse" />
                <div className="h-3 w-1/2 rounded-[var(--r-xs)] bg-[var(--surface-2)] animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Render: connected-empty
  // ---------------------------------------------------------------------------

  if (connState === "connected" && editions.length === 0) {
    return (
      <>
        {/* Wallet address in summary bar */}
        <div className="px-6 pt-10 pb-4 max-w-screen-xl mx-auto">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={cn(
                "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
                "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
                "text-[var(--text-low)]",
              )}
            >
              Connected
            </span>
            {walletAddress && (
              <OnChainFact
                label="Wallet"
                value={walletAddress}
                kind="address"
                href={polygonScanAddr(walletAddress)}
                hideLabel
              />
            )}
          </div>
        </div>

        <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
          <h2
            className={cn(
              "font-[family-name:var(--font-display)] font-bold",
              "text-[length:var(--fs-headline)] leading-[var(--lh-headline)] tracking-[var(--ls-headline)]",
              "text-[var(--text-hi)] mb-3",
            )}
          >
            Your shelf is empty for now.
          </h2>
          <p
            className={cn(
              "font-[family-name:var(--font-body)] text-[length:var(--fs-body)]",
              "leading-[var(--lh-body)] text-[var(--text-mid)] max-w-sm mb-8",
            )}
          >
            When you mint or claim a Substrata pressing, it lands here with its perks and its provenance.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link
              href="/pressings"
              className={cn(
                "btn-ink press-weight inline-flex shrink-0 items-center justify-center gap-2",
                "font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold",
                "leading-[var(--lh-label)] tracking-[var(--ls-label)] uppercase whitespace-nowrap",
                "rounded-[var(--r-sm)] px-6 py-[13px]",
                "bg-[var(--ink-marigold)] text-[var(--ground)] border border-transparent",
                "hover:bg-[var(--ink-overprint)] hover:text-[var(--text-hi)]",
                "transition-[background-color,color,transform] duration-[var(--duration-base)]",
                "[transition-timing-function:var(--ease-tonearm)]",
                "focus-visible:outline focus-visible:outline-[var(--focus-ring)]",
                "focus-visible:outline-offset-[var(--focus-ring-offset)]",
              )}
            >
              Browse the catalog
            </Link>
            <Link
              href="/verify"
              className={cn(
                "btn-ghost press-weight inline-flex shrink-0 items-center justify-center gap-2",
                "font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold",
                "leading-[var(--lh-label)] tracking-[var(--ls-label)] uppercase whitespace-nowrap",
                "rounded-[var(--r-sm)] px-6 py-[13px]",
                "bg-transparent text-[var(--text-hi)] border border-[var(--border-hairline)]",
                "hover:border-[var(--ink-marigold)] hover:text-[var(--ink-marigold)]",
                "transition-[border-color,color,transform] duration-[var(--duration-base)]",
                "[transition-timing-function:var(--ease-tonearm)]",
                "focus-visible:outline focus-visible:outline-[var(--focus-ring)]",
                "focus-visible:outline-offset-[var(--focus-ring-offset)]",
              )}
            >
              Verify a record you already own
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Demo picker */}
        <DemoSwitcher
          open={demoPicker}
          onOpen={() => setDemoPicker(true)}
          onClose={() => setDemoPicker(false)}
          onSwitch={handleDemoSwitch}
        />
      </>
    );
  }

  // ---------------------------------------------------------------------------
  // Render: connected, populated
  // ---------------------------------------------------------------------------

  return (
    <>
      {/* Collection summary */}
      <div className="px-6 pt-10 pb-8 max-w-screen-xl mx-auto">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span
                className={cn(
                  "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
                  "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
                  "text-[var(--text-low)]",
                )}
              >
                Connected
              </span>
              {walletAddress && (
                <OnChainFact
                  label="Wallet"
                  value={walletAddress}
                  kind="address"
                  href={polygonScanAddr(walletAddress)}
                  hideLabel
                />
              )}
            </div>
            {/* Plain summary: the one number that matters. Spectral, not mono. */}
            <h1
              className={cn(
                "font-[family-name:var(--font-body)] text-[length:var(--fs-title)]",
                "font-semibold leading-[var(--lh-title)] text-[var(--text-hi)] tabular-nums",
              )}
            >
              {editions.length} pressing{editions.length !== 1 ? "s" : ""} on your shelf.
              {totalUnclaimed > 0 && (
                <span className="ml-2 text-[var(--ink-marigold)]">
                  {totalUnclaimed} perk{totalUnclaimed !== 1 ? "s" : ""} waiting to be claimed.
                </span>
              )}
            </h1>
          </div>

          {/* Demo switcher affordance */}
          <button
            type="button"
            onClick={() => setDemoPicker((v) => !v)}
            className={cn(
              "press-weight shrink-0 self-start sm:self-auto",
              "rounded-[var(--r-xs)] border border-[var(--border-hairline)]",
              "px-2 py-1",
              "font-[family-name:var(--font-display)] text-[0.65rem]",
              "font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]",
              "hover:text-[var(--text-hi)] hover:border-[var(--ink-marigold)]",
              "transition-[border-color,color] duration-[var(--duration-base)]",
              "[transition-timing-function:var(--ease-tonearm)]",
              "focus-visible:outline focus-visible:outline-[var(--focus-ring)]",
              "focus-visible:outline-offset-[var(--focus-ring-offset)]",
            )}
          >
            Switch demo wallet
          </button>
        </div>

        {/* Demo picker dropdown */}
        {demoPicker && (
          <div className={cn(
            "mt-3 rounded-[var(--r-md)] border border-[var(--border-hairline)]",
            "bg-[var(--surface-2)] p-3 flex flex-col gap-1.5",
            "shadow-[var(--shadow-modal-lift)]",
          )}>
            {DEMO_WALLETS.map((w) => (
              <button
                key={w.address}
                type="button"
                onClick={() => handleDemoSwitch(w.address)}
                className={cn(
                  "row-tint text-left rounded-[var(--r-sm)] px-3 py-2",
                  "font-[family-name:var(--font-body)] text-[length:var(--fs-body)]",
                  "text-[var(--text-hi)]",
                  "focus-visible:outline focus-visible:outline-[var(--focus-ring)]",
                  "focus-visible:outline-offset-[var(--focus-ring-offset)]",
                  w.address === walletAddress && "text-[var(--ink-marigold)]",
                )}
              >
                {w.label}
                {w.address === walletAddress && (
                  <span className="ml-2 text-[0.7rem] text-[var(--text-low)]">(current)</span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Shelf grid. A visually-hidden h2 sits between the shelf-summary h1 and the
          per-edition h3 card titles so the heading outline never skips a level. */}
      <div className="px-6 pb-16 max-w-screen-xl mx-auto">
        <h2 className="sr-only">Your pressings</h2>
        {editions.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {editions.map((edition) => {
              const isVerifiedGenuine = edition.provenance.some((e) => e.event === "verified");
              return (
                <EditionCard
                  key={edition.id}
                  edition={edition}
                  isVerifiedGenuine={isVerifiedGenuine}
                  claimStates={claimStates}
                  onClaim={handleClaim}
                  onTransfer={handleTransferInitiate}
                  transferState={transferState}
                />
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className={cn(
              "font-[family-name:var(--font-body)] text-[length:var(--fs-body)]",
              "text-[var(--text-mid)] mb-6 max-w-sm",
            )}>
              All editions have been transferred. When you acquire another Substrata pressing, it will land here.
            </p>
            <Link
              href="/pressings"
              className={cn(
                "btn-ink press-weight inline-flex shrink-0 items-center justify-center gap-2",
                "font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold",
                "leading-[var(--lh-label)] tracking-[var(--ls-label)] uppercase whitespace-nowrap",
                "rounded-[var(--r-sm)] px-6 py-[13px]",
                "bg-[var(--ink-marigold)] text-[var(--ground)] border border-transparent",
                "hover:bg-[var(--ink-overprint)] hover:text-[var(--text-hi)]",
                "transition-[background-color,color,transform] duration-[var(--duration-base)]",
                "[transition-timing-function:var(--ease-tonearm)]",
                "focus-visible:outline focus-visible:outline-[var(--focus-ring)]",
                "focus-visible:outline-offset-[var(--focus-ring-offset)]",
              )}
            >
              Browse the catalog
            </Link>
          </div>
        )}
      </div>

      {/* Wallet picker (if needed again) */}
      <WalletConnectModal
        open={walletPickerOpen}
        onOpenChange={setWalletPickerOpen}
        onConnect={handleConnect}
      />

      {/* Transfer confirm: CENTERED MODAL (destructive action) */}
      <Dialog open={transferConfirmOpen} onOpenChange={(open) => { if (!open) handleTransferCancel(); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Move this pressing out of your collection?</DialogTitle>
            <DialogDescription>
              {transferState?.edition && (
                <>
                  This sends{" "}
                  <strong className="text-[var(--text-hi)]">
                    {transferState.edition.pressingTitle} (Pressing {pad3(transferState.edition.editionNumber)} of {transferState.edition.runSize})
                  </strong>{" "}
                  to the address you entered. You can always verify the physical record, but the digital edition will no longer be on your shelf.
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          {/* Recipient address */}
          {transferState?.recipient && (
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
                  "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
                  "text-[var(--text-low)]",
                )}
              >
                Sending to
              </span>
              <OnChainFact
                label="Recipient"
                value={transferState.recipient}
                kind="address"
                hideLabel
              />
            </div>
          )}

          <DialogFooter>
            <Button variant="ghost" onClick={handleTransferCancel}>
              Keep it on my shelf
            </Button>
            <Button variant="coral" onClick={handleTransferConfirm}>
              <Send className="size-4" aria-hidden="true" />
              Confirm transfer
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

// ---------------------------------------------------------------------------
// DemoSwitcher (used on empty state)
// ---------------------------------------------------------------------------

function DemoSwitcher({
  open,
  onOpen,
  onClose,
  onSwitch,
}: {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
  onSwitch: (address: string) => void;
}) {
  return (
    <div className="px-6 pb-8 max-w-screen-xl mx-auto flex justify-center">
      <button
        type="button"
        onClick={open ? onClose : onOpen}
        className={cn(
          "press-weight rounded-[var(--r-xs)] border border-[var(--border-hairline)]",
          "px-3 py-1.5",
          "font-[family-name:var(--font-display)] text-[0.65rem]",
          "font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]",
          "hover:text-[var(--text-hi)] hover:border-[var(--ink-marigold)]",
          "transition-[border-color,color] duration-[var(--duration-base)]",
          "[transition-timing-function:var(--ease-tonearm)]",
          "focus-visible:outline focus-visible:outline-[var(--focus-ring)]",
          "focus-visible:outline-offset-[var(--focus-ring-offset)]",
        )}
      >
        Switch demo wallet
      </button>
      {open && (
        <div className={cn(
          "absolute mt-8 rounded-[var(--r-md)] border border-[var(--border-hairline)]",
          "bg-[var(--surface-2)] p-3 flex flex-col gap-1.5 z-10",
          "shadow-[var(--shadow-modal-lift)]",
        )}>
          {DEMO_WALLETS.map((w) => (
            <button
              key={w.address}
              type="button"
              onClick={() => { onSwitch(w.address); onClose(); }}
              className={cn(
                "row-tint text-left rounded-[var(--r-sm)] px-3 py-2",
                "font-[family-name:var(--font-body)] text-[length:var(--fs-body)]",
                "text-[var(--text-hi)]",
                "focus-visible:outline focus-visible:outline-[var(--focus-ring)]",
                "focus-visible:outline-offset-[var(--focus-ring-offset)]",
              )}
            >
              {w.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default CollectorShell;
