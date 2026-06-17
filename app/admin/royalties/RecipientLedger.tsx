"use client";

// app/admin/royalties/RecipientLedger.tsx
//
// The per-pressing earned-vs-owed ledger: the body of the surface. For the
// selected pressing it shows
//   - a caption (the pressing, its resale royalty percent, and a one-line split
//     summary), with Edit split / View payouts controls;
//   - the recipient table (RECIPIENT / ROLE / SHARE / EARNED / PAID / OWED) where
//     owed-now = earned - paid, the rights-holder (artist/estate) rows are
//     visually foregrounded (the brand cares the artist's cut is legible and
//     prominent), and the owed row carries weight + a Pay affordance;
//   - the per-pressing clear state (all paid up) and the first-run state (no
//     split configured), each distinct;
//   - the inline split editor (passed in as `editor`), shown in place;
//   - the payout-history inline disclosure (grid-template-rows, never height).
//
// Money columns are Spectral tabular figures (NOT mono). Wallet addresses are
// quiet OnChainFact pills, never the recipient's display name. No em dashes.

import * as React from "react";
import { Pencil, ReceiptText, ChevronDown, Disc3 } from "lucide-react";
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { StatusPill } from "@/components/admin/StatusPill";
import { OnChainFact } from "@/components/OnChainFact";
import {
  fmtEth,
  fmtUsd,
  fmtDate,
  roleLabel,
  type PressingRoyalty,
} from "./types";
import type { Payout, Recipient } from "@/lib/data/types";

interface RecipientLedgerProps {
  pressing: PressingRoyalty;
  settledPayouts: Record<string, Payout>;
  editing: boolean;
  onEditSplit: () => void;
  onPay: (recipient: Recipient, amountEth: number) => void;
  /** The inline split editor, rendered in place when `editing` is true. */
  editor: React.ReactNode;
}

/** A recipient's owed-now, after subtracting any payout settled this session.
 *  The seed models the owed balance at the pressing level on the rights-holder's
 *  cut, so the FIRST rights-holder (artist/estate) row carries the owed figure
 *  and the label row reads clear (its cut is already paid). Attributing it to a
 *  single recipient keeps owed = earned - paid honest per row and never double-
 *  counts a multi-rights-holder pressing. */
function owedHolderId(pressing: PressingRoyalty): string | null {
  return pressing.split.recipients.find((r) => r.role !== "label")?.id ?? null;
}

function recipientOwed(
  pressing: PressingRoyalty,
  recipient: Recipient,
  settled: Record<string, Payout>
): number {
  if (recipient.id !== owedHolderId(pressing)) return 0;
  const base = pressing.split.owedNowEth;
  const s = settled[`${pressing.pressingId}:${recipient.id}`];
  const owed = s ? Math.max(0, base - s.amountEth) : base;
  return Math.round(owed * 100) / 100;
}

/** A recipient's paid-to-date, including any payout settled this session. */
function recipientPaid(
  pressing: PressingRoyalty,
  recipient: Recipient,
  settled: Record<string, Payout>
): number {
  // Base paid-to-date per recipient: the seed's per-recipient payouts.
  const base = pressing.split.payouts
    .filter((p) => p.recipientId === recipient.id)
    .reduce((s, p) => s + p.amountEth, 0);
  const live = settled[`${pressing.pressingId}:${recipient.id}`];
  return Math.round((base + (live ? live.amountEth : 0)) * 100) / 100;
}

/** A recipient's earned-this-period: paid-to-date plus what is still owed. Keeps
 *  owed = earned - paid exactly true for every row. */
function recipientEarned(
  pressing: PressingRoyalty,
  recipient: Recipient,
  settled: Record<string, Payout>
): number {
  return Math.round((recipientPaid(pressing, recipient, settled) + recipientOwed(pressing, recipient, settled)) * 100) / 100;
}

const isRightsHolder = (r: Recipient) => r.role !== "label";

