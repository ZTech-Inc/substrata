// app/drop/[slug]/_components/TransactionStatus.tsx
//
// The transaction status, rendered INLINE inside the console (briefs/drop.md §6/§7,
// client-decisions §8: "status panels stay inline"). It never pops a modal and never
// navigates away, so the collector watches the press count tick down on the same
// object he is acquiring. The ONLY modal on this page is the wallet/network picker.
//
// It renders the lifecycle and the funds/network notices:
//   funds/network: insufficient-funds (coral, plain, instructive) and wrong-network
//                  (coral, a single fix action that OPENS the centered network modal).
//   lifecycle:     approve  -> "Confirm in your wallet" (dimmed-marigold pending)
//                  pending  -> "Pressing your edition" / "Claiming pressing 044",
//                              the tx hash shown the instant it exists (OnChainFact)
//                  success  -> the teal-verified mark prints last, the verdict-style
//                              line in Display at AAA, the acquired token shown, the
//                              perks unlocked, two next steps
//                  failed   -> honest, plain, recoverable: "Try again"
//
// MOTION CONTRACT (.portfolio-factory/motion-plan.md §5, §6.1): this lays the named
// markup Phase 4.5 attaches to without restructuring:
//   data-motion="tx-status-arc"      the inline status region the lifecycle advances in
//   data-tx-phase="approve|pending|success|failed"  the branch the Framer ping reads
//   data-motion="success-stamp"      the teal verdict mark that "prints last"
// It renders the correct STILL end-state for every phase (reduced-motion safe).
//
// "use client" only because OnChainFact (copy) is a client component used within; the
// state is owned by the parent console and passed as props. No em dashes.

"use client";

import * as React from "react";
import Link from "next/link";
import {
  Loader2,
  TriangleAlert,
  ArrowLeftRight,
  RotateCcw,
  Check,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { OnChainFact } from "@/components/OnChainFact";
import type { TxPhase, WalletScenario, DropMode } from "./drop-machine";
import { formatEth, formatUsd } from "./drop-format";

export interface TransactionStatusProps {
  connected: boolean;
  scenario: WalletScenario;
  mode: DropMode;
  txPhase: TxPhase;
  /** The tx hash, present from pending onward. */
  txHash: string | null;
  priceEth: number;
  quantity: number;
  /** The padded edition acquired / claimed, e.g. "044". */
  editionLabel: string;
  runSize: number;
  /** The exact token id acquired on success, e.g. 1187. */
  acquiredTokenId: number;
  contractAddress: string;
  /** The perks this edition unlocks (short labels). */
  perkLabels: string[];
  explorerHref?: string;
  txExplorerHref?: string;
  marketplaceHref?: string;
  /** Open the centered network-switch modal (the wrong-network fix action). */
  onSwitchNetwork: () => void;
  /** Reset to idle (Try again, after a failure). */
  onTryAgain: () => void;
}

// ---------------------------------------------------------------------------
// A small inline notice shell, coral (danger) or marigold-dim (pending).
// ---------------------------------------------------------------------------

function Notice({
  tone,
  icon,
  word,
  children,
}: {
  tone: "danger" | "pending";
  icon: React.ReactNode;
  word: string;
  children: React.ReactNode;
}) {
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      data-tone={tone}
      className={cn(
        "flex items-start gap-3 rounded-[var(--r-sm)] border p-[var(--space-md)]",
        tone === "danger"
          ? "border-[var(--ink-coral)] bg-[color-mix(in_oklch,var(--ink-coral)_12%,transparent)]"
          : "border-[var(--ink-marigold-dim)] bg-[color-mix(in_oklch,var(--ink-marigold-dim)_12%,transparent)]",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 flex-none",
          tone === "danger" ? "text-[var(--ink-coral)]" : "text-[var(--ink-marigold-dim)]",
        )}
      >
        {icon}
      </span>
      <div className="flex flex-col gap-1">
        <p
          className={cn(
            "font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
            tone === "danger" ? "text-[var(--ink-coral)]" : "text-[var(--ink-marigold-dim)]",
          )}
        >
          {word}
        </p>
        <div className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-hi)]">
          {children}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// The component
// ---------------------------------------------------------------------------

