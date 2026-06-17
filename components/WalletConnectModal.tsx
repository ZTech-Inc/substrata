"use client";

// components/WalletConnectModal.tsx
//
// WalletConnectModal: the wallet / network picker, built as a TRUE CENTERED MODAL.
//
// This is a confirmed fidelity ruling (client-decisions §8; DESIGN.md §4/§5; the
// drop + collector briefs §7): it MUST be a centered modal, never an anchored
// popover that clips under the header. It is built on the toolbox dialog.tsx
// (Base UI Dialog), which already provides the centered Popup, the warm scrim
// backdrop, the focus trap, Escape-to-close, click-outside-to-close, and the
// mobile bottom-sheet, restyled to the brand (Surface Two, --r-md, Modal Lift
// shadow, no glassmorphism, no glow).
//
// States (drop brief §6 "Wallet-picker modal states", collector brief §6):
//   idle           the list of wallet connect options
//   connecting     the chosen option shows a dimmed-marigold pending row
//   connect-failed an in-voice retry line; the modal stays open, page untouched
//   wrong-network  -> switch-network: a single "Switch to Polygon" action with
//                  its own pending / failed states
//
// The connect/switch flow is MOCKED (no real web3 lib): the lifecycle is simulated
// and timed to feel mechanical. The host page owns the resulting connected/network
// state; this component reports outcomes via callbacks and reflects the phase it is
// told to show (controlled) or drives a local mock flow when asked to.
//
// Prop-driven; consumes no seed data.

import * as React from "react";
import { Wallet, Loader2, TriangleAlert, ArrowLeftRight } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Public state machine
// ---------------------------------------------------------------------------

export type WalletPhase =
  | "idle" // the list of wallets
  | "connecting" // a chosen wallet is connecting
  | "connect-failed" // the connect was rejected / failed
  | "wrong-network" // connected, but on the wrong chain
  | "switching" // switching the network
  | "switch-failed"; // the network switch failed

export interface WalletOption {
  id: string;
  /** Plain name, e.g. "MetaMask", "Coinbase Wallet", "Rainbow", "WalletConnect". */
  name: string;
  /** A one-line plain descriptor, e.g. "Browser extension". */
  hint?: string;
}

export interface WalletConnectModalProps {
  /** Whether the modal is open (controlled). */
  open: boolean;
  /** Open-state change handler (Escape / click-outside / close button route here). */
  onOpenChange: (open: boolean) => void;
  /**
   * Called when a wallet connects successfully. The host decides what "connected"
   * means and updates the page; the modal does not hold the connection.
   */
  onConnect: (walletId: string) => void;
  /**
   * The phase to display. When omitted, the modal drives its OWN mocked lifecycle
   * (idle -> connecting -> success|failed), which is the common case for the demo.
   * Pass a phase to drive it from the host (e.g. force "wrong-network").
   */
  phase?: WalletPhase;
  /** The wallet options to list. A small plain set; defaults provided. */
  wallets?: WalletOption[];
  /** The network this edition lives on (for the wrong-network / switch copy). */
  networkName?: string;
  /** Called when the user confirms the network switch (after a successful mock switch). */
  onSwitchNetwork?: () => void;
  /**
   * Mock timing knobs (ms). The flow is simulated; these tune how mechanical it
   * feels. Set `failConnect` / `failSwitch` to force the failure branches in a demo.
   */
  mock?: {
    connectMs?: number;
    switchMs?: number;
    failConnect?: boolean;
    failSwitch?: boolean;
  };
  className?: string;
}

const DEFAULT_WALLETS: WalletOption[] = [
  { id: "metamask", name: "MetaMask", hint: "Browser extension" },
  { id: "coinbase", name: "Coinbase Wallet", hint: "Extension or mobile" },
  { id: "rainbow", name: "Rainbow", hint: "Mobile wallet" },
  { id: "walletconnect", name: "WalletConnect", hint: "Scan to connect" },
];

