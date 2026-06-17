"use client";

// components/OnChainFact.tsx
//
// OnChainFact: the single reusable monospace treatment for on-chain data.
// This is the ONLY place Spline Sans Mono (the data instrument) appears on the
// whole platform (DESIGN.md "The Mono-Is-On-Chain-Only Rule"; client-decisions
// §9d). Mono is forbidden for prices, supply, counts, dates, run sizes, rarity
// percentages, body copy, headings, labels, and any UI number, which are all set
// in Spectral with tabular figures.
//
// It renders an on-chain primitive (token id, tx hash, contract or wallet address,
// IPFS/Arweave URI, ERC-1155 token-standard identifier) as a Surface Two pill:
//   - Spline Sans Mono via --font-mono.
//   - Middle-ellipsis truncation for long values (addresses, hashes, CIDs), with
//     short values (token ids, the standard) shown in full.
//   - Copy-to-clipboard, applying .stamp-press, with a brief mechanical "Copied"
//     confirmation (the platform's recurring micro-signature; the celebratory
//     scale ping is added in Phase 4.5, this ships the correct static confirm).
//   - aria-label carries the FULL value (and the label) so assistive tech reads
//     the complete datum, not the truncated display.
//   - Optional href to the correct explorer / marketplace (opens in a new tab).
//
// Prop-driven and typed; consumes no seed data.

import * as React from "react";
import { Copy, Check, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

export type OnChainKind =
  | "token-id" // e.g. #1187 (shown in full)
  | "tx-hash" // e.g. 0x9f42...8ad1 (middle-truncated)
  | "address" // contract or wallet address (middle-truncated)
  | "uri" // ipfs://... or ar://... (middle-truncated)
  | "standard"; // ERC-1155 (shown in full, as a data identifier)

export interface OnChainFactProps {
  /** Plain human label, e.g. "Contract", "Token id", "Metadata", "Wallet". Set in the Label face, NOT mono. */
  label: string;
  /** The full on-chain value. This is what is copied and what the aria-label announces. */
  value: string;
  /** What kind of primitive this is; drives truncation and the explorer link affordance. */
  kind: OnChainKind;
  /** Optional explorer / marketplace URL (PolygonScan, OpenSea, Magic Eden). Opens in a new tab. */
  href?: string;
  /**
   * Characters to keep on each side when middle-truncating long values.
   * Default 6/4 (e.g. 0x6B17...A0c2). Token ids and the standard are never truncated.
   */
  truncate?: { lead?: number; tail?: number } | false;
  /** Hide the visible label (still announced via aria-label). For dense inline rows. */
  hideLabel?: boolean;
  className?: string;
}

const SHORT_KINDS: ReadonlySet<OnChainKind> = new Set(["token-id", "standard"]);

/** Middle-ellipsis truncation that preserves head and tail (so an address stays recognizable). */
function middleTruncate(value: string, lead: number, tail: number): string {
  if (value.length <= lead + tail + 1) return value;
  return `${value.slice(0, lead)}…${value.slice(value.length - tail)}`;
}

function displayValue(
  value: string,
  kind: OnChainKind,
  truncate: OnChainFactProps["truncate"],
): string {
  if (truncate === false || SHORT_KINDS.has(kind)) return value;
  const lead = truncate?.lead ?? 6;
  const tail = truncate?.tail ?? 4;
  return middleTruncate(value, lead, tail);
}

export function OnChainFact({
  label,
  value,
  kind,
  href,
  truncate,
  hideLabel = false,
  className,
}: OnChainFactProps) {
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const shown = displayValue(value, kind, truncate);

  const handleCopy = React.useCallback(async () => {
    try {
      if (
        typeof navigator !== "undefined" &&
        navigator.clipboard &&
        typeof navigator.clipboard.writeText === "function"
      ) {
        await navigator.clipboard.writeText(value);
      }
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      // The "Copied" confirmation holds briefly then settles back. Phase 4.5 adds
      // the scale-ping; the static confirm is correct and reduced-motion-safe.
      timer.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard can reject (permissions / insecure context). Stay silent and
      // unbroken; the value remains visible and selectable.
    }
  }, [value]);

  // The full value (with its label) is what assistive tech announces, never the
  // truncated display. A live region surfaces the "Copied" confirmation to AT.
  const copyLabel = copied ? `${label} copied` : `Copy ${label}: ${value}`;

  return (
    <span
      data-slot="onchain-fact"
      className={cn(
        "inline-flex items-center gap-2 align-middle",
        "rounded-[var(--r-xs)] bg-[var(--surface-2)]",
        "border border-[var(--border-hairline)]",
        "px-2 py-1",
        className,
      )}
    >
      {!hideLabel && (
        <span
          className={cn(
            // Label face (Big Shoulders Display), NOT mono. This is the label's word.
            "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
            "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
            "text-[var(--text-low)]",
          )}
        >
          {label}
        </span>
      )}

      {/* The value: the ONLY mono on the platform. Always title-attributed with the full value. */}
      <span
        className={cn(
          "font-[family-name:var(--font-mono)] text-[length:var(--fs-mono)]",
          "leading-[var(--lh-mono)] text-[var(--text-mid)]",
          "tabular-nums",
        )}
        title={value}
      >
        {shown}
      </span>

      {/* Optional explorer / marketplace link. The mark stays small; an invisible
          centered ::before extends the tap target to >=44px (WCAG 2.5.5) without
          changing the pill's visual height. */}
      {href && (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            "press-weight relative inline-flex items-center justify-center rounded-[var(--r-xs)]",
            "text-[var(--ink-marigold)] hover:text-[var(--text-hi)]",
            "transition-colors duration-[var(--duration-fast)]",
            "[transition-timing-function:var(--ease-tonearm)]",
            "before:absolute before:left-1/2 before:top-1/2 before:size-11",
            "before:-translate-x-1/2 before:-translate-y-1/2 before:content-['']",
          )}
          aria-label={`Open ${label} in the explorer (opens in a new tab)`}
        >
          <ExternalLink className="size-3.5" aria-hidden="true" />
        </a>
      )}

      {/* Copy affordance: applies .stamp-press; brief "Copied" confirmation. The
          icon stays small; an invisible centered ::before extends the tap target
          to >=44px without growing the pill. */}
      <button
        type="button"
        onClick={handleCopy}
        className={cn(
          "stamp-press relative inline-flex items-center justify-center gap-1",
          "rounded-[var(--r-xs)] px-1 py-0.5",
          "text-[var(--ink-marigold)]",
          copied && "text-[var(--teal-verified)]",
          "before:absolute before:left-1/2 before:top-1/2 before:size-11",
          "before:-translate-x-1/2 before:-translate-y-1/2 before:content-['']",
        )}
        aria-label={copyLabel}
        data-copied={copied || undefined}
      >
        {copied ? (
          <>
            <Check className="size-3.5" aria-hidden="true" />
            {/* The static "Copied" stamp label: a Label-face word, never mono. */}
            <span
              className={cn(
                "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
                "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
              )}
            >
              Copied
            </span>
          </>
        ) : (
          <Copy className="size-3.5" aria-hidden="true" />
        )}
      </button>

      {/* Copy confirmation for screen-reader users. The live region is rendered
          ONLY while "copied" is true (a populated role=status node announces on
          insert), so the component never ships a permanently-empty aria-live
          region. This keeps pages like the verify result down to the single
          authoritative live region (the verdict) instead of trailing empties. */}
      {copied && (
        <span role="status" aria-live="polite" className="sr-only">
          {`${label} copied to clipboard`}
        </span>
      )}
    </span>
  );
}

export default OnChainFact;
