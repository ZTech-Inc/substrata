import * as React from "react";
import {
  CheckCircle2,
  XCircle,
  Loader,
  Circle,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

/*
  StatusPill: the single platform status/result semantic, on the paper stock.

  The whole platform speaks one status language so a pass anywhere always means
  teal (client-decisions item 2 + 9b + 9c). This pill is reused across
  collections (metadata pinned / render-checks), verifications (genuine /
  already-claimed / could-not-verify), allowlists (airdrop sent / sending /
  failed), and royalties (paid). It is the admin echo of the public verify
  verdict marks.

  THE RULES THIS COMPONENT ENFORCES:
    - Color is never the only signal. Every pill carries an explicit word (the
      `label`) AND a distinct mark (a lucide icon per tone), so a red-green
      color-blind operator reads it instantly (DESIGN.md a11y "colorNeverAlone").
    - Four semantic tones, mapped from the platform palette:
        teal     = genuine / verified / passed / pinned / renders / sent / paid
        coral    = flagged / failed / danger / could-not-verify / pin-failed
        pending  = marigold-dim: in-progress / building / checking / sending /
                   claimed-dim (the dimmed marigold state, distinct from disabled)
        neutral  = draft / inactive: WARM-NEUTRAL, ink stripped, NOT pale ink
                   (a draft pill must never look like "marigold turned pale").
    - The inks are accents here, not running text: the pill word uses a warm,
      AA-clearing text token; the tone color lives in the mark + a low-alpha
      tint + a hairline, never as the sole carrier (the Inks-Are-Not-Text rule).
    - Soft-square corner (--r-xs), never a full-round pill-as-style.

  Props (per the foundation spec): `status`, `label`. Plus optional `size` and
  the ability to swap the icon (the verifications feed wants the same broken/
  halted mark family the public verdict uses; callers can pass a specific lucide
  icon while keeping the tone semantics and the word-beside-mark guarantee).
*/

type StatusTone = "teal" | "coral" | "pending" | "neutral";

/**
 * The platform's status vocabulary. Each concrete status word maps to one of the
 * four semantic tones. Callers pass the semantic vocabulary and get the right
 * tone + a sensible default mark; `label` carries the human word that shows.
 */
type StatusPillStatus =
  // teal: a pass anywhere on the platform
  | "passed"
  | "verified"
  | "genuine"
  | "pinned"
  | "renders"
  | "sent"
  | "paid"
  | "published"
  | "live"
  // coral: a fail / danger / cannot-verify
  | "failed"
  | "flagged"
  | "danger"
  // pending: marigold-dim in-progress, and the calm claimed register
  | "pending"
  | "building"
  | "checking"
  | "sending"
  | "claimed"
  // neutral: draft / inactive, warm-neutral, ink stripped
  | "draft"
  | "inactive";

const toneForStatus: Record<StatusPillStatus, StatusTone> = {
  passed: "teal",
  verified: "teal",
  genuine: "teal",
  pinned: "teal",
  renders: "teal",
  sent: "teal",
  paid: "teal",
  published: "teal",
  live: "teal",

  failed: "coral",
  flagged: "coral",
  danger: "coral",

  pending: "pending",
  building: "pending",
  checking: "pending",
  sending: "pending",
  claimed: "pending",

  draft: "neutral",
  inactive: "neutral",
};

/** Default mark per tone. The pending mark is the in-progress loader (settles,
 *  it does not spin under reduced motion; the surrounding motion layer governs
 *  any rotation). Callers may override via `icon` (e.g. a distinct broken mark
 *  on the verifications "could not verify" row). */
const iconForTone: Record<StatusTone, LucideIcon> = {
  teal: CheckCircle2,
  coral: XCircle,
  pending: Loader,
  neutral: Circle,
};

/* Tone -> classes. The word stays in a warm text token (AA on paper); the tone
   color is carried by the mark, a faint tint fill, and a hairline. Neutral is
   pointedly warm-grey-on-ground with the ink stripped, distinct from pending. */
const toneClasses: Record<StatusTone, { wrap: string; mark: string }> = {
  teal: {
    wrap: cn(
      "border-[color-mix(in_oklch,var(--teal-verified)_55%,transparent)]",
      "bg-[color-mix(in_oklch,var(--teal-verified)_14%,transparent)]",
      "text-[var(--text-hi)]"
    ),
    mark: "text-[var(--teal-verified)]",
  },
  coral: {
    wrap: cn(
      "border-[color-mix(in_oklch,var(--ink-coral)_55%,transparent)]",
      "bg-[color-mix(in_oklch,var(--ink-coral)_12%,transparent)]",
      "text-[var(--text-hi)]"
    ),
    mark: "text-[var(--ink-coral)]",
  },
  pending: {
    wrap: cn(
      "border-[color-mix(in_oklch,var(--ink-marigold-dim)_55%,transparent)]",
      "bg-[color-mix(in_oklch,var(--ink-marigold-dim)_12%,transparent)]",
      "text-[var(--text-hi)]"
    ),
    mark: "text-[var(--ink-marigold-dim)]",
  },
  // Draft / inactive: ink stripped to a warm neutral. Surface-toned fill,
  // hairline border, the mark in the low text token. Never pale marigold.
  neutral: {
    wrap: cn(
      "border-[var(--border-hairline)]",
      "bg-[color-mix(in_oklch,var(--text-low)_10%,transparent)]",
      "text-[var(--text-mid)]"
    ),
    mark: "text-[var(--text-low)]",
  },
};

interface StatusPillProps extends Omit<React.ComponentProps<"span">, "children"> {
  /** The semantic status word; selects the tone and the default mark. */
  status: StatusPillStatus;
  /** The human word shown beside the mark (e.g. "Pinned to IPFS", "Could not verify"). */
  label: string;
  /** Visual scale. "sm" is the in-table density; "default" for status panels. */
  size?: "sm" | "default";
  /** Override the default mark (keeps the tone + the word-beside-mark guarantee). */
  icon?: LucideIcon;
}

function StatusPill({
  status,
  label,
  size = "default",
  icon,
  className,
  ...props
}: StatusPillProps) {
  const tone = toneForStatus[status];
  const Icon = icon ?? iconForTone[tone];
  const styles = toneClasses[tone];

  return (
    <span
      data-slot="status-pill"
      data-tone={tone}
      data-status={status}
      className={cn(
        "inline-flex items-center gap-[6px] whitespace-nowrap align-middle",
        "rounded-[var(--r-xs)] border font-[family-name:var(--font-body)] font-semibold",
        size === "sm"
          ? "px-[6px] py-[1px] text-[0.8125rem] leading-[1.35]"
          : "px-[8px] py-[2px] text-[0.875rem] leading-[1.4]",
        styles.wrap,
        className
      )}
      {...props}
    >
      <Icon
        className={cn(size === "sm" ? "size-[13px]" : "size-[15px]", "shrink-0", styles.mark)}
        aria-hidden="true"
        strokeWidth={2.25}
      />
      <span>{label}</span>
    </span>
  );
}

export { StatusPill, toneForStatus };
export type { StatusPillProps, StatusPillStatus, StatusTone };
