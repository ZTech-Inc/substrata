import * as React from "react";
import { cn } from "@/lib/utils";

/*
  AdminPageHeader: the one-big-number pattern, reused at the top of every admin
  surface (briefs/admin.md §5b.1, and each sub-surface brief's summary band).

  The discipline: Naomi hates "the one number buried under twelve," so each
  surface leads with the SINGLE most important metric, rendered large in Spectral
  tabular figures (NOT mono, NOT an ink-as-text colour), with a short plain-
  language qualifier and an optional action. This is explicitly NOT the banned
  "big-gradient-number + three-stat-cards" SaaS template: it is one statement
  headline on the warm canvas.

  Props (the foundation contract):
    - title:     the surface title (Spectral Title weight).
    - bigNumber: the one number, large Spectral tabular figures. Accepts a node
                 so a surface can compose units inline (e.g. "0.84" + "ETH", or a
                 motion count-roll component) while keeping tabular alignment.
    - qualifier: the one-line plain read beneath the number ("3 scans we could
                 not verify, all near Houston, TX, since Tuesday").
    - action:    optional node, right-aligned (e.g. "New collection" / "Record a
                 payout" primary button).

  Optional extras the sub-surfaces need, all defaulted so the four-prop contract
  holds on its own:
    - eyebrow:   the Label-type eyebrow over the title ("OPERATOR HUB",
                 "COLLECTIONS"). Defaults to none.
    - tone:      "default" | "alarm" | "calm". Reinforces the read WITHOUT making
                 colour the only signal (the number stays a warm text token; tone
                 only shifts a small accent rule + the qualifier emphasis). Used
                 so a rising flagged count reads urgent and a paid-up "0.00 owed"
                 reads as a calm win, never an error.
    - secondary: optional quiet secondary stat node (royalties "total paid to
                 date"; the period breakdown row).
    - stock:     whether the header sits on the warm-dim shell (default) or is
                 itself scoped to the paper canvas ("paper"). The hub header sits
                 on the dim shell as a band; a sub-surface may render it inside a
                 paper canvas. Either way the big number is a warm text token.

  All values are content-driven and pure presentational; data arrives via props.
*/

type HeaderTone = "default" | "alarm" | "calm";

interface AdminPageHeaderProps {
  title: React.ReactNode;
  bigNumber: React.ReactNode;
  qualifier?: React.ReactNode;
  action?: React.ReactNode;
  eyebrow?: React.ReactNode;
  tone?: HeaderTone;
  secondary?: React.ReactNode;
  stock?: "dim" | "paper";
  className?: string;
  /** Optional id for the heading, e.g. to be the labelled region target. */
  headingId?: string;
}

function AdminPageHeader({
  title,
  bigNumber,
  qualifier,
  action,
  eyebrow,
  tone = "default",
  secondary,
  stock = "dim",
  className,
  headingId,
}: AdminPageHeaderProps) {
  return (
    <header
      data-slot="admin-page-header"
      data-tone={tone}
      className={cn(
        stock === "paper" && "paper",
        "flex flex-col gap-[var(--space-md)]",
        // A little breathing room above the dense data that follows.
        "pb-[var(--space-lg)]",
        className
      )}
    >
      <div className="flex flex-col gap-[var(--space-md)] sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-[var(--space-xs)]">
          {eyebrow ? (
            <p
              className={cn(
                "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
                "font-semibold uppercase tracking-[var(--ls-label)]",
                "text-[var(--text-mid)]"
              )}
            >
              {eyebrow}
            </p>
          ) : null}

          <h1
            id={headingId}
            className={cn(
              // Surface title: Spectral Title weight (not the poster display;
              // the data surfaces read as printed statements).
              "font-[family-name:var(--font-body)] text-[length:var(--fs-title)]",
              "font-semibold leading-[var(--lh-title)] text-[var(--text-hi)]"
            )}
          >
            {title}
          </h1>
        </div>

        {action ? <div className="flex-none">{action}</div> : null}
      </div>

      {/* The one big number: large Spectral tabular figures, a warm text token.
          An accent rule sits to its left so the eye lands here first; the rule
          shifts with tone (alarm = coral, calm = teal, default = marigold) as
          REINFORCEMENT only, never as the sole signal (the number + the word
          carry the meaning). */}
      <div className="flex items-stretch gap-[var(--space-md)]">
        <span
          aria-hidden="true"
          className={cn(
            "w-[3px] flex-none rounded-[var(--r-xs)] self-stretch",
            tone === "alarm" && "bg-[var(--ink-coral)]",
            tone === "calm" && "bg-[var(--teal-verified)]",
            tone === "default" && "bg-[var(--ink-marigold)]"
          )}
        />
        <div className="flex flex-col gap-[2px]">
          <div
            className={cn(
              "font-[family-name:var(--font-body)] font-semibold",
              // Genuinely large, tabular figures, lining numerals for alignment.
              "text-[clamp(2.25rem,5vw,3.5rem)] leading-[1.04] tracking-[-0.01em]",
              "[font-variant-numeric:tabular-nums_lining] text-[var(--text-hi)]"
            )}
          >
            {bigNumber}
          </div>

          {qualifier ? (
            <p
              className={cn(
                "font-[family-name:var(--font-body)] text-[length:var(--fs-body)]",
                "leading-[var(--lh-body)]",
                tone === "alarm" ? "text-[var(--text-hi)]" : "text-[var(--text-mid)]"
              )}
            >
              {qualifier}
            </p>
          ) : null}

          {secondary ? (
            <div className="mt-[var(--space-xs)] text-[var(--text-mid)]">{secondary}</div>
          ) : null}
        </div>
      </div>
    </header>
  );
}

export { AdminPageHeader };
export type { AdminPageHeaderProps, HeaderTone };