export function WalletConnectModal({
  open,
  onOpenChange,
  onConnect,
  phase: controlledPhase,
  wallets = DEFAULT_WALLETS,
  networkName = "Polygon",
  onSwitchNetwork,
  mock,
  className,
}: WalletConnectModalProps) {
  // When the host supplies a phase, we are controlled. Otherwise we drive a local
  // mocked lifecycle so the demo flow works end to end with no web3 library.
  const isControlled = controlledPhase !== undefined;
  const [localPhase, setLocalPhase] = React.useState<WalletPhase>("idle");
  const phase = isControlled ? controlledPhase : localPhase;

  const [pendingWalletId, setPendingWalletId] = React.useState<string | null>(null);
  const flowTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearFlowTimer = React.useCallback(() => {
    if (flowTimer.current) {
      clearTimeout(flowTimer.current);
      flowTimer.current = null;
    }
  }, []);

  // Reset transient flow state on close, then forward to the host. The parent owns
  // `open`, so routing every close through this handler keeps a reopen clean without
  // a prop-to-state syncing effect.
  const handleOpenChange = React.useCallback(
    (next: boolean) => {
      if (!next) {
        clearFlowTimer();
        setLocalPhase("idle");
        setPendingWalletId(null);
      }
      onOpenChange(next);
    },
    [onOpenChange, clearFlowTimer],
  );

  // Clear any pending timer on unmount.
  React.useEffect(() => clearFlowTimer, [clearFlowTimer]);

  // Mocked connect lifecycle (only when uncontrolled).
  const startConnect = React.useCallback(
    (walletId: string) => {
      setPendingWalletId(walletId);
      if (isControlled) {
        // Controlled: just report intent; the host advances the phase.
        onConnect(walletId);
        return;
      }
      setLocalPhase("connecting");
      clearFlowTimer();
      flowTimer.current = setTimeout(() => {
        if (mock?.failConnect) {
          setLocalPhase("connect-failed");
        } else {
          onConnect(walletId);
          // Close on success: the host now shows the connected console inline.
          handleOpenChange(false);
        }
      }, mock?.connectMs ?? 1100);
    },
    [isControlled, onConnect, handleOpenChange, clearFlowTimer, mock],
  );

  // Mocked network switch lifecycle.
  const startSwitch = React.useCallback(() => {
    if (isControlled) {
      onSwitchNetwork?.();
      return;
    }
    setLocalPhase("switching");
    clearFlowTimer();
    flowTimer.current = setTimeout(() => {
      if (mock?.failSwitch) {
        setLocalPhase("switch-failed");
      } else {
        onSwitchNetwork?.();
        handleOpenChange(false);
      }
    }, mock?.switchMs ?? 1000);
  }, [isControlled, onSwitchNetwork, handleOpenChange, clearFlowTimer, mock]);

  const retryConnect = React.useCallback(() => {
    if (pendingWalletId) startConnect(pendingWalletId);
    else setLocalPhase("idle");
  }, [pendingWalletId, startConnect]);

  const isNetworkFlow =
    phase === "wrong-network" || phase === "switching" || phase === "switch-failed";

  const pendingWalletName =
    wallets.find((w) => w.id === pendingWalletId)?.name ?? "that wallet";

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className={cn("sm:max-w-md", className)}
        aria-describedby="wallet-modal-desc"
      >
        <DialogHeader>
          <DialogTitle>
            {isNetworkFlow ? `Switch to ${networkName}` : "Connect a wallet"}
          </DialogTitle>
          <DialogDescription id="wallet-modal-desc">
            {isNetworkFlow
              ? `This edition lives on ${networkName}. Switch your wallet's network to continue.`
              : "Connecting is how you act, not how you look. Pick a wallet to mint or claim your numbered edition."}
          </DialogDescription>
        </DialogHeader>

        {/* ----------------------------------------------------------------
            NETWORK-SWITCH branch (wrong-network -> switch-network).
           ---------------------------------------------------------------- */}
        {isNetworkFlow ? (
          <div className="flex flex-col gap-4">
            <div
              className={cn(
                "flex items-start gap-3 rounded-[var(--r-sm)] p-3",
                "border border-[var(--ink-coral)]",
                "bg-[color-mix(in_oklch,var(--ink-coral)_12%,transparent)]",
              )}
            >
              <TriangleAlert
                className="mt-0.5 size-5 flex-none text-[var(--ink-coral)]"
                aria-hidden="true"
              />
              <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-hi)]">
                Your wallet is on the wrong network for this edition.
              </p>
            </div>

            {phase === "switch-failed" && (
              <p
                role="alert"
                className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--ink-coral)]"
              >
                The network did not switch. Try again, or switch it manually in your
                wallet.
              </p>
            )}

            <Button
              variant="ink"
              onClick={startSwitch}
              disabled={phase === "switching"}
              aria-busy={phase === "switching"}
              className="w-full"
            >
              {phase === "switching" ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Switching to {networkName}
                </>
              ) : (
                <>
                  <ArrowLeftRight className="size-4" aria-hidden="true" />
                  {phase === "switch-failed" ? "Try again" : `Switch to ${networkName}`}
                </>
              )}
            </Button>
          </div>
        ) : (
          /* ----------------------------------------------------------------
             WALLET-PICKER branch (idle / connecting / connect-failed).
            ---------------------------------------------------------------- */
          <div className="flex flex-col gap-3">
            {phase === "connect-failed" && (
              <p
                role="alert"
                className={cn(
                  "rounded-[var(--r-sm)] p-3",
                  "border border-[var(--ink-coral)]",
                  "bg-[color-mix(in_oklch,var(--ink-coral)_12%,transparent)]",
                  "font-[family-name:var(--font-body)] text-[length:var(--fs-body)]",
                  "leading-[var(--lh-body)] text-[var(--text-hi)]",
                )}
              >
                That did not connect. Try again, or pick a different wallet.
              </p>
            )}

            <ul className="flex list-none flex-col gap-2 p-0" role="list">
              {wallets.map((w) => {
                const isPending = phase === "connecting" && pendingWalletId === w.id;
                const othersDisabled = phase === "connecting" && !isPending;
                return (
                  <li key={w.id}>
                    <button
                      type="button"
                      onClick={() => startConnect(w.id)}
                      disabled={othersDisabled}
                      aria-busy={isPending}
                      data-pending={isPending || undefined}
                      className={cn(
                        // .press-weight: the universal weighty press + focus ring.
                        "press-weight flex w-full items-center gap-3 rounded-[var(--r-sm)]",
                        "border border-[var(--border-hairline)] bg-[var(--surface-1)]",
                        "px-4 py-3 text-left",
                        "transition-[border-color,background-color] duration-[var(--duration-base)]",
                        "[transition-timing-function:var(--ease-tonearm)]",
                        "hover:border-[var(--ink-marigold)]",
                        "disabled:cursor-not-allowed disabled:opacity-60",
                        // The connecting row takes the dimmed-marigold pending treatment
                        // (distinct from disabled), per the brief.
                        isPending && "border-[var(--ink-marigold-dim)]",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "grid size-9 flex-none place-items-center rounded-[var(--r-xs)]",
                          "bg-[var(--surface-2)] text-[var(--ink-marigold)]",
                          isPending && "text-[var(--ink-marigold-dim)]",
                        )}
                      >
                        {isPending ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <Wallet className="size-4" />
                        )}
                      </span>
                      <span className="flex flex-col">
                        <span className="font-[family-name:var(--font-display)] text-[length:var(--fs-title)] font-bold leading-[var(--lh-title)] text-[var(--text-hi)]">
                          {w.name}
                        </span>
                        <span className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-tight text-[var(--text-mid)]">
                          {isPending ? "Confirm in your wallet" : w.hint}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            {phase === "connect-failed" && (
              <Button variant="ghost" onClick={retryConnect} className="w-full">
                Try {pendingWalletName} again
              </Button>
            )}

            {/* A polite live region announces the connecting / failed phase to AT. */}
            <span aria-live="polite" className="sr-only">
              {phase === "connecting"
                ? `Connecting ${pendingWalletName}`
                : phase === "connect-failed"
                  ? "Wallet did not connect"
                  : ""}
            </span>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default WalletConnectModal;
