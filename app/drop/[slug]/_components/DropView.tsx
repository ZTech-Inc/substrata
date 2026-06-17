// app/drop/[slug]/_components/DropView.tsx
//
// The mint and claim console: the one interactive client island on /drop/[slug].
// It composes the asymmetric "object leads, console structures" layout (briefs/drop.md
// §5) and owns the whole MOCKED transaction lifecycle (drop-machine.ts). There is no
// real web3 library; the flow is simulated and timed to feel mechanical.
//
// Layout (briefs/drop.md §5):
//   - The OBJECT leads (left on wide, top on narrow, the generous side): the live
//     generative cover in a jacket frame, the foil obi motif, the title in Display, the
//     artist, the one-line "what this is". This column does NOT move during the
//     lifecycle; it is the steady object being acquired. On success it shows the exact
//     numbered variant acquired.
//   - The CONSOLE structures (right on wide, bottom on narrow): mode selector, supply
//     readout, eligibility strip, quantity (mint) / tag reference (claim), the primary
//     action, the on-chain fine print, and the inline transaction status.
//
// The ONLY modal is the centered WalletConnectModal (wallet + network picker). Every
// other panel (eligibility, supply, quantity, status, confirmation) is INLINE.
//
// Disabled treatment: the primary action uses the Button `disabled` prop, which strips
// the ink to warm-grey-on-ground (DESIGN.md disabled: never pale marigold). Pending is
// the SEPARATE dimmed-marigold treatment carried in TransactionStatus, not disabled.
//
// No em dashes.

"use client";

import * as React from "react";
import Link from "next/link";
import { Wallet, Minus, Plus, Sparkles, ScanLine } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { OnChainFact } from "@/components/OnChainFact";
import { CoverTile } from "@/components/collection/CoverTile";
import {
  WalletConnectModal,
  type WalletPhase,
} from "@/components/WalletConnectModal";
import type { CoverVariant } from "@/lib/data/types";
import {
  useMintFlow,
  WALLET_SCENARIOS,
  DEMO_WALLET_ADDRESS,
  type DropMode,
  type WalletScenario,
} from "./drop-machine";
import { SupplyReadout } from "./SupplyReadout";
import { EligibilityStrip } from "./EligibilityStrip";
import { TransactionStatus } from "./TransactionStatus";
import { padEdition, totalCostSentence } from "./drop-format";

// ---------------------------------------------------------------------------
// Serializable props (the server page builds these from the adapter result).
// ---------------------------------------------------------------------------

export interface DropViewProps {
  pressingTitle: string;
  pressingArtist: string;
  /** e.g. "1971 reissue, gulf-coast soul. Lacquer cut from the original master." or "original pressing, second-line brass. Pressed from the first-generation lacquers." */
  releaseLine: string;
  runSize: number;
  /** Remaining from the seed (before any mint this session). */
  remaining: number;
  priceEth: number;
  soldOut: boolean;
  /** Human allowlist name. */
  allowlistName: string;
  /** Plain public-open date, e.g. "June 28". */
  publicOpenDate: string;
  /** Per-wallet presale cap (mint mode). */
  maxQuantity: number;
  contractAddress: string;
  tokenIdStart: number;
  tokenIdEnd: number;
  tokenStandard: string;
  metadataUri?: string;
  perkLabels: string[];
  explorerHref?: string;
  marketplaceHref?: string;
  /** The next-numbered variant to mint (the next available edition). */
  mintVariant: CoverVariant;
  /** The tag-bound variant to claim, present only when arriving with a tag. */
  claimVariant?: CoverVariant;
  /** The 1-based edition number the claim refers to (from the tag). */
  claimEditionNumber?: number;
  /** The 1-based edition number the next mint will acquire. */
  mintEditionNumber: number;
  /** Whether the page arrived carrying a tag (claim default). */
  hasTag: boolean;
}

function txExplorerFor(explorerBase: string | undefined, txHash: string): string | undefined {
  if (!explorerBase) return undefined;
  // The contract explorer base is an /address/... URL; swap to /tx/ for the hash.
  return explorerBase.replace(/\/address\/.*$/, `/tx/${txHash}`);
}

// ---------------------------------------------------------------------------
// Mode selector: a segmented control (mint / claim). Tab semantics; the active
// panel and indicator are wired for Phase 4.5 (data-motion). Inline, not a modal.
// ---------------------------------------------------------------------------

