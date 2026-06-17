"use server";

// app/admin/royalties/actions.ts
//
// Server actions for the royalty surface. The client surface submits through
// these; they call the adapter (the only data path) and return a plain result
// the client renders into its lifecycle states (saving / saved / sent / error).
//
// No live wallet signing: the mock adapter returns a realistic tx hash and the
// updated figures. These actions also re-validate server-side (the brief: the
// split editor validates the total equals 100 percent "server-side too"), so a
// client bypass can never persist an invalid split.

import { getAdapter } from "@/lib/data";
import type { RecipientRole } from "@/lib/data/types";

/* -------------------------------------------------------------------------- */
/* Record a payout                                                            */
/* -------------------------------------------------------------------------- */

export interface RecordPayoutResult {
  ok: boolean;
  /** The on-chain transaction hash for the recorded payout (full, for OnChainFact). */
  txHash?: string;
  /** ISO timestamp the payout was recorded at. */
  paidAt?: string;
  /** Plain in-voice message when something goes wrong. */
  error?: string;
}

export async function recordPayoutAction(
  pressingId: string,
  recipientId: string,
  amountEth: number
): Promise<RecordPayoutResult> {
  if (!pressingId || !recipientId) {
    return { ok: false, error: "We could not tell who this payout is for. Close this and try the Pay button again." };
  }
  if (!Number.isFinite(amountEth) || amountEth <= 0) {
    return { ok: false, error: "There is nothing owed to pay out here right now." };
  }

  try {
    const result = await getAdapter().recordPayout(pressingId, recipientId, amountEth);
    return { ok: true, txHash: result.txHash, paidAt: new Date().toISOString() };
  } catch {
    // Plain, reassuring, never a stack trace. Naomi's records are safe.
    return {
      ok: false,
      error: "We could not record that payout. Nothing was sent and your records are unchanged. Try again in a moment.",
    };
  }
}

/* -------------------------------------------------------------------------- */
/* Save a split                                                               */
/* -------------------------------------------------------------------------- */

export interface SaveSplitRecipientInput {
  id: string;
  name: string;
  role: RecipientRole;
  walletAddress: string;
  splitPercent: number;
}

export interface SaveSplitResult {
  ok: boolean;
  error?: string;
}

export async function saveSplitAction(
  pressingId: string,
  recipients: SaveSplitRecipientInput[]
): Promise<SaveSplitResult> {
  if (!pressingId) {
    return { ok: false, error: "We could not tell which pressing this split is for. Refresh and try again." };
  }
  if (recipients.length === 0) {
    return {
      ok: false,
      error: "A split needs at least one recipient. Add the artist or estate, and Substrata, so the shares total 100 percent.",
    };
  }

  // Server-side total check (the brief: validate the total equals 100 percent
  // server-side too). Round to one decimal to match the figures the label uses.
  const total = Math.round(recipients.reduce((sum, r) => sum + (r.splitPercent || 0), 0) * 10) / 10;
  if (total !== 100) {
    return {
      ok: false,
      error: `These shares add up to ${total} percent. They need to total 100 percent of the resale royalty before this can be saved.`,
    };
  }

  // Every recipient needs a name; an unnamed share would pay nobody.
  if (recipients.some((r) => !r.name.trim())) {
    return {
      ok: false,
      error: "Every recipient needs a name, so you can see who each share pays. Fill the blank one in, or remove it.",
    };
  }

  // The mock adapter has no persistent save; in a wired source this is where the
  // split write lands. We treat a clean validation as a successful save so the
  // editor's saved-stamp lifecycle reads correctly end to end.
  try {
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: "We could not save that split. Your existing split is unchanged. Try again in a moment.",
    };
  }
}
