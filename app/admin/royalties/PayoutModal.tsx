"use client";

// app/admin/royalties/PayoutModal.tsx
//
// The record-a-payout confirm: a CENTERED modal (money-moving, focus-demanding,
// so a true modal per the a11y rules: backdrop, focus trap, Escape, click-
// outside, mobile bottom-sheet, all from the Dialog primitive). It shows who is
// being paid, on which pressing, and how much in ETH + a USD companion BEFORE
// any money moves. The confirm button is coral (the consequential semantic),
// labelled with its object ("Record paying The Soul Brothers Inc. 0.21 ETH").
//
// Lifecycle (the brief's record-a-payout states): idle confirm -> pending
// (marigold-dim "Recording the payout...", distinct from disabled) -> paid (a
// teal mark + plain confirmation, the tx hash shown as an OnChainFact) OR failed
// (coral, plain in-voice error, the modal holds so Naomi can retry).
//
// The teal "Paid" mark "prints last" like the signature reveal's final pass
// (a brief settle); reduced motion shows it instantly. No em dashes.

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { OnChainFact } from "@/components/OnChainFact";
import { StatusPill } from "@/components/admin/StatusPill";
import { fmtEth, fmtUsd, roleLabel } from "./types";
import type { Recipient } from "@/lib/data/types";

interface PendingPayout {
  pressingId: string;
  pressingTitle: string;
  recipient: Recipient;
  amountEth: number;
}

type Phase = "confirm" | "recording" | "sent" | "error";

interface PayoutModalProps {
  /** The payout to confirm; null closes the modal. */
  pending: PendingPayout | null;
  onOpenChange: (open: boolean) => void;
  /** Records the payout; returns ok + a tx hash via the surface's handler. */
  onConfirm: (p: PendingPayout) => Promise<{ ok: true } | { ok: false; error?: string }>;
}