function ModeSelector({
  mode,
  onChange,
}: {
  mode: DropMode;
  onChange: (m: DropMode) => void;
}) {
  const modes: { id: DropMode; label: string; hint: string }[] = [
    { id: "mint", label: "Mint", hint: "Mint the next edition" },
    { id: "claim", label: "Claim", hint: "Claim a copy you own" },
  ];
  return (
    <div
      role="tablist"
      aria-label="Mint or claim"
      data-motion="mode-selector"
      className="grid w-full grid-cols-2 gap-1 rounded-[var(--r-sm)] border border-[var(--border-hairline)] bg-[var(--ground)] p-1"
    >
      {modes.map((m) => {
        const active = mode === m.id;
        return (
          <button
            key={m.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(m.id)}
            data-active={active || undefined}
            className={cn(
              "press-weight flex flex-col items-center gap-0.5 rounded-[var(--r-xs)] px-3 py-2",
              "transition-[background-color,color] duration-[var(--duration-base)] [transition-timing-function:var(--ease-tonearm)]",
              active
                ? "bg-[var(--ink-marigold)] text-[var(--ground)]"
                : "bg-transparent text-[var(--text-mid)] hover:text-[var(--text-hi)]",
            )}
          >
            <span className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)]">
              {m.label}
            </span>
            <span
              className={cn(
                "font-[family-name:var(--font-body)] text-[0.8125rem] leading-tight",
                active ? "text-[color-mix(in_oklch,var(--ground)_72%,transparent)]" : "text-[var(--text-low)]",
              )}
            >
              {m.hint}
            </span>
          </button>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Quantity stepper (mint mode). Inline. Tabular figures. Touch targets >= 44px.
// ---------------------------------------------------------------------------

function QuantityStepper({
  quantity,
  max,
  onChange,
  disabled,
}: {
  quantity: number;
  max: number;
  onChange: (q: number) => void;
  disabled: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span
          id="quantity-label"
          className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]"
        >
          Quantity
        </span>
        <span className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-low)]">
          Up to {max} per wallet during presale
        </span>
      </div>
      <div
        className="flex items-center gap-3"
        role="group"
        aria-labelledby="quantity-label"
      >
        <button
          type="button"
          onClick={() => onChange(quantity - 1)}
          disabled={disabled || quantity <= 1}
          aria-label="Decrease quantity"
          className={cn(
            "press-weight grid size-11 place-items-center rounded-[var(--r-sm)]",
            "border border-[var(--border-hairline)] bg-[var(--surface-1)] text-[var(--text-hi)]",
            "hover:border-[var(--ink-marigold)]",
            "disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:border-[var(--border-hairline)]",
          )}
        >
          <Minus className="size-4" aria-hidden="true" />
        </button>
        <output
          aria-live="polite"
          className="min-w-[2ch] text-center font-[family-name:var(--font-body)] text-[length:var(--fs-headline)] font-semibold tabular-nums text-[var(--text-hi)]"
        >
          {quantity}
        </output>
        <button
          type="button"
          onClick={() => onChange(quantity + 1)}
          disabled={disabled || quantity >= max}
          aria-label="Increase quantity"
          className={cn(
            "press-weight grid size-11 place-items-center rounded-[var(--r-sm)]",
            "border border-[var(--border-hairline)] bg-[var(--surface-1)] text-[var(--text-hi)]",
            "hover:border-[var(--ink-marigold)]",
            "disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:border-[var(--border-hairline)]",
          )}
        >
          <Plus className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// The console (right / bottom column).
// ---------------------------------------------------------------------------

export function DropView(props: DropViewProps) {
  const {
    pressingTitle,
    pressingArtist,
    releaseLine,
    runSize,
    remaining,
    priceEth,
    soldOut,
    allowlistName,
    publicOpenDate,
    maxQuantity,
    contractAddress,
    tokenIdStart,
    tokenIdEnd,
    tokenStandard,
    metadataUri,
    perkLabels,
    explorerHref,
    marketplaceHref,
    mintVariant,
    claimVariant,
    claimEditionNumber,
    mintEditionNumber,
    hasTag,
  } = props;

  const claimEnabled = Boolean(claimVariant && claimEditionNumber);

  // The token id the success state will report: the tag's twin in claim mode, the next
  // numbered edition in mint mode.
  const acquiredTokenId =
    claimEnabled && hasTag ? claimVariant!.tokenId : mintVariant.tokenId;

  // The demo "force the next tx to fail" toggle. The hook reads it live (via a ref) at
  // transaction-resolve time, so toggling it after connect works correctly.
  const [forceFail, setForceFail] = React.useState(false);

  const flow = useMintFlow({
    initialMode: hasTag && claimEnabled ? "claim" : "mint",
    soldOut,
    maxQuantity,
    acquiredTokenId,
    failNext: forceFail,
  });

  // Wallet modal state. The modal is the ONLY modal on this page.
  const [walletOpen, setWalletOpen] = React.useState(false);
  const [walletPhase, setWalletPhase] = React.useState<WalletPhase | undefined>(undefined);
  // The scenario the next connect will adopt (the demo scenario control picks this).
  const [pendingScenario, setPendingScenario] = React.useState<WalletScenario>(
    "eligible-allowlist",
  );

  const mode = flow.mode;
  const isClaim = mode === "claim";

  // Which variant the object column shows: the tag-bound twin in claim mode, else the
  // next-numbered mint variant. On success it is the acquired variant (same id).
  const shownVariant = isClaim && claimVariant ? claimVariant : mintVariant;
  const shownEditionNumber =
    isClaim && claimEditionNumber ? claimEditionNumber : mintEditionNumber;
  const shownEditionLabel = padEdition(shownEditionNumber, runSize);
  const acquiredEditionLabel = padEdition(
    isClaim && claimEditionNumber ? claimEditionNumber : mintEditionNumber,
    runSize,
  );

  // Claim mode reached WITHOUT a tag: claim binds to a specific numbered twin that
  // arrives via an NFC tap or obi QR. With no tag there is no bound copy to claim, so
  // claim mode offers the path to scan a sleeve (the verify -> claim spine) instead of
  // a bound action.
  const claimWithoutTag = isClaim && !claimEnabled;

  // The primary-action verb and enabled-ness.
  const txActive = flow.txPhase === "approve" || flow.txPhase === "pending";
  const onTerminal = flow.txPhase === "success" || flow.txPhase === "failed";

  // ---- The wallet connect handlers (drive the mocked connect lifecycle). ----
  const handleConnect = React.useCallback(
    (_walletId: string) => {
      flow.connect(pendingScenario, DEMO_WALLET_ADDRESS);
      // If the chosen scenario is wrong-network, surface it; the modal closes on a
      // normal connect and the inline notice then offers the network-switch modal.
      setWalletOpen(false);
    },
    [flow, pendingScenario],
  );

  const handleSwitchNetwork = React.useCallback(() => {
    // The network switch resolved in the modal: the wallet is now on Polygon and the
    // scenario falls back to the eligible-allowlist happy path.
    flow.resolveNetwork("eligible-allowlist");
    setWalletPhase(undefined);
    setWalletOpen(false);
  }, [flow]);

  const openNetworkModal = React.useCallback(() => {
    setWalletPhase("wrong-network");
    setWalletOpen(true);
  }, []);

  const handleWalletOpenChange = React.useCallback((open: boolean) => {
    setWalletOpen(open);
    if (!open) setWalletPhase(undefined);
  }, []);

  // When disconnected the primary button is the ENABLED connect CTA (it opens the
  // wallet modal). It only takes the disabled treatment once connected and the action
  // cannot proceed (not on the allowlist, insufficient funds, wrong network), or while
  // a transaction is mid-flight.
  const primaryDisabled = flow.connected && (!flow.actionable || txActive);

  const primaryLabel = (() => {
    if (!flow.connected) {
      return isClaim ? "Connect a wallet to claim your copy" : "Connect a wallet to mint";
    }
    if (isClaim) return `Claim pressing ${shownEditionLabel}`;
    return flow.quantity === 1 ? "Mint 1 edition" : `Mint ${flow.quantity} editions`;
  })();

  const onPrimary = () => {
    if (!flow.connected) {
      setWalletPhase(undefined);
      setWalletOpen(true);
      return;
    }
    flow.startTransaction();
  };

  // The mint button is replaced by the sold-out secondary path when minting is closed.
  const showSoldOutPath = flow.mintClosed;

  return (
    <div className="grid gap-[var(--space-xl)] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-start">
      {/* ====================================================================
          THE OBJECT (left / top). Steady; does not move during the lifecycle.
          ==================================================================== */}
      <div className="flex flex-col gap-[var(--space-lg)] lg:sticky lg:top-[calc(var(--space-xl)+var(--space-md))]">
        <div className="mx-auto w-full max-w-[min(92vw,520px)]">
          <div className="rounded-[var(--r-lg)] border border-[var(--border-hairline)] bg-[var(--ground)] p-[clamp(10px,1.6vw,16px)] shadow-[var(--shadow-resting-jacket)]">
            <div className="relative aspect-square w-full overflow-hidden rounded-[var(--r-md)] bg-[var(--ground-oxblood)]">
              <CoverTile
                key={shownVariant.seed}
                seed={shownVariant.seed}
                variant={shownVariant}
                theme="dim"
                size={520}
                idSuffix="drop-object"
                alt={`Generative riso cover for ${pressingTitle} by ${pressingArtist}, edition ${shownEditionLabel} of ${runSize}`}
              />
            </div>
          </div>
          {/* The foil-numbered obi line under the jacket (the numbered obi motif). */}
          <div className="mt-2.5 flex items-center justify-between gap-3 px-1">
            <span className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--ink-marigold)]">
              {isClaim ? "Your copy" : "Next available"}
            </span>
            <span className="font-[family-name:var(--font-body)] tabular-nums text-[length:var(--fs-body)] text-[var(--text-mid)]">
              Edition <span className="font-semibold text-[var(--text-hi)]">{shownEditionLabel}</span> of {runSize}
            </span>
          </div>
        </div>

        {/* Title, artist, the one-line what-this-is. */}
        <div className="flex flex-col gap-2">
          <p className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)] text-[var(--text-low)]">
            The drop on the press
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-[length:var(--fs-display)] font-extrabold leading-[var(--lh-display)] tracking-[var(--ls-display)] text-[var(--text-hi)]">
            {pressingTitle}
          </h1>
          <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-title)] leading-[var(--lh-title)] text-[var(--text-mid)]">
            {pressingArtist}
          </p>
          <p className="max-w-[52ch] font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
            {releaseLine}
          </p>
        </div>
      </div>

      {/* ====================================================================
          THE CONSOLE (right / bottom). Inline panel, never a modal.
          ==================================================================== */}
      <div
        className={cn(
          "flex flex-col gap-[var(--space-lg)] rounded-[var(--r-md)] border border-[var(--border-hairline)]",
          "bg-[var(--surface-1)] p-[var(--space-lg)] shadow-[var(--shadow-resting-jacket)]",
        )}
      >
        {/* The mint / claim mode selector. */}
        <ModeSelector mode={mode} onChange={flow.setMode} />

        {flow.connected && flow.walletAddress ? (
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <span className="inline-flex items-center gap-1.5 font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-mid)]">
              <Wallet className="size-4 text-[var(--ink-marigold)]" aria-hidden="true" />
              Connected
            </span>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <OnChainFact
                label="Wallet"
                value={flow.walletAddress}
                kind="address"
                href={explorerHref}
              />
              <button
                type="button"
                onClick={flow.disconnect}
                className="underline-draw font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-low)] hover:text-[var(--text-hi)]"
              >
                Disconnect
              </button>
            </div>
          </div>
        ) : null}

        {/* The supply readout: the honest read, before any action. */}
        <SupplyReadout
          runSize={runSize}
          remaining={Math.max(0, remaining - flow.mintedThisSession)}
          priceEth={priceEth}
          soldOut={soldOut}
        />

        {/* The eligibility / allowlist strip (inline, never a modal). */}
        <EligibilityStrip
          connected={flow.connected}
          scenario={flow.scenario}
          mode={mode}
          allowlistName={allowlistName}
          publicOpenDate={publicOpenDate}
          claimEdition={acquiredEditionLabel}
          runSize={runSize}
        />

        {/* Mint: the quantity stepper. Claim with a tag: the bound copy. Claim with no
            tag: the scan prompt (no quantity, no bound copy). */}
        {!showSoldOutPath && !onTerminal && (
          <>
            {isClaim ? (
              claimWithoutTag ? (
                <div className="flex items-start gap-3 rounded-[var(--r-sm)] border border-[var(--border-hairline)] bg-[var(--ground)] p-[var(--space-md)]">
                  <ScanLine className="mt-0.5 size-5 flex-none text-[var(--ink-marigold)]" aria-hidden="true" />
                  <div className="flex flex-col gap-0.5">
                    <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-hi)]">
                      Claiming binds the exact numbered copy on your sleeve. Tap the chip
                      in the jacket or scan the obi QR to bring its number here.
                    </p>
                    <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-low)]">
                      No tag yet, so there is nothing to claim on this screen.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-3 rounded-[var(--r-sm)] border border-[var(--border-hairline)] bg-[var(--ground)] p-[var(--space-md)]">
                  <ScanLine className="mt-0.5 size-5 flex-none text-[var(--ink-marigold)]" aria-hidden="true" />
                  <div className="flex flex-col gap-0.5">
                    <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-hi)]">
                      Claiming pressing{" "}
                      <span className="font-semibold tabular-nums">{shownEditionLabel}</span>, the
                      exact copy tied to your sleeve.
                    </p>
                    <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-low)]">
                      One numbered copy, no quantity to choose.
                    </p>
                  </div>
                </div>
              )
            ) : (
              <QuantityStepper
                quantity={flow.quantity}
                max={maxQuantity}
                onChange={flow.setQuantity}
                disabled={!flow.connected || txActive}
              />
            )}
          </>
        )}

        {/* The primary action, or the sold-out secondary path. */}
        {showSoldOutPath ? (
          <div className="flex flex-col gap-[var(--space-sm)] rounded-[var(--r-sm)] border border-[var(--border-hairline)] bg-[var(--ground)] p-[var(--space-md)]">
            <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
              Every copy of this pressing is minted. You can still verify a physical copy,
              or find one on the secondary market.
            </p>
            <div className="flex flex-wrap items-center gap-[var(--space-sm)]">
              <Button render={<Link href="/verify" />} className="btn-ink">
                Verify a copy
              </Button>
              {marketplaceHref && (
                <a
                  href={marketplaceHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline-draw inline-flex items-center font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-mid)] hover:text-[var(--text-hi)]"
                >
                  Find one on the marketplace
                </a>
              )}
            </div>
            <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-low)]">
              Hold a physical copy? Switch to Claim to bind its digital twin.
            </p>
          </div>
        ) : claimWithoutTag ? (
          !onTerminal && (
            <div className="flex flex-col gap-[var(--space-sm)]">
              <Button render={<Link href="/verify" />} className="btn-ink w-full">
                <ScanLine className="size-4" aria-hidden="true" />
                Tap your sleeve to claim
              </Button>
              <p className="text-center font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-low)]">
                Or switch to Mint to mint a fresh edition.
              </p>
            </div>
          )
        ) : (
          !onTerminal && (
            <div className="flex flex-col gap-[var(--space-sm)]">
              <Button
                onClick={onPrimary}
                disabled={primaryDisabled}
                aria-disabled={primaryDisabled || undefined}
                aria-busy={txActive || undefined}
                className={cn("btn-ink w-full", !flow.connected && "gap-2")}
              >
                {!flow.connected && <Wallet className="size-4" aria-hidden="true" />}
                {primaryLabel}
              </Button>
              {flow.connected && flow.actionable && !isClaim && (
                <p className="text-center font-[family-name:var(--font-body)] text-[length:var(--fs-body)] tabular-nums text-[var(--text-low)]">
                  {totalCostSentence(priceEth, flow.quantity)}
                </p>
              )}
            </div>
          )
        )}

        {/* The inline transaction status (approve -> pending -> success | failed) and
            the funds / network notices. Never a modal, never a navigation. */}
        <TransactionStatus
          connected={flow.connected}
          scenario={flow.scenario}
          mode={mode}
          txPhase={flow.txPhase}
          txHash={flow.txHash}
          priceEth={priceEth}
          quantity={flow.quantity}
          editionLabel={acquiredEditionLabel}
          runSize={runSize}
          acquiredTokenId={acquiredTokenId}
          contractAddress={contractAddress}
          perkLabels={perkLabels}
          explorerHref={explorerHref}
          txExplorerHref={flow.txHash ? txExplorerFor(explorerHref, flow.txHash) : undefined}
          marketplaceHref={marketplaceHref}
          onSwitchNetwork={openNetworkModal}
          onTryAgain={flow.reset}
        />

        {/* After a terminal success, offer minting another (mint mode) without leaving. */}
        {flow.txPhase === "success" && !isClaim && !soldOut && (
          <button
            type="button"
            onClick={flow.reset}
            className="underline-draw self-start font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-mid)] hover:text-[var(--text-hi)]"
          >
            Mint another copy
          </button>
        )}

        {/* The on-chain fine print: contract, token-id range, standard, network. The
            only monospace on this surface, copyable, linking to PolygonScan. */}
        <div className="flex flex-col gap-2 border-t border-[var(--border-hairline)] pt-[var(--space-md)]">
          <p className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]">
            On chain
          </p>
          <div className="flex flex-wrap gap-2">
            <OnChainFact label="Contract" value={contractAddress} kind="address" href={explorerHref} />
            <OnChainFact
              label="Token ids"
              value={`#${tokenIdStart} to #${tokenIdEnd}`}
              kind="token-id"
              truncate={false}
            />
            <OnChainFact label="Standard" value={tokenStandard} kind="standard" />
            {metadataUri && (
              <OnChainFact label="Metadata" value={metadataUri} kind="uri" />
            )}
          </div>
          <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-low)]">
            This edition is an {tokenStandard} on Polygon.
          </p>
        </div>

        {/* A small, honest demo control so every wallet scenario is reachable without a
            real chain. This is mock plumbing, labeled as such; it is not chrome. */}
        <DemoControls
          connected={flow.connected}
          scenario={flow.scenario}
          onScenario={(s) => {
            setPendingScenario(s);
            if (flow.connected) flow.setScenario(s);
          }}
          forceFail={forceFail}
          onForceFail={setForceFail}
        />
      </div>

      {/* The centered wallet / network picker. THE ONLY MODAL on this page. */}
      <WalletConnectModal
        open={walletOpen}
        onOpenChange={handleWalletOpenChange}
        onConnect={handleConnect}
        onSwitchNetwork={handleSwitchNetwork}
        phase={walletPhase}
        networkName="Polygon"
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Demo controls: a clearly-labeled mock panel to exercise every Key State without a
// real wallet. The brief blesses plausible mock detail (Open Questions). It is plain,
// not hype, and visibly a developer aid, not a user affordance.
// ---------------------------------------------------------------------------

