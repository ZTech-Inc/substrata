// app/drop/[slug]/_components/drop-machine.ts
//
// The client-side state model for the mint and claim console. There is NO real web3
// library: the whole transaction lifecycle is MOCKED and timed to feel mechanical
// (the tonearm settling), against the seed data the server already resolved. The
// host page owns nothing on-chain; this hook simulates it.
//
// Two orthogonal axes, exactly as briefs/drop.md §6 frames them:
//   1. The WALLET SCENARIO: a fixed property of the connected wallet for the demo
//      (on the allowlist or not, funded or not, on the right network or not, already
//      owns the claim twin or not). Chosen when a wallet connects. The default is the
//      honest happy path (on the allowlist, funded, on Polygon); the other scenarios
//      are reachable so every Key State renders from realistic data.
//   2. The TX PHASE: the live lifecycle, idle -> approve -> pending -> success | failed.
//
// Plus the page-level connection (disconnected / connected) and the MODE (mint / claim).
//
// No em dashes anywhere.

import * as React from "react";

// ---------------------------------------------------------------------------
// Modes and scenarios
// ---------------------------------------------------------------------------

export type DropMode = "mint" | "claim";

/**
 * The eligibility + funds + network scenario the connected wallet represents.
 * This is the demo's stand-in for reading the chain: in production these would be
 * derived from the wallet address, the allowlist contract, the balance, and the
 * chain id. Here they are a chosen, internally consistent scenario.
 */
export type WalletScenario =
  | "eligible-allowlist" // on the presale allowlist, funded, right network (the default happy path)
  | "eligible-public" // public mint open, anyone can mint, funded, right network
  | "not-on-allowlist" // presale gated, this wallet is not on the list
  | "insufficient-funds" // eligible, but cannot cover price + fees
  | "wrong-network" // connected, but on the wrong chain
  | "already-owns"; // claim mode: this wallet already holds the tag's twin

export const WALLET_SCENARIOS: ReadonlyArray<{
  id: WalletScenario;
  /** Short plain label for the demo scenario control. */
  label: string;
}> = [
  { id: "eligible-allowlist", label: "On the allowlist" },
  { id: "eligible-public", label: "Public mint open" },
  { id: "not-on-allowlist", label: "Not on the allowlist" },
  { id: "insufficient-funds", label: "Insufficient funds" },
  { id: "wrong-network", label: "Wrong network" },
  { id: "already-owns", label: "Already owns this copy" },
];

/** The live transaction phase within the console (all inline; the modal is only connect/network). */
export type TxPhase = "idle" | "approve" | "pending" | "success" | "failed";

// ---------------------------------------------------------------------------
// Derived eligibility read (word + layout, never color alone)
// ---------------------------------------------------------------------------

/** Whether, for a given scenario, the primary mint/claim action can proceed. */
export function isActionable(scenario: WalletScenario, mode: DropMode): boolean {
  switch (scenario) {
    case "eligible-allowlist":
    case "eligible-public":
      return true;
    case "already-owns":
      // In claim mode, an already-owned twin offers no second claim. In mint mode the
      // "already owns" scenario does not gate minting another copy, so it is actionable.
      return mode === "mint";
    case "not-on-allowlist":
    case "insufficient-funds":
    case "wrong-network":
      return false;
  }
}

// ---------------------------------------------------------------------------
// The hook: a small mocked lifecycle controller.
// ---------------------------------------------------------------------------

export interface MintFlowConfig {
  /** Initial mode (mint default, or claim when a tag is present). */
  initialMode: DropMode;
  /** True when the drop is sold out; mint mode is then closed (claim may remain). */
  soldOut: boolean;
  /** Per-wallet presale quantity cap (mint mode). */
  maxQuantity: number;
  /** Mock timing knobs (ms): how long approve and pending feel before resolving. */
  approveMs?: number;
  pendingMs?: number;
  /** The token id this mint/claim will acquire on success (computed by the caller). */
  acquiredTokenId: number;
  /**
   * Force the next transaction to fail (the tx-failed branch), for the demo. When
   * false the happy path confirms. The console exposes a toggle for this.
   */
  failNext?: boolean;
}

export interface MintFlowState {
  connected: boolean;
  walletAddress: string | null;
  scenario: WalletScenario;
  mode: DropMode;
  quantity: number;
  txPhase: TxPhase;
  /** The tx hash, present from the instant the tx is submitted (pending) onward. */
  txHash: string | null;
  /** True once a success has ticked the supply down (so the readout stays ticked). */
  mintedThisSession: number;
}

export interface MintFlowApi extends MintFlowState {
  /** Open intent: the host opens the centered wallet modal; this records the connect result. */
  connect: (scenario: WalletScenario, address: string) => void;
  disconnect: () => void;
  setScenario: (scenario: WalletScenario) => void;
  setMode: (mode: DropMode) => void;
  setQuantity: (quantity: number) => void;
  /** Begin the mocked tx lifecycle (approve -> pending -> success | failed). */
  startTransaction: () => void;
  /** Return to idle from a failed/success state (Try again / mint another). */
  reset: () => void;
  /** Mark the network as switched (called after the network-switch modal resolves). */
  resolveNetwork: (scenario: WalletScenario) => void;
  /** Whether the primary action can proceed in the current state. */
  actionable: boolean;
  /** Whether minting is closed for this drop (sold out, mint mode). */
  mintClosed: boolean;
}