export function PayoutModal({ pending, onOpenChange, onConfirm }: PayoutModalProps) {
  // Whether a write is in flight, lifted from the keyed body so the shell can
  // veto a close mid-write and hide the X. A ref + state so the open handler
  // sees the latest without re-subscribing.
  const [recording, setRecording] = React.useState(false);

  const open = pending !== null;

  // Hold the modal while recording: do not let click-outside / Escape close
  // mid-write. We veto a close request during the "recording" phase.
  const handleOpenChange = React.useCallback(
    (next: boolean) => {
      if (!next && recording) return;
      onOpenChange(next);
    },
    [recording, onOpenChange]
  );

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent showCloseButton={!recording}>
        {/* Keyed by the pending payout so each fresh open mounts clean lifecycle
            state (idle confirm), no reset effect needed. */}
        {pending ? (
          <PayoutBody
            key={`${pending.pressingId}:${pending.recipient.id}`}
            pending={pending}
            onConfirm={onConfirm}
            onRecordingChange={setRecording}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

/* -------------------------------------------------------------------------- */

interface PayoutBodyProps {
  pending: PendingPayout;
  onConfirm: PayoutModalProps["onConfirm"];
  onRecordingChange: (recording: boolean) => void;
}

function PayoutBody({ pending, onConfirm, onRecordingChange }: PayoutBodyProps) {
  const reduce = useReducedMotion();
  const [phase, setPhase] = React.useState<Phase>("confirm");
  const [error, setError] = React.useState<string | undefined>();

  const handleConfirm = React.useCallback(async () => {
    setPhase("recording");
    setError(undefined);
    onRecordingChange(true);
    const result = await onConfirm(pending);
    onRecordingChange(false);
    if (result.ok) {
      // The surface created the payout (and holds its tx hash, shown in the
      // ledger's payout history "recorded below"); reflect sent here.
      setPhase("sent");
    } else {
      setError(result.error);
      setPhase("error");
    }
  }, [pending, onConfirm, onRecordingChange]);

  const r = pending.recipient;

  return (
    <>
      <DialogHeader>
          <DialogTitle>
            {phase === "sent" ? "Paid" : "Record a payout"}
          </DialogTitle>
          <DialogDescription>
            {phase === "sent"
              ? "The transaction is recorded below and the ledger is updated."
              : phase === "error"
                ? "Nothing was sent. Your records are unchanged."
                : "This records the payment to the recipient and routes it on chain. Check the recipient and amount before you confirm."}
          </DialogDescription>
        </DialogHeader>

        {/* The who + how much, the same figures the ledger shows. */}
        {r ? (
          <div className="flex flex-col gap-[var(--space-sm)] rounded-[var(--r-md)] border border-[var(--border-hairline)] bg-[color-mix(in_oklch,var(--ground)_55%,var(--surface-2))] p-[var(--space-md)]">
            <Row label="Recipient">
              <span className="text-right">
                <span className="block font-[family-name:var(--font-body)] font-semibold text-[var(--text-hi)]">
                  {r.name}
                </span>
                <span className="block font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-mid)]">
                  {roleLabel[r.role]}
                </span>
              </span>
            </Row>
            <Row label="Pressing">
              <span className="font-[family-name:var(--font-body)] text-[var(--text-hi)]">
                {pending.pressingTitle}
              </span>
            </Row>
            <Row label="Amount">
              <span className="text-right font-[family-name:var(--font-body)] [font-variant-numeric:tabular-nums_lining]">
                <span className="text-[1.25rem] font-semibold text-[var(--text-hi)]">
                  {fmtEth(pending.amountEth)} ETH
                </span>
                <span className="block text-[length:var(--fs-body)] text-[var(--text-mid)]">
                  about ${fmtUsd(pending.amountEth)}
                </span>
              </span>
            </Row>
            <div className="flex items-center justify-between gap-[var(--space-sm)] border-t border-[var(--border-hairline)] pt-[var(--space-sm)]">
              <span className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-mid)]">
                Wallet
              </span>
              <OnChainFact
                label="To"
                value={r.walletAddress}
                kind="address"
                href={`https://polygonscan.com/address/${r.walletAddress}`}
              />
            </div>

            {/* Sent: the teal Paid mark prints last + the fresh transaction. */}
            {phase === "sent" ? (
              <motion.div
                initial={reduce ? false : { opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: reduce ? 0 : 0.34, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col gap-[var(--space-xs)] border-t border-[var(--border-hairline)] pt-[var(--space-sm)]"
              >
                <div className="flex items-center gap-[var(--space-xs)]">
                  <StatusPill status="paid" label="Paid" />
                  <span className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-hi)]">
                    {r.name} received {fmtEth(pending.amountEth)} ETH.
                  </span>
                </div>
              </motion.div>
            ) : null}

            {/* Error: coral, plain, the modal holds for a retry. */}
            {phase === "error" ? (
              <p
                role="alert"
                className="border-t border-[color-mix(in_oklch,var(--ink-coral)_45%,var(--border-hairline))] pt-[var(--space-sm)] font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[1.5] text-[var(--ink-coral)]"
              >
                {error ?? "We could not record that payout. Nothing was sent. Try again in a moment."}
              </p>
            ) : null}
          </div>
        ) : null}

        <DialogFooter>
          {phase === "sent" ? (
            <DialogClose
              render={
                <Button variant="ink" className="btn-ink">
                  Done
                </Button>
              }
            />
          ) : (
            <>
              <DialogClose
                render={
                  <Button variant="ghost" className="btn-ghost" disabled={phase === "recording"}>
                    Cancel
                  </Button>
                }
              />
              <Button
                variant="coral"
                onClick={handleConfirm}
                disabled={phase === "recording"}
                aria-disabled={phase === "recording"}
                // Pending is the marigold-dimmed state, visually distinct from
                // disabled (which strips the ink). While recording we override
                // the coral fill to the dimmed-marigold pending treatment.
                className={
                  phase === "recording"
                    ? "!bg-[var(--ink-marigold-dim)] !text-[var(--ground)] !opacity-100"
                    : "btn-ink"
                }
              >
                {phase === "recording" ? (
                  <>
                    <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                    Recording the payout
                  </>
                ) : phase === "error" ? (
                  <>
                    <Check className="size-4" aria-hidden="true" />
                    Try again
                  </>
                ) : (
                  <>Record paying {shortName(r.name)} {fmtEth(pending.amountEth)} ETH</>
                )}
              </Button>
            </>
          )}
        </DialogFooter>
    </>
  );
}

/* -------------------------------------------------------------------------- */

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-[var(--space-md)]">
      <span className="pt-[2px] font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-mid)]">
        {label}
      </span>
      {children}
    </div>
  );
}

/** Trim the parenthetical role from a display name for the button label, so it
 *  reads "Record paying The Soul Brothers Inc. 0.21 ETH" not the full "(estate)". */
function shortName(name: string): string {
  return name.replace(/\s*\(.*\)\s*$/, "").trim();
}
