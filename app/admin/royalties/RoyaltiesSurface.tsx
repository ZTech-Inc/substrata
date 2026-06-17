"use client";

// app/admin/royalties/RoyaltiesSurface.tsx
//
// The interactive royalty surface body (the AdminShell + paper canvas are
// inherited). It is laid out top to bottom as a printed royalty statement reads
// (briefs/admin-royalties.md §5):
//   1. The statement headline: the ONE number, total owed out right now, large
//      Spectral tabular figures with a USD companion + recipient count, a quiet
//      secondary "paid to date" stat, and the primary "Record a payout" action.
//   2. The per-pressing ledger: a pressing selector drives a recipient table
//      (RECIPIENT / ROLE / SHARE / EARNED / PAID / OWED). The rights-holder rows
//      (artist/estate) are visually foregrounded; the owed row carries weight and
//      a Pay affordance. Wallet addresses are quiet OnChainFact pills, never the
//      recipient's name.
//   3. The split editor: inline (an expanding panel, not a modal), a recipient
//      roster with editable shares, a live running total that must equal 100
//      percent, add/remove recipient, idle/dirty/saving/saved/error lifecycle.
//   4. Payout history: per pressing, an inline disclosure of dated payouts with
//      tx hashes via OnChainFact.
//   5. The pay-out action is gated behind a CENTERED modal confirm.
//
// Riso ink semantics (the brief): marigold = the label's own action; coral =
// destructive-confirm + the not-100 validation alarm; teal = a payout settled on
// chain (a "paid" pass, same teal-means-genuine semantic); marigold-dim =
// pending while recording. Inks are fills/accents only; every figure + word is a
// warm text token (the Inks-Are-Not-Text rule). No em dashes anywhere.