export function TransactionStatus(props: TransactionStatusProps) {
  const {
    connected,
    scenario,
    mode,
    txPhase,
    txHash,
    priceEth,
    quantity,
    editionLabel,
    runSize,
    acquiredTokenId,
    contractAddress,
    perkLabels,
    explorerHref,
    txExplorerHref,
    marketplaceHref,
    onSwitchNetwork,
    onTryAgain,
  } = props;

  const totalEth = priceEth * quantity;

  // ---- Funds / network notices (only when idle; a live tx supersedes them). ----
  const showFundsNotice =
    connected && txPhase === "idle" && scenario === "insufficient-funds";
  const showNetworkNotice =
    connected && txPhase === "idle" && scenario === "wrong-network";

  // The success/pending verbs read differently for mint vs claim.
  const pendingVerb =
    mode === "claim" ? `Claiming pressing ${editionLabel}.` : "Pressing your edition.";

  return (
    <div
      data-motion="tx-status-arc"
      data-tx-phase={txPhase}
      className="flex flex-col gap-[var(--space-md)]"
    >
      {/* Insufficient funds: coral, plain, instructive (what + why + how to fix). */}
      {showFundsNotice && (
        <Notice
          tone="danger"
          icon={<TriangleAlert className="size-5" />}
          word="Not enough to cover it"
        >
          This wallet does not have enough to cover {formatEth(totalEth)} (
          {formatUsd(totalEth)}) plus network fees. Add funds, or switch to a wallet that
          has them.
        </Notice>
      )}

      {/* Wrong network: coral, a single fix that OPENS the centered network modal. */}
      {showNetworkNotice && (
        <Notice
          tone="danger"
          icon={<TriangleAlert className="size-5" />}
          word="Wrong network"
        >
          <p>This edition lives on Polygon. Switch your wallet network to continue.</p>
          <div className="mt-2">
            <Button variant="coral" size="sm" onClick={onSwitchNetwork} className="btn-ink">
              <ArrowLeftRight className="size-4" aria-hidden="true" />
              Switch to Polygon
            </Button>
          </div>
        </Notice>
      )}

      {/* APPROVE: the wallet prompt. Dimmed-marigold pending treatment, not disabled. */}
      {txPhase === "approve" && (
        <Notice
          tone="pending"
          icon={<Loader2 className="size-5 animate-spin" />}
          word="Confirm in your wallet"
        >
          Open your wallet and confirm the transaction. Nothing is charged until you do.
        </Notice>
      )}

      {/* PENDING: tx submitted. The hash shows the instant it exists, copyable. */}
      {txPhase === "pending" && (
        <Notice
          tone="pending"
          icon={<Loader2 className="size-5 animate-spin" />}
          word={mode === "claim" ? "Claiming your copy" : "Pressing your edition"}
        >
          <p>{pendingVerb} The tonearm is down. This settles in a moment.</p>
          {txHash && (
            <div className="mt-2">
              <OnChainFact
                label="Transaction"
                value={txHash}
                kind="tx-hash"
                href={txExplorerHref}
              />
            </div>
          )}
        </Notice>
      )}

      {/* SUCCESS: the signature moment. Teal mark prints last; verdict-style line. */}
      {txPhase === "success" && (
        <div
          data-verdict="genuine"
          className={cn(
            "flex flex-col gap-[var(--space-md)] rounded-[var(--r-md)] border p-[var(--space-lg)]",
            "border-[color-mix(in_oklch,var(--teal-verified)_55%,var(--border-hairline))]",
            "bg-[color-mix(in_oklch,var(--teal-verified)_8%,transparent)]",
          )}
        >
          <div className="flex items-start gap-3">
            {/* The teal verified mark: prints last (Phase 4.5 stamps it in). */}
            <span
              data-motion="success-stamp"
              data-verdict-state="genuine"
              aria-hidden="true"
              className={cn(
                "grid size-11 flex-none place-items-center rounded-[var(--r-full)]",
                "bg-[var(--teal-verified)] text-[var(--ground)]",
                "shadow-[var(--shadow-resting-jacket)]",
              )}
            >
              <Check className="size-6" strokeWidth={2.5} />
            </span>
            <div className="flex flex-col gap-1">
              <p className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)] text-[var(--teal-verified)]">
                Confirmed
              </p>
              {/* The verdict-style line in Display at Text High (AAA). */}
              <p
                aria-live="polite"
                className="font-[family-name:var(--font-display)] text-[length:var(--fs-headline)] font-bold leading-[var(--lh-headline)] tracking-[var(--ls-headline)] text-[var(--text-hi)]"
              >
                Pressing {editionLabel} of {runSize} is yours.
              </p>
              <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
                The dub-plate cut and the alternate take are yours to claim.
              </p>
            </div>
          </div>

          {/* The acquired token, as on-chain facts. */}
          <div className="flex flex-wrap gap-2">
            <OnChainFact
              label="Token id"
              value={`#${acquiredTokenId}`}
              kind="token-id"
              truncate={false}
              href={explorerHref}
            />
            {txHash && (
              <OnChainFact
                label="Transaction"
                value={txHash}
                kind="tx-hash"
                href={txExplorerHref}
              />
            )}
            <OnChainFact
              label="Contract"
              value={contractAddress}
              kind="address"
              href={explorerHref}
            />
          </div>

          {/* The perks now unlocked: short scannable lines, not prose, not cards. */}
          {perkLabels.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <p className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)] text-[var(--text-low)]">
                Unlocked now
              </p>
              <ul className="flex flex-col gap-1">
                {perkLabels.map((label) => (
                  <li
                    key={label}
                    className="flex items-baseline gap-2 font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-hi)]"
                  >
                    <Check
                      className="mt-1 size-3.5 flex-none text-[var(--teal-verified)]"
                      aria-hidden="true"
                    />
                    {label}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Two clear next steps. */}
          <div className="flex flex-wrap items-center gap-[var(--space-sm)]">
            <Button render={<Link href="/collector" />} className="btn-ink">
              See it in My Pressings
            </Button>
            {marketplaceHref && (
              <a
                href={marketplaceHref}
                target="_blank"
                rel="noopener noreferrer"
                className="underline-draw inline-flex items-center gap-1 font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-mid)] hover:text-[var(--text-hi)]"
              >
                View on the marketplace
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      )}

      {/* FAILED: honest, plain, recoverable. NOT alarming theater. */}
      {txPhase === "failed" && (
        <Notice
          tone="danger"
          icon={<TriangleAlert className="size-5" />}
          word="It did not go through"
        >
          <p>
            The transaction did not go through. Nothing was charged and no edition was
            minted. Try again, or check your wallet.
          </p>
          {txHash && (
            <div className="mt-2">
              <OnChainFact
                label="Transaction"
                value={txHash}
                kind="tx-hash"
                href={txExplorerHref}
              />
            </div>
          )}
          <div className="mt-3">
            <Button variant="ghost" size="sm" onClick={onTryAgain} className="btn-ghost">
              <RotateCcw className="size-4" aria-hidden="true" />
              Try again
            </Button>
          </div>
        </Notice>
      )}
    </div>
  );
}

export default TransactionStatus;
