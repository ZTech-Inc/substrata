import * as React from "react";
import { cn } from "@/lib/utils";

/*
  PaperCard: the warm-paper card surface for admin panels.

  Distinct from the public components/ui/card.tsx (which defaults to the dim
  espresso stock). PaperCard is the admin data canvas's panel: it carries the
  `.paper` scope so its contents read ink-on-warm-paper (#EDE3CF ground,
  #2B211B text, #C9BBA0 ink hairline, the near-flat Paper Card shadow) while the
  surrounding AdminShell stays warm-dim. This is "ink on a shop ledger card,"
  never clinical white SaaS (client-decisions item 3 + 9c).

  Tokens only (no magic numbers): --paper ground via the .paper scope,
  --border-hairline (resolves to --border-paper inside .paper),
  --shadow-paper-card, --r-md corners. Soft-square jacket corner, never pill.

  The `tone` prop supports the in-brand semantic panel variants the sub-surfaces
  need without leaving the paper stock:
    - "default": the plain warm-paper panel.
    - "alert":   the flagged-cluster callout treatment (a real full coral border
                 + a warm coral-tinted paper fill, NOT a side-stripe, which is
                 banned). The one loud panel; color is never the only signal, so
                 callers still lead with an explicit word + mark inside.
    - "quiet":   a calmer recessed panel for reassurance/no-cluster/empty lines.

  Props are standard card props (everything spreads through to the div) plus the
  optional `tone`, `inset` (padding), and `as` (render element) controls. The
  `.paper` scope can be disabled with `scope={false}` when a parent canvas has
  already established the paper stock and a nested re-scope would be redundant.
*/

type PaperCardTone = "default" | "alert" | "quiet";
type PaperCardInset = "none" | "sm" | "default" | "lg";

interface PaperCardProps extends React.ComponentProps<"div"> {
  /** Visual treatment on the paper stock. Default is the plain warm panel. */
  tone?: PaperCardTone;
  /** Internal padding. Tables usually pass "none" and pad their own cells. */
  inset?: PaperCardInset;
  /**
   * Whether to apply the `.paper` stock scope. Leave true (default) for a
   * top-level admin panel; pass false for a panel already inside a paper canvas.
   */
  scope?: boolean;
  /** Render a different element (e.g. "section", "article") while keeping styles. */
  as?: "div" | "section" | "article" | "aside";
}

const insetMap: Record<PaperCardInset, string> = {
  none: "",
  sm: "p-[var(--space-sm)]",
  default: "p-[var(--space-lg)]",
  lg: "p-[var(--space-xl)]",
};

function PaperCard({
  className,
  tone = "default",
  inset = "default",
  scope = true,
  as = "div",
  children,
  ...props
}: PaperCardProps) {
  const Tag = as;

  return (
    <Tag
      data-slot="paper-card"
      data-tone={tone}
      className={cn(
        // Establish the paper stock so everything inside reads ink-on-paper.
        scope && "paper",
        // Base structure + soft-square jacket corner.
        "relative rounded-[var(--r-md)]",
        // Ground + text come from the paper scope tokens.
        "bg-[var(--ground)] text-[var(--text-hi)]",
        // Ink hairline (resolves to --border-paper #C9BBA0 inside .paper).
        "border border-[var(--border-hairline)]",
        // Near-flat warm Paper Card shadow.
        "shadow-[var(--shadow-paper-card)]",
        // Tone treatments (kept on the paper stock; the alert is a real full
        // border + warm coral-tinted fill, never a side-stripe).
        tone === "alert" &&
          "border-[var(--ink-coral)] bg-[color-mix(in_oklch,var(--ink-coral)_10%,var(--paper))]",
        tone === "quiet" &&
          "bg-[color-mix(in_oklch,var(--border-paper)_22%,var(--paper))] shadow-none",
        insetMap[inset],
        className
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}

/* --------------------------------------------------------------------------
   Composable subparts (optional; mirror the ui/card.tsx shape so the sub-surface
   craft runners can compose a PaperCard header/title/body/footer on the paper
   stock without re-deriving the type ramp). All reference token vars only.
   -------------------------------------------------------------------------- */

function PaperCardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="paper-card-header"
      className={cn(
        "flex flex-col gap-[var(--space-xs)]",
        // When PaperCard inset is "none", header pads itself; otherwise it
        // inherits the card padding. Callers control via className if needed.
        className
      )}
      {...props}
    />
  );
}

function PaperCardEyebrow({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="paper-card-eyebrow"
      className={cn(
        "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
        "font-semibold uppercase tracking-[var(--ls-label)]",
        "text-[var(--text-mid)]",
        className
      )}
      {...props}
    />
  );
}

function PaperCardTitle({ className, ...props }: React.ComponentProps<"h3">) {
  return (
    <h3
      data-slot="paper-card-title"
      className={cn(
        // Card titles on the paper stock are Spectral (Title), not display:
        // the data canvas reads as a printed statement, not a poster.
        "font-[family-name:var(--font-body)] text-[length:var(--fs-title)]",
        "font-semibold leading-[var(--lh-title)] text-[var(--text-hi)]",
        className
      )}
      {...props}
    />
  );
}

function PaperCardBody({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="paper-card-body"
      className={cn(
        "font-[family-name:var(--font-body)] text-[length:var(--fs-body)]",
        "leading-[var(--lh-body)] text-[var(--text-mid)]",
        className
      )}
      {...props}
    />
  );
}

function PaperCardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="paper-card-footer"
      className={cn(
        "flex items-center gap-[var(--space-sm)] border-t border-[var(--border-hairline)]",
        "pt-[var(--space-sm)]",
        className
      )}
      {...props}
    />
  );
}

export {
  PaperCard,
  PaperCardHeader,
  PaperCardEyebrow,
  PaperCardTitle,
  PaperCardBody,
  PaperCardFooter,
};
export type { PaperCardProps, PaperCardTone, PaperCardInset };