function DemoControls({
  connected,
  scenario,
  onScenario,
  forceFail,
  onForceFail,
}: {
  connected: boolean;
  scenario: WalletScenario;
  onScenario: (s: WalletScenario) => void;
  forceFail: boolean;
  onForceFail: (v: boolean) => void;
}) {
  return (
    <details className="rounded-[var(--r-sm)] border border-dashed border-[var(--border-hairline)] bg-[var(--ground)] p-[var(--space-md)]">
      <summary className="press-weight cursor-pointer list-none font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]">
        <Sparkles className="mr-1.5 inline size-3.5 text-[var(--ink-marigold)]" aria-hidden="true" />
        Try the states (mock)
      </summary>
      <div className="mt-3 flex flex-col gap-3">
        <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-low)]">
          No real wallet signs here. Pick a wallet scenario to see the eligibility, funds,
          and network states the way a real connection would resolve them.
        </p>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Wallet scenario">
          {WALLET_SCENARIOS.map((s) => {
            const active = connected && scenario === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onScenario(s.id)}
                aria-pressed={active}
                className={cn(
                  "chip-press rounded-[var(--r-xs)] border px-2.5 py-1",
                  "font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)]",
                  active
                    ? "border-[var(--ink-marigold)] bg-[var(--ink-marigold)] text-[var(--ground)]"
                    : "border-[var(--border-hairline)] text-[var(--text-mid)]",
                )}
              >
                {s.label}
              </button>
            );
          })}
        </div>
        <label className="flex items-center gap-2 font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-mid)]">
          <input
            type="checkbox"
            checked={forceFail}
            onChange={(e) => onForceFail(e.target.checked)}
            className="field-focus size-4 accent-[var(--ink-coral)]"
          />
          Make the next transaction fail
        </label>
      </div>
    </details>
  );
}

export default DropView;