export function RecipientLedger({
  pressing,
  settledPayouts,
  editing,
  onEditSplit,
  onPay,
  editor,
}: RecipientLedgerProps) {
  const [showHistory, setShowHistory] = React.useState(false);

  const recipients = pressing.split.recipients;
  const hasSplit = recipients.length > 0;
  const pressingOwed = recipients.reduce(
    (s, r) => s + recipientOwed(pressing, r, settledPayouts),
    0
  );

  // Payout history for this pressing: seeded payouts plus any settled this session,
  // newest first.
  const sessionPayouts = Object.values(settledPayouts).filter(
    (p) => p.pressingId === pressing.pressingId
  );
  const history = [...pressing.split.payouts, ...sessionPayouts].sort(
    (a, b) => new Date(b.paidAt).getTime() - new Date(a.paidAt).getTime()
  );

  // ---- The split summary line: "60% estate, 40% label" in plain terms. ----
  const splitSummary = recipients
    .map((r) => `${r.splitPercent}% ${roleLabel[r.role].toLowerCase()}`)
    .join(", ");

  /* ---- The table columns ---- */
  const columns: DataTableColumn<Recipient>[] = [
    {
      key: "recipient",
      header: "Recipient",
      priority: true,
      hideLabelOnCard: true,
      cell: (r) => (
        <span className="flex flex-col gap-[3px]">
          <span
            className={[
              "font-[family-name:var(--font-body)] leading-[1.3]",
              isRightsHolder(r)
                ? "font-semibold text-[var(--text-hi)]"
                : "text-[var(--text-mid)]",
            ].join(" ")}
          >
            {r.name}
          </span>
          <OnChainFact
            label="Wallet"
            value={r.walletAddress}
            kind="address"
            href={`https://polygonscan.com/address/${r.walletAddress}`}
            className="self-start"
          />
        </span>
      ),
    },
    {
      key: "role",
      header: "Role",
      cell: (r) => (
        <span className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-mid)]">
          {roleLabel[r.role]}
        </span>
      ),
    },
    {
      key: "share",
      header: "Share",
      numeric: true,
      sortable: true,
      sortValue: (r) => r.splitPercent,
      cell: (r) => <span>{r.splitPercent}%</span>,
    },
    {
      key: "earned",
      header: "Earned",
      numeric: true,
      sortable: true,
      sortValue: (r) => recipientEarned(pressing, r, settledPayouts),
      cell: (r) => <EthCell eth={recipientEarned(pressing, r, settledPayouts)} muted />,
    },
    {
      key: "paid",
      header: "Paid",
      numeric: true,
      sortable: true,
      sortValue: (r) => recipientPaid(pressing, r, settledPayouts),
      cell: (r) => <EthCell eth={recipientPaid(pressing, r, settledPayouts)} muted />,
    },
    {
      key: "owed",
      header: "Owed now",
      numeric: true,
      sortable: true,
      sortValue: (r) => recipientOwed(pressing, r, settledPayouts),
      cell: (r) => {
        const owed = recipientOwed(pressing, r, settledPayouts);
        const justPaid = Boolean(settledPayouts[`${pressing.pressingId}:${r.id}`]);
        if (owed > 0) {
          return (
            <span className="flex flex-col items-end gap-[6px]">
              <EthCell eth={owed} strong />
              <button
                type="button"
                onClick={() => onPay(r, owed)}
                className="btn-ink inline-flex items-center justify-center rounded-[var(--r-sm)] bg-[var(--ink-marigold)] px-[14px] py-[7px] font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--ground)]"
              >
                Pay
                <span className="sr-only"> {r.name} {fmtEth(owed)} ETH</span>
              </button>
            </span>
          );
        }
        // Cleared: a teal "Paid" mark when it settled this session; a quiet dash
        // otherwise (nothing owed, and never paid in this view).
        if (justPaid) {
          return (
            <span className="flex justify-end">
              <StatusPill status="paid" label="Paid" size="sm" />
            </span>
          );
        }
        return <EthCell eth={0} muted />;
      },
    },
  ];

  return (
    <div className="paper flex min-w-0 flex-col gap-[var(--space-md)]">
      {/* ---- Caption: the pressing + its resale royalty + split summary ---- */}
      <div className="flex flex-col gap-[var(--space-sm)] sm:flex-row sm:items-end sm:justify-between">
        <div className="flex min-w-0 flex-col gap-[2px]">
          <h3 className="font-[family-name:var(--font-body)] text-[length:var(--fs-title)] font-semibold leading-[var(--lh-title)] text-[var(--text-hi)]">
            {pressing.title}
          </h3>
          <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[1.45] text-[var(--text-mid)]">
            {pressing.artist}, {pressing.format}.{" "}
            {hasSplit ? (
              <>
                <span className="text-[var(--text-hi)] font-semibold [font-variant-numeric:tabular-nums_lining]">
                  {pressing.split.totalRoyaltyPercent}%
                </span>{" "}
                of every resale, split {splitSummary}.
              </>
            ) : (
              <>No resale royalty split set yet.</>
            )}
          </p>
        </div>

        {hasSplit ? (
          <div className="flex shrink-0 items-center gap-[var(--space-xs)]">
            <button
              type="button"
              onClick={onEditSplit}
              aria-expanded={editing}
              className="btn-ghost inline-flex items-center gap-[6px] rounded-[var(--r-sm)] border border-[var(--border-hairline)] px-[12px] py-[8px] font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-hi)]"
            >
              <Pencil className="size-[14px]" aria-hidden="true" />
              Edit split
            </button>
            {history.length > 0 ? (
              <button
                type="button"
                onClick={() => setShowHistory((s) => !s)}
                aria-expanded={showHistory}
                className="btn-ghost inline-flex items-center gap-[6px] rounded-[var(--r-sm)] border border-[var(--border-hairline)] px-[12px] py-[8px] font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-hi)]"
              >
                <ReceiptText className="size-[14px]" aria-hidden="true" />
                {history.length === 1 ? "1 payout" : `${history.length} payouts`}
                <ChevronDown
                  className={[
                    "size-[14px] transition-transform duration-[var(--duration-base)] [transition-timing-function:var(--ease-tonearm)]",
                    showHistory ? "rotate-180" : "",
                  ].join(" ")}
                  aria-hidden="true"
                />
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* ---- The ledger, the per-pressing clear state, or the first-run state ---- */}
      {!hasSplit ? (
        <FirstRunSplit onSetSplit={onEditSplit} />
      ) : (
        <>
          {/* The actionable banner when this pressing owes money, so the owed cut
              is impossible to miss above the table. */}
          {pressingOwed > 0 ? (
            <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[1.5] text-[var(--text-on-paper-mid)]">
              <span className="font-semibold text-[var(--text-hi)] [font-variant-numeric:tabular-nums_lining]">
                {fmtEth(pressingOwed)} ETH
              </span>{" "}
              is owed to the artist on this pressing, about ${fmtUsd(pressingOwed)}. Pay it out from the row below.
            </p>
          ) : (
            <PressingPaidUp />
          )}

          <DataTable
            rows={recipients}
            columns={columns}
            getRowKey={(r) => r.id}
            scopePaper={false}
            caption={`Royalty recipients for ${pressing.title}`}
            rowTone={(r) =>
              isRightsHolder(r) && recipientOwed(pressing, r, settledPayouts) > 0 ? "alert" : "default"
            }
          />
        </>
      )}

      {/* The inline split editor, rendered in place (NOT a modal). */}
      {editing ? <div className="pt-[var(--space-xs)]">{editor}</div> : null}

      {/* ---- Payout history inline disclosure (grid-template-rows) ---- */}
      {hasSplit && history.length > 0 ? (
        <div
          className="disclosure-panel"
          data-open={showHistory ? "true" : "false"}
          aria-hidden={!showHistory}
        >
          <div className="disclosure-inner">
            <PayoutHistory history={history} />
          </div>
        </div>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */

/** An ETH money figure: Spectral tabular figures, never mono. `strong` for the
 *  owed cut, `muted` for earned/paid context columns. */
function EthCell({ eth, strong, muted }: { eth: number; strong?: boolean; muted?: boolean }) {
  return (
    <span
      className={[
        "inline-flex items-baseline gap-[0.35ch] font-[family-name:var(--font-body)] [font-variant-numeric:tabular-nums_lining]",
        strong ? "text-[var(--text-hi)] font-semibold" : muted ? "text-[var(--text-mid)]" : "text-[var(--text-hi)]",
      ].join(" ")}
    >
      {fmtEth(eth)}
      <span className="text-[0.72em] uppercase tracking-[0.04em] text-[var(--text-low)]">ETH</span>
    </span>
  );
}

/** Per-pressing paid-up line (this pressing's recipients are all clear). */
function PressingPaidUp() {
  return (
    <p className="flex items-center gap-[var(--space-xs)] font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[1.5] text-[var(--text-on-paper-mid)]">
      <StatusPill status="paid" label="All paid up" size="sm" />
      <span>Every recipient on this pressing has been paid what they earned.</span>
    </p>
  );
}

/** First-run state: no split set for this brand-new pressing yet. Distinct from
 *  the paid-up empty so the two never blur. */
function FirstRunSplit({ onSetSplit }: { onSetSplit: () => void }) {
  return (
    <div className="rounded-[var(--r-md)] border border-dashed border-[var(--border-hairline)] bg-[color-mix(in_oklch,var(--border-paper)_18%,var(--paper))] p-[var(--space-lg)]">
      <div className="flex items-start gap-[var(--space-sm)]">
        <Disc3 className="mt-[2px] size-6 shrink-0 text-[var(--ink-marigold)]" aria-hidden="true" />
        <div className="flex flex-col gap-[var(--space-sm)]">
          <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[1.55] text-[var(--text-hi)]">
            No royalty split set for this pressing yet. Set how resale royalties divide between Substrata and the
            artist or estate, so the artist earns when a record resells.
          </p>
          <button
            type="button"
            onClick={onSetSplit}
            className="btn-ink inline-flex w-fit items-center justify-center rounded-[var(--r-sm)] bg-[var(--ink-marigold)] px-[20px] py-[11px] font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--ground)]"
          >
            Set the split
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

/** The payout history list: date, recipient/pressing, amount, and the tx hash as
 *  an OnChainFact pill linking to the Polygon explorer. The honest artifact
 *  behind every "paid". */
function PayoutHistory({ history }: { history: Payout[] }) {
  return (
    <div className="mt-[var(--space-sm)] rounded-[var(--r-md)] border border-[var(--border-hairline)] bg-[color-mix(in_oklch,var(--border-paper)_15%,var(--paper))] p-[var(--space-md)]">
      <p className="mb-[var(--space-sm)] font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-mid)]">
        Payout history
      </p>
      <ul className="m-0 flex list-none flex-col gap-0 p-0">
        {history.map((p, i) => (
          <li
            key={p.id}
            className={[
              "flex flex-col gap-[var(--space-xs)] py-[var(--space-sm)] sm:flex-row sm:items-center sm:justify-between",
              i > 0 ? "border-t border-[var(--border-hairline)]" : "",
            ].join(" ")}
          >
            <div className="flex min-w-0 flex-col gap-[1px]">
              <span className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] font-semibold text-[var(--text-hi)] [font-variant-numeric:tabular-nums_lining]">
                {fmtEth(p.amountEth)} ETH
                <span className="ml-[0.5ch] text-[length:var(--fs-body)] font-normal text-[var(--text-mid)]">
                  about ${p.amountUsd.toLocaleString("en-US")}
                </span>
              </span>
              <span className="font-[family-name:var(--font-body)] text-[0.875rem] text-[var(--text-mid)]">
                {fmtDate(p.paidAt)} &middot; {p.pressingTitle}
              </span>
            </div>
            <div className="shrink-0">
              <OnChainFact
                label="Tx"
                value={p.txHash}
                kind="tx-hash"
                href={`https://polygonscan.com/tx/${p.txHash}`}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
