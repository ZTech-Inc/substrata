"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { CloudOff, RotateCw } from "lucide-react";
import { cn } from "@/lib/utils";

/*
  PanelError: a single panel's in-voice error state (briefs/admin.md §6 Error).

  The rule: when one data panel fails, ONLY that panel shows an error (the rest
  of the hub is fine), with a plain in-voice message (what happened + reassurance
  + how to fix) and a retry. Coral is the error semantic, carried by the mark +
  a hairline, never as the running-text colour (the message word stays a warm AA
  text token). Never a stack trace, never "Error 500".

  Retry re-runs the server render via router.refresh() (the data is fetched in a
  server component; refreshing re-attempts the adapter call). This is a small
  client island so the panel can offer an interactive retry inside an otherwise
  server-rendered page.
*/

export interface PanelErrorProps {
  /** What we could not load, woven into the message ("this week's scans"). */
  what: string;
  className?: string;
}

export function PanelError({ what, className }: PanelErrorProps) {
  const router = useRouter();
  const [retrying, setRetrying] = React.useState(false);

  const handleRetry = React.useCallback(() => {
    setRetrying(true);
    router.refresh();
    // Clear the local pending flag shortly after; the refreshed tree replaces
    // this island if the fetch now succeeds.
    setTimeout(() => setRetrying(false), 1200);
  }, [router]);

  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-start gap-[var(--space-sm)] rounded-[var(--r-sm)]",
        "border border-[color-mix(in_oklch,var(--ink-coral)_45%,var(--border-paper))]",
        "bg-[color-mix(in_oklch,var(--ink-coral)_6%,var(--paper))] p-[var(--space-md)]",
        className
      )}
    >
      <span className="inline-flex items-center gap-[var(--space-xs)]">
        <CloudOff className="size-[18px] shrink-0 text-[var(--ink-coral)]" aria-hidden="true" strokeWidth={2.25} />
        <span className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] font-semibold text-[var(--text-hi)]">
          We could not pull {what} just now
        </span>
      </span>
      <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-on-paper-mid)]">
        The rest of the hub is fine. This one panel did not load. Try again.
      </p>
      <button
        type="button"
        onClick={handleRetry}
        className={cn(
          "press-weight inline-flex min-h-[44px] items-center gap-[6px] rounded-[var(--r-sm)]",
          "border border-[var(--border-hairline)] px-[var(--space-md)] py-[8px]",
          "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
          "font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-on-paper)]",
          "transition-colors duration-[var(--duration-base)] [transition-timing-function:var(--ease-tonearm)]",
          "hover:border-[var(--text-low)]"
        )}
        aria-busy={retrying || undefined}
      >
        <RotateCw
          className={cn("size-[15px]", retrying && "motion-safe:animate-spin")}
          aria-hidden="true"
          strokeWidth={2.25}
        />
        Try again
      </button>
    </div>
  );
}

export default PanelError;
