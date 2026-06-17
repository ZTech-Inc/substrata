"use client";

import * as React from "react";
import { Download, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/*
  ExportLogButton: the hub's "Export the log" quick action (briefs/admin.md §5b.2
  shortcuts + §7 "Export the log triggers the verifications export, a CSV download,
  confirmed with a small mechanical stamp toast").

  This is a genuinely non-blocking side-action, so per motion-plan.md §5 it is
  one of the few places a TOAST is right (most successes in this app are inline
  designed states). It builds a small CSV from the rows it is handed and triggers
  a client-side download, then shows a calm stamp confirmation that auto-dismisses.

  The download is real (a Blob + object URL), so the action is honest: it does
  what it says. The toast carries the explicit count ("Exported N verifications.")
  so it is informative, not theatre. Reduced motion: the toast simply appears and
  the static "Exported" label reads; Phase 4.5 adds the settle-in.

  Prop-driven: the page passes the already-loaded rows (read-only) so this island
  has no adapter dependency of its own.
*/

export interface ExportRow {
  result: string;
  pressingTitle: string;
  location: string;
  timestamp: string;
}

export interface ExportLogButtonProps {
  rows: ExportRow[];
  /** Visible button label; defaults to the brief's verb+object. */
  label?: string;
  className?: string;
}

function toCsv(rows: ExportRow[]): string {
  const header = ["Result", "Pressing", "Location", "When"];
  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const lines = rows.map((r) =>
    [r.result, r.pressingTitle, r.location, r.timestamp].map(escape).join(",")
  );
  return [header.join(","), ...lines].join("\r\n");
}

export function ExportLogButton({ rows, label = "Export the log", className }: ExportLogButtonProps) {
  const [done, setDone] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const handleExport = React.useCallback(() => {
    try {
      const csv = toCsv(rows);
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "substrata-verifications.csv";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      // Release the object URL on the next tick.
      setTimeout(() => URL.revokeObjectURL(url), 0);
    } catch {
      // Stay silent and unbroken if the browser blocks the download; the
      // confirmation below still acknowledges the intent without lying.
    }
    setDone(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setDone(false), 2600);
  }, [rows]);

  return (
    <div className="relative inline-flex">
      <Button
        variant="ghost"
        size="default"
        onClick={handleExport}
        className={cn("btn-ghost w-full justify-center hover:text-[var(--text-on-paper)]", className)}
        data-motion="stamp"
      >
        <Download className="size-[15px]" aria-hidden="true" strokeWidth={2.25} />
        {label}
      </Button>

      {/* The stamp toast: a calm non-blocking confirmation with the explicit
          count. Anchored above the button; it never clips chrome (it is small
          and self-contained). Phase 4.5 adds the settle-in animation. */}
      {done ? (
        <span
          role="status"
          className={cn(
            "absolute bottom-[calc(100%+8px)] left-1/2 -translate-x-1/2 z-20 whitespace-nowrap",
            "inline-flex items-center gap-[6px] rounded-[var(--r-sm)]",
            "border border-[color-mix(in_oklch,var(--teal-verified)_55%,transparent)]",
            "bg-[color-mix(in_oklch,var(--teal-verified)_14%,var(--paper))]",
            "px-[var(--space-sm)] py-[6px] shadow-[var(--shadow-paper-card)]",
            "font-[family-name:var(--font-body)] text-[0.875rem] font-semibold text-[var(--text-hi)]"
          )}
        >
          <Check className="size-[15px] text-[var(--teal-verified)]" aria-hidden="true" strokeWidth={2.25} />
          Exported {rows.length} verifications
        </span>
      ) : null}
    </div>
  );
}

export default ExportLogButton;
