// app/drop/[slug]/_components/EligibilityStrip.tsx
//
// The inline eligibility / allowlist strip (briefs/drop.md §6 Eligibility states). It
// is NEVER a modal; it resolves inline in the console. Every state is reinforced by a
// WORD plus an ICON plus a distinct LAYOUT, never by color alone (PRODUCT.md a11y:
// "Verdict never relies on color alone"; the same discipline applies to eligibility).
//
//   eligible-allowlist : calm marigold-warm, "You are on the allowlist", action enabled
//   eligible-public    : "Public mint is open", action enabled
//   not-on-allowlist   : honest and un-frightening (NOT a red wall), action disabled,
//                        with a plain secondary path (join the list / set a reminder)
//   already-owns       : claim mode, the twin is already in the collection, link to /collector
//   disconnected       : an honest un-gated read; the console's primary action is "Connect..."
//
// Coral here is the danger semantic only where it belongs (it does NOT paint the
// not-on-allowlist case, which is informational, not an error). Insufficient-funds and
// wrong-network are funds/network notices and render in TransactionStatus, not here.
//
// Prop-driven presentational component. No em dashes.

import * as React from "react";
import Link from "next/link";
import {
  BadgeCheck,
  DoorOpen,
  ListChecks,
  Library,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { WalletScenario, DropMode } from "./drop-machine";

export interface EligibilityStripProps {
  connected: boolean;
  scenario: WalletScenario;
  mode: DropMode;
  /** Human allowlist name, e.g. "Soul Brothers reissue buyers and shop partners". */
  allowlistName: string;
  /** The presale price applies under the allowlist; the plain public-open date. */
  publicOpenDate: string;
  /** The padded edition number the claim twin refers to, e.g. "044". */
  claimEdition: string;
  runSize: number;
}

type Tone = "warm" | "neutral";

function Strip({
  tone,
  icon,
  word,
  children,
}: {
  tone: Tone;
  icon: React.ReactNode;
  word: string;
  children: React.ReactNode;
}) {
  return (
    <div
      role="status"
      className={cn(
        "flex items-start gap-3 rounded-[var(--r-sm)] border p-[var(--space-md)]",
        tone === "warm"
          ? "border-[color-mix(in_oklch,var(--ink-marigold)_45%,var(--border-hairline))] bg-[color-mix(in_oklch,var(--ink-marigold)_10%,transparent)]"
          : "border-[var(--border-hairline)] bg-[color-mix(in_oklch,var(--surface-2)_55%,transparent)]",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "mt-0.5 grid size-8 flex-none place-items-center rounded-[var(--r-xs)]",
          tone === "warm"
            ? "bg-[color-mix(in_oklch,var(--ink-marigold)_22%,transparent)] text-[var(--ink-marigold)]"
            : "bg-[var(--surface-2)] text-[var(--text-mid)]",
        )}
      >
        {icon}
      </span>
      <div className="flex flex-col gap-1">
        <p className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)] text-[var(--text-hi)]">
          {word}
        </p>
        <div className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
          {children}
        </div>
      </div>
    </div>
  );
}

export function EligibilityStrip({
  connected,
  scenario,
  mode,
  allowlistName,
  publicOpenDate,
  claimEdition,
  runSize,
}: EligibilityStripProps) {
  // Disconnected: an honest, un-gated read. Connecting is to act, not to see.
  if (!connected) {
    return (
      <Strip tone="neutral" icon={<Wallet className="size-4" />} word="Open to read">
        Everything about this pressing is here without a wallet. Connect one only when
        you are ready to {mode === "claim" ? "claim your copy" : "mint"}.
      </Strip>
    );
  }

  switch (scenario) {
    case "eligible-allowlist":
      return (
        <Strip tone="warm" icon={<BadgeCheck className="size-4" />} word="On the allowlist">
          You are on the allowlist for this pressing, as one of the {allowlistName}.
          Presale price applies.
        </Strip>
      );

    case "eligible-public":
      return (
        <Strip tone="warm" icon={<DoorOpen className="size-4" />} word="Public mint open">
          Public mint is open. Anyone can mint while copies remain.
        </Strip>
      );

    case "not-on-allowlist":
      // Honest and un-frightening, NOT an error-red wall. Action is disabled elsewhere;
      // here is the plain secondary path.
      return (
        <Strip tone="neutral" icon={<ListChecks className="size-4" />} word="Presale, by the list">
          <p>
            This pressing is in presale, open to past buyers and shop partners right
            now. Public mint opens {publicOpenDate}. We will hold your spot if you join
            the list.
          </p>
          <div className="mt-2 flex flex-wrap gap-x-[var(--space-md)] gap-y-1">
            <Link
              href="/pressings"
              className="underline-draw font-[family-name:var(--font-body)] text-[var(--text-hi)]"
            >
              Join the list
            </Link>
            <Link
              href="/pressings"
              className="underline-draw font-[family-name:var(--font-body)] text-[var(--text-hi)]"
            >
              Set a reminder for {publicOpenDate}
            </Link>
          </div>
        </Strip>
      );

    case "already-owns":
      if (mode === "claim") {
        return (
          <Strip tone="warm" icon={<Library className="size-4" />} word="Already in your collection">
            <p>
              Pressing {claimEdition} of {runSize} is already in your collection. There
              is nothing to claim twice.
            </p>
            <div className="mt-2">
              <Link
                href="/collector"
                className="underline-draw font-[family-name:var(--font-body)] text-[var(--text-hi)]"
              >
                See it in My Pressings
              </Link>
            </div>
          </Strip>
        );
      }
      // In mint mode the "already owns a copy" wallet can still mint another.
      return (
        <Strip tone="warm" icon={<BadgeCheck className="size-4" />} word="You already hold one">
          You already hold a copy of this pressing. You can mint another while copies
          remain.
        </Strip>
      );

    // insufficient-funds and wrong-network are funds/network notices; they render in
    // the TransactionStatus block under the action, not in this eligibility strip.
    case "insufficient-funds":
    case "wrong-network":
      return (
        <Strip tone="warm" icon={<BadgeCheck className="size-4" />} word="Eligible to mint">
          You are eligible for this pressing. One step is in the way, see the note under
          the button.
        </Strip>
      );
  }
}

export default EligibilityStrip;