import * as React from "react";
import { Coins, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { OnChainFact } from "@/components/OnChainFact";
import { CountRoll } from "./CountRoll";
import { PressingSelector } from "./PressingSelector";
import { RecipientLedger } from "./RecipientLedger";
import { SplitEditor } from "./SplitEditor";
import { PayoutModal } from "./PayoutModal";
import { recordPayoutAction } from "./actions";
import {
  fmtEth,
  fmtUsd,
  USD_PER_ETH,
  type PressingRoyalty,
  type RoyaltyAggregate,
} from "./types";
import type { Payout, Recipient } from "@/lib/data/types";

interface RoyaltiesSurfaceProps {
  pressings: PressingRoyalty[];
  aggregate: RoyaltyAggregate;
  splitterContract: string;
}

/** A recipient with a payout pending for the confirm modal. */
interface PendingPayout {
  pressingId: string;
  pressingTitle: string;
  recipient: Recipient;
  amountEth: number;
}

export function RoyaltiesSurface({
  pressings,
  aggregate,
  splitterContract,
}: RoyaltiesSurfaceProps) {
  // ---- The inline split editor ----
  const [editingSplit, setEditingSplit] = React.useState(false);

  // ---- Selected pressing (URL-reflected so a view is shareable) ----
  // Honor ?pressing=<id> on first render (lazy initializer, no mount effect): a
  // shared link opens straight to that pressing, otherwise the first one leads.
  const [selectedId, setSelectedId] = React.useState<string>(() => {
    if (typeof window !== "undefined") {
      const fromUrl = new URLSearchParams(window.location.search).get("pressing");
      if (fromUrl && pressings.some((p) => p.pressingId === fromUrl)) return fromUrl;
    }
    return pressings[0]?.pressingId ?? "";
  });

  const selectPressing = React.useCallback((pressingId: string) => {
    setSelectedId(pressingId);
    setEditingSplit(false);
    // Reflect the selection in the URL so back/forward and sharing work.
    const url = new URL(window.location.href);
    url.searchParams.set("pressing", pressingId);
    window.history.replaceState(null, "", url.toString());
  }, []);

  // ---- Local payout state: which (pressing, recipient) figures have settled ----
  // A map of `${pressingId}:${recipientId}` -> the fresh payout that just landed,
  // so the ledger drops the owed figure to zero and the history shows the new tx.
  const [settledPayouts, setSettledPayouts] = React.useState<
    Record<string, Payout>
  >({});

  // ---- The pay-out confirm modal ----
  const [pending, setPending] = React.useState<PendingPayout | null>(null);

  const selected = pressings.find((p) => p.pressingId === selectedId) ?? pressings[0] ?? null;

  // A live, working aggregate so the headline number rolls down when a payout
  // settles (delight 2). We subtract every settled payout from the seeded total.
  const liveOwedEth = React.useMemo(() => {
    const settledSum = Object.values(settledPayouts).reduce((s, p) => s + p.amountEth, 0);
    return Math.max(0, round2(aggregate.totalOwedEth - settledSum));
  }, [aggregate.totalOwedEth, settledPayouts]);

  const livePaidEth = React.useMemo(() => {
    const settledSum = Object.values(settledPayouts).reduce((s, p) => s + p.amountEth, 0);
    return round2(aggregate.totalPaidToDateEth + settledSum);
  }, [aggregate.totalPaidToDateEth, settledPayouts]);

  const liveOwedRecipientCount = React.useMemo(() => {
    return Math.max(0, aggregate.owedRecipientCount - Object.keys(settledPayouts).length);
  }, [aggregate.owedRecipientCount, settledPayouts]);

  const isPaidUp = liveOwedEth <= 0;

  // The first owed recipient across all pressings, for the header's "Record a
  // payout" shortcut (it opens the confirm for the largest waiting balance).
  const firstOwed = React.useMemo(() => findFirstOwed(pressings, settledPayouts), [pressings, settledPayouts]);

  const openPayout = React.useCallback((p: PendingPayout) => setPending(p), []);

  const handleConfirmPayout = React.useCallback(
    async (p: PendingPayout) => {
      const result = await recordPayoutAction(p.pressingId, p.recipient.id, p.amountEth);
      if (!result.ok || !result.txHash) {
        return { ok: false as const, error: result.error };
      }
      const payout: Payout = {
        id: `payout-live-${p.pressingId}-${p.recipient.id}-${Date.now()}`,
        recipientId: p.recipient.id,
        pressingId: p.pressingId,
        pressingTitle: p.pressingTitle,
        amountEth: p.amountEth,
        amountUsd: Math.round(p.amountEth * USD_PER_ETH),
        paidAt: result.paidAt ?? new Date().toISOString(),
        txHash: result.txHash,
      };
      setSettledPayouts((prev) => ({
        ...prev,
        [`${p.pressingId}:${p.recipient.id}`]: payout,
      }));
      return { ok: true as const };
    },
    []
  );

  return (
    <div className="flex flex-col gap-[var(--space-xl)]">
      {/* ============================================================
          1. THE STATEMENT HEADLINE: the one number.
          ============================================================ */}
      <AdminPageHeader
        eyebrow="Royalties"
        stock="paper"
        tone={isPaidUp ? "calm" : "default"}
        headingId="royalties-heading"
        title="Earned and owed"
        bigNumber={
          <span className="inline-flex items-baseline gap-[0.4ch]">
            <CountRoll value={liveOwedEth} decimals={2} />
            <span className="text-[0.42em] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-mid)] font-[family-name:var(--font-display)]">
              ETH owed
            </span>
          </span>
        }
        qualifier={
          isPaidUp ? (
            <>Everyone is paid up. When a record resells, what is owed shows up here.</>
          ) : (
            <>
              About ${fmtUsd(liveOwedEth)}, to{" "}
              {liveOwedRecipientCount === 1 ? "1 recipient" : `${liveOwedRecipientCount} recipients`} across{" "}
              {aggregate.pressingCount} pressings, after last month&rsquo;s resales.
            </>
          )
        }
        secondary={
          <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)] [font-variant-numeric:tabular-nums_lining]">
            <span className="text-[var(--text-hi)] font-semibold">{fmtEth(livePaidEth)} ETH</span> paid out to
            artists and estates since launch, about ${fmtUsd(livePaidEth)}.
          </p>
        }
        action={
          firstOwed ? (
            <Button
              variant="ink"
              className="btn-ink"
              onClick={() =>
                openPayout({
                  pressingId: firstOwed.pressingId,
                  pressingTitle: firstOwed.pressingTitle,
                  recipient: firstOwed.recipient,
                  amountEth: firstOwed.amountEth,
                })
              }
            >
              <Coins className="size-4" aria-hidden="true" />
              Record a payout
            </Button>
          ) : (
            <Button variant="ink" disabled aria-disabled="true">
              <Coins className="size-4" aria-hidden="true" />
              Nothing to pay out
            </Button>
          )
        }
      />

      {/* ============================================================
          2. THE PER-PRESSING LEDGER + selector.
          ============================================================ */}
      {pressings.length === 0 ? (
        <EmptyNoData />
      ) : (
        <section
          aria-labelledby="ledger-heading"
          className="paper grid grid-cols-1 gap-[var(--space-lg)] lg:grid-cols-[260px_minmax(0,1fr)]"
        >
          <h2 id="ledger-heading" className="sr-only">
            Per-pressing royalty ledger
          </h2>

          {/* The pressing selector: a left rail on wide, a select on narrow. */}
          <PressingSelector
            pressings={pressings}
            selectedId={selected?.pressingId ?? ""}
            onSelect={selectPressing}
            settledPayouts={settledPayouts}
          />

          {/* The selected pressing's recipient ledger + its split editor + history. */}
          <div className="flex min-w-0 flex-col gap-[var(--space-lg)]">
            {selected ? (
              <RecipientLedger
                pressing={selected}
                settledPayouts={settledPayouts}
                editing={editingSplit}
                onEditSplit={() => setEditingSplit(true)}
                onPay={(recipient, amountEth) =>
                  openPayout({
                    pressingId: selected.pressingId,
                    pressingTitle: selected.title,
                    recipient,
                    amountEth,
                  })
                }
                editor={
                  <SplitEditor
                    pressing={selected}
                    onClose={() => setEditingSplit(false)}
                  />
                }
              />
            ) : null}
          </div>
        </section>
      )}

      {/* The royalty-splitter contract, surfaced ONCE for Devon (the handoff
          engineer), plainly labeled, as a quiet on-chain fact under the data. */}
      <footer className="paper flex flex-wrap items-center gap-x-[var(--space-md)] gap-y-[var(--space-sm)] border-t border-[var(--border-hairline)] pt-[var(--space-md)]">
        <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-mid)]">
          Every payout above is a real transaction on Polygon. The splitter contract that routes each resale
          royalty:
        </p>
        <OnChainFact
          label="Royalty contract"
          value={splitterContract}
          kind="address"
          href={`https://polygonscan.com/address/${splitterContract}`}
        />
      </footer>

      {/* ============================================================
          5. THE PAY-OUT CONFIRM MODAL (centered).
          ============================================================ */}
      <PayoutModal
        pending={pending}
        onOpenChange={(open) => {
          if (!open) setPending(null);
        }}
        onConfirm={handleConfirmPayout}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */

