"use client";

// components/verify/ManualCodeForm.tsx
//
// The manual code-entry fallback on /verify (verify brief §5, §7). When a tap does
// not fire, a walk-in or shopkeeper types the code printed on the foil obi strip;
// on submit we validate the shape in plain voice (no Solidity), then route to
// /verify/[tag] to resolve. Keyboard-first: the input is the first focus stop after
// the heading, Enter submits (a native form), and the button is never the only way.
//
// No wallet, no account, no financial framing anywhere on this surface.

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { isValidTagShape, normalizeTagInput } from "@/lib/verify-resolution";

export interface ManualCodeFormProps {
  className?: string;
}

export function ManualCodeForm({ className }: ManualCodeFormProps) {
  const router = useRouter();
  const [value, setValue] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const inputId = React.useId();
  const errorId = `${inputId}-error`;

  const handleSubmit = React.useCallback(
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const normalized = normalizeTagInput(value);

      if (!isValidTagShape(normalized)) {
        // Plain coral field error: what a valid code looks like, never Solidity.
        setError(
          "That does not look like a Substrata code. It starts with STX and is printed on the foil obi strip.",
        );
        return;
      }

      setError(null);
      setSubmitting(true);
      // Route to the result, which resolves the tag. The push is enough; the
      // result page owns loading and the verdict.
      router.push(`/verify/${encodeURIComponent(normalized)}`);
    },
    [value, router],
  );

  return (
    <form onSubmit={handleSubmit} className={cn("w-full", className)} noValidate>
      <label
        htmlFor={inputId}
        className={cn(
          "block font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
          "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
          "text-[var(--text-mid)]",
        )}
      >
        No tap? Enter the code printed on the obi strip.
      </label>

      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <input
          id={inputId}
          name="tag"
          type="text"
          inputMode="text"
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="go"
          placeholder="STX-..."
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (error) setError(null);
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            "field-focus min-h-[44px] w-full flex-1 rounded-[var(--r-sm)]",
            "border bg-[var(--ground)] px-[14px] py-[11px]",
            "font-[family-name:var(--font-body)] text-[length:var(--fs-body)]",
            "leading-[var(--lh-body)] text-[var(--text-hi)]",
            "placeholder:text-[var(--text-low)]",
            error
              ? "border-[var(--ink-coral)]"
              : "border-[var(--border-hairline)]",
          )}
        />
        <Button
          type="submit"
          variant="ink"
          disabled={submitting}
          className="btn-ink min-h-[44px] shrink-0 sm:w-auto"
        >
          {submitting ? "Reading the tag" : "Verify this pressing"}
        </Button>
      </div>

      {/* Coral, in-voice field error. aria-live so a screen-reader hears it. */}
      <p
        id={errorId}
        aria-live="polite"
        className={cn(
          "mt-2 min-h-[1.25rem] font-[family-name:var(--font-body)]",
          "text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--ink-coral)]",
          !error && "sr-only",
        )}
      >
        {error}
      </p>
    </form>
  );
}

export default ManualCodeForm;