/** A plausible, deterministic-enough connected wallet address for the demo. */
export const DEMO_WALLET_ADDRESS = "0x6B17a4f2c9E33b0aD17Df0c2bB8c41A0c2A0c2A0";

/** A plausible Polygon tx hash for the mocked submission. */
function makeTxHash(tokenId: number): string {
  // Deterministic from the token id so the displayed hash is stable across renders,
  // shaped like a real 32-byte hash (the on-chain-fact pill truncates the middle).
  const body = (tokenId * 2654435761)
    .toString(16)
    .padStart(8, "0")
    .repeat(8)
    .slice(0, 64);
  return `0x${body}`;
}

export function useMintFlow(config: MintFlowConfig): MintFlowApi {
  const {
    initialMode,
    soldOut,
    maxQuantity,
    approveMs = 1200,
    pendingMs = 1700,
    acquiredTokenId,
    failNext = false,
  } = config;

  const [state, setState] = React.useState<MintFlowState>({
    connected: false,
    walletAddress: null,
    scenario: "eligible-allowlist",
    mode: initialMode,
    quantity: 1,
    txPhase: "idle",
    txHash: null,
    mintedThisSession: 0,
  });

  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const clearTimer = React.useCallback(() => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);
  React.useEffect(() => clearTimer, [clearTimer]);

  // failNext can change after mount (the demo toggle), so read it from a live ref at
  // transaction-resolve time rather than capturing it once in the closure. The ref is
  // synced in an effect (not during render) so it stays a render-pure component.
  const failNextRef = React.useRef(failNext);
  React.useEffect(() => {
    failNextRef.current = failNext;
  }, [failNext]);

  const connect = React.useCallback(
    (scenario: WalletScenario, address: string) => {
      setState((s) => ({
        ...s,
        connected: true,
        walletAddress: address,
        scenario,
        txPhase: "idle",
        txHash: null,
      }));
    },
    [],
  );

  const disconnect = React.useCallback(() => {
    clearTimer();
    setState((s) => ({
      ...s,
      connected: false,
      walletAddress: null,
      txPhase: "idle",
      txHash: null,
      mintedThisSession: 0,
    }));
  }, [clearTimer]);

  const setScenario = React.useCallback((scenario: WalletScenario) => {
    setState((s) => ({ ...s, scenario, txPhase: "idle", txHash: null }));
  }, []);

  const setMode = React.useCallback((mode: DropMode) => {
    setState((s) => ({
      ...s,
      mode,
      // Claim mode is exactly one numbered copy; mint mode keeps its chosen quantity.
      quantity: mode === "claim" ? 1 : s.quantity,
      txPhase: "idle",
      txHash: null,
    }));
  }, []);

  const setQuantity = React.useCallback((quantity: number) => {
    setState((s) => ({
      ...s,
      quantity: Math.max(1, Math.min(maxQuantity, quantity)),
    }));
  }, [maxQuantity]);

  const resolveNetwork = React.useCallback((scenario: WalletScenario) => {
    setState((s) => ({ ...s, scenario, txPhase: "idle", txHash: null }));
  }, []);

  const startTransaction = React.useCallback(() => {
    clearTimer();
    // approve (wallet prompt) -> pending (tx submitted, hash exists) -> success | failed.
    setState((s) => ({ ...s, txPhase: "approve", txHash: null }));
    timer.current = setTimeout(() => {
      setState((s) => ({
        ...s,
        txPhase: "pending",
        txHash: makeTxHash(acquiredTokenId),
      }));
      timer.current = setTimeout(() => {
        setState((s) => {
          if (failNextRef.current) {
            // tx-failed: nothing charged, supply unchanged, hash kept for tracing.
            return { ...s, txPhase: "failed" };
          }
          const minted = s.mode === "claim" ? 1 : s.quantity;
          return {
            ...s,
            txPhase: "success",
            mintedThisSession: s.mintedThisSession + minted,
          };
        });
      }, pendingMs);
    }, approveMs);
  }, [clearTimer, acquiredTokenId, approveMs, pendingMs]);

  const reset = React.useCallback(() => {
    clearTimer();
    setState((s) => ({ ...s, txPhase: "idle", txHash: null }));
  }, [clearTimer]);

  const actionable =
    state.connected &&
    !(soldOut && state.mode === "mint") &&
    isActionable(state.scenario, state.mode);

  const mintClosed = soldOut && state.mode === "mint";

  return {
    ...state,
    connect,
    disconnect,
    setScenario,
    setMode,
    setQuantity,
    startTransaction,
    reset,
    resolveNetwork,
    actionable,
    mintClosed,
  };
}