/** Empty state: no royalty data at all (defensive; the catalog always seeds
 *  splits). Acknowledge / value / action, never a dead grid. */
function EmptyNoData() {
  return (
    <div className="paper rounded-[var(--r-md)] border border-[var(--border-hairline)] bg-[color-mix(in_oklch,var(--border-paper)_22%,var(--paper))] p-[var(--space-xl)] text-center shadow-none">
      <Plus className="mx-auto mb-[var(--space-sm)] size-7 text-[var(--text-low)]" aria-hidden="true" />
      <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-title)] font-semibold text-[var(--text-hi)]">
        No pressings to show royalties for yet.
      </p>
      <p className="mx-auto mt-[var(--space-xs)] max-w-[52ch] font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
        Once you launch a pressing in Collections, its resale royalty split shows up here so the artist or estate
        earns when a record resells.
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** The rights-holder (non-label) recipient on the highest-owed pressing that has
 *  not yet been settled in this session. Drives the header's "Record a payout". */
function findFirstOwed(
  pressings: PressingRoyalty[],
  settled: Record<string, Payout>
): { pressingId: string; pressingTitle: string; recipient: Recipient; amountEth: number } | null {
  const owed = pressings
    .filter((pr) => pr.split.owedNowEth > 0)
    .sort((a, b) => b.split.owedNowEth - a.split.owedNowEth);
  for (const pr of owed) {
    // The owed money is the rights-holder's cut (the artist/estate); the label's
    // own cut on these pressings is already paid (owedNow is the estate balance).
    const recipient =
      pr.split.recipients.find((r) => r.role !== "label") ?? pr.split.recipients[0];
    if (!recipient) continue;
    if (settled[`${pr.pressingId}:${recipient.id}`]) continue;
    return {
      pressingId: pr.pressingId,
      pressingTitle: pr.title,
      recipient,
      amountEth: pr.split.owedNowEth,
    };
  }
  return null;
}
