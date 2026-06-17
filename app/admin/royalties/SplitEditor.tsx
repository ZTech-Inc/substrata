"use client";

// app/admin/royalties/SplitEditor.tsx
//
// The split editor: INLINE (an expanding panel on the paper canvas, NOT a modal,
// because it is a focused-but-not-blocking configuration form with a live total,
// and inline keeps the pressing context visible). The brief's editor:
//   - a recipient roster: each recipient's name, role, and an editable SHARE %
//     number field (espresso-ground input, marigold focus border, no glow);
//   - a live running total that recalculates as you type and MUST equal 100% of
//     the resale royalty; when it does not, the total reads in coral with an
//     explicit in-voice message and Save stays disabled (warm-grey, ink stripped,
//     NOT pale marigold);
//   - add-recipient appends a row, remove-recipient drops one;
//   - a plain explanation of what the split means in Naomi's register;
//   - Save / Cancel at the bottom.
//
// Lifecycle: idle -> dirty (an edit made) -> saving (marigold-dim) -> saved (a
// teal stamp that "prints last", then settles) -> error (coral, the form holds).
// All figures are Spectral tabular figures, never mono. No em dashes.

import * as React from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Plus, Trash2, Loader2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { saveSplitAction, type SaveSplitRecipientInput } from "./actions";
import { roleLabel, type PressingRoyalty } from "./types";
import type { RecipientRole } from "@/lib/data/types";

interface SplitEditorProps {
  pressing: PressingRoyalty;
  onClose: () => void;
}

interface DraftRecipient {
  id: string;
  name: string;
  role: RecipientRole;
  walletAddress: string;
  splitPercent: number;
}

type Phase = "idle" | "saving" | "saved" | "error";

const ROLE_OPTIONS: RecipientRole[] = [
  "artist",
  "estate",
  "arranger-estate",
  "label",
  "licensing-partner",
];

let draftSeq = 0;

export function SplitEditor({ pressing, onClose }: SplitEditorProps) {
  const reduce = useReducedMotion();

  const initial = React.useMemo<DraftRecipient[]>(
    () =>
      pressing.split.recipients.map((r) => ({
        id: r.id,
        name: r.name,
        role: r.role,
        walletAddress: r.walletAddress,
        splitPercent: r.splitPercent,
      })),
    [pressing.split.recipients]
  );

  const [draft, setDraft] = React.useState<DraftRecipient[]>(initial);
  const [phase, setPhase] = React.useState<Phase>("idle");
  const [error, setError] = React.useState<string | undefined>();
  const dirty = React.useMemo(() => !sameDraft(initial, draft), [initial, draft]);

  const total = React.useMemo(
    () => Math.round(draft.reduce((s, r) => s + (Number.isFinite(r.splitPercent) ? r.splitPercent : 0), 0) * 10) / 10,
    [draft]
  );
  const isValid = total === 100 && draft.length > 0 && draft.every((r) => r.name.trim().length > 0);
  const remainder = Math.round((100 - total) * 10) / 10;

  // The validation message describes the whole split (the running total), so each
  // share input points at it via aria-describedby while invalid: AT on a field
  // hears why the split cannot save yet.
  const validationId = React.useId();

  const updateShare = (id: string, value: number) => {
    setPhase("idle");
    setDraft((prev) => prev.map((r) => (r.id === id ? { ...r, splitPercent: value } : r)));
  };
  const updateName = (id: string, value: string) => {
    setPhase("idle");
    setDraft((prev) => prev.map((r) => (r.id === id ? { ...r, name: value } : r)));
  };
  const updateRole = (id: string, value: RecipientRole) => {
    setPhase("idle");
    setDraft((prev) => prev.map((r) => (r.id === id ? { ...r, role: value } : r)));
  };
  const addRecipient = () => {
    setPhase("idle");
    draftSeq += 1;
    setDraft((prev) => [
      ...prev,
      {
        id: `new-${draftSeq}`,
        name: "",
        role: "artist",
        walletAddress: "0x0000...0000",
        splitPercent: remainder > 0 ? remainder : 0,
      },
    ]);
  };
  const removeRecipient = (id: string) => {
    setPhase("idle");
    setDraft((prev) => prev.filter((r) => r.id !== id));
  };

  const handleSave = async () => {
    if (!isValid) return;
    setPhase("saving");
    setError(undefined);
    const payload: SaveSplitRecipientInput[] = draft.map((r) => ({
      id: r.id,
      name: r.name,
      role: r.role,
      walletAddress: r.walletAddress,
      splitPercent: r.splitPercent,
    }));
    const result = await saveSplitAction(pressing.pressingId, payload);
    if (result.ok) {
      setPhase("saved");
    } else {
      setError(result.error);
      setPhase("error");
    }
  };

  return (
    <section
      aria-label={`Edit the royalty split for ${pressing.title}`}
      className="rounded-[var(--r-md)] border border-[var(--border-hairline)] bg-[color-mix(in_oklch,var(--border-paper)_16%,var(--paper))] p-[var(--space-lg)]"
    >
      <div className="mb-[var(--space-md)] flex flex-col gap-[2px]">
        <h4 className="font-[family-name:var(--font-body)] text-[length:var(--fs-title)] font-semibold leading-[var(--lh-title)] text-[var(--text-hi)]">
          Edit the split
        </h4>
        <p className="max-w-[60ch] font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[1.55] text-[var(--text-on-paper-mid)]">
          When a Substrata record resells, this share of the {pressing.split.totalRoyaltyPercent}% resale royalty
          goes to each recipient. The shares must total 100 percent.
        </p>
      </div>

      {/* The roster: editable rows. Column heads on wide; labelled fields stack
          on narrow. */}
      <div className="flex flex-col gap-[var(--space-sm)]">
        {/* Header row (wide only). */}
        <div className="hidden grid-cols-[minmax(0,1fr)_150px_120px_44px] items-center gap-[var(--space-sm)] px-[2px] sm:grid">
          <HeadCell>Recipient</HeadCell>
          <HeadCell>Role</HeadCell>
          <HeadCell className="text-right">Share</HeadCell>
          <span className="sr-only">Remove</span>
        </div>

        {draft.map((r) => (
          <div
            key={r.id}
            className="grid grid-cols-1 items-start gap-[var(--space-sm)] rounded-[var(--r-sm)] border border-[var(--border-hairline)] bg-[var(--paper)] p-[var(--space-sm)] sm:grid-cols-[minmax(0,1fr)_150px_120px_44px] sm:items-center sm:border-transparent sm:bg-transparent sm:p-[2px]"
          >
            {/* Name */}
            <label className="flex flex-col gap-[4px]">
              <span className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-mid)] sm:hidden">
                Recipient
              </span>
              <input
                type="text"
                value={r.name}
                onChange={(e) => updateName(r.id, e.target.value)}
                placeholder="Name of the artist, estate, or label"
                aria-label="Recipient name"
                className="field-focus w-full rounded-[var(--r-sm)] border border-[var(--border-hairline)] bg-[var(--surface-1)] px-[12px] py-[9px] font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-hi)] placeholder:text-[var(--text-low)]"
              />
            </label>

            {/* Role */}
            <label className="flex flex-col gap-[4px]">
              <span className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-mid)] sm:hidden">
                Role
              </span>
              <div className="relative">
                <select
                  value={r.role}
                  onChange={(e) => updateRole(r.id, e.target.value as RecipientRole)}
                  aria-label="Recipient role"
                  className="field-focus w-full appearance-none rounded-[var(--r-sm)] border border-[var(--border-hairline)] bg-[var(--surface-1)] px-[12px] py-[9px] pr-[32px] font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-hi)]"
                >
                  {ROLE_OPTIONS.map((role) => (
                    <option key={role} value={role}>
                      {roleLabel[role]}
                    </option>
                  ))}
                </select>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-[12px] top-1/2 -translate-y-1/2 text-[var(--text-low)]"
                >
                  ▾
                </span>
              </div>
            </label>

            {/* Share % */}
            <label className="flex flex-col gap-[4px]">
              <span className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-mid)] sm:hidden">
                Share
              </span>
              <div className="relative">
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={0.5}
                  inputMode="decimal"
                  value={Number.isFinite(r.splitPercent) ? r.splitPercent : ""}
                  onChange={(e) => updateShare(r.id, e.target.value === "" ? NaN : Number(e.target.value))}
                  aria-label={`Share percent for ${r.name || "this recipient"}`}
                  aria-invalid={!isValid || undefined}
                  aria-describedby={!isValid ? validationId : undefined}
                  className="field-focus w-full rounded-[var(--r-sm)] border border-[var(--border-hairline)] bg-[var(--surface-1)] px-[12px] py-[9px] pr-[28px] text-right font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-hi)] [font-variant-numeric:tabular-nums_lining]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute right-[12px] top-1/2 -translate-y-1/2 text-[var(--text-mid)]"
                >
                  %
                </span>
              </div>
            </label>

            {/* Remove */}
            <button
              type="button"
              onClick={() => removeRecipient(r.id)}
              aria-label={`Remove ${r.name || "this recipient"}`}
              disabled={draft.length <= 1}
              className="press-weight inline-flex size-[40px] items-center justify-center self-end rounded-[var(--r-sm)] border border-[var(--border-hairline)] text-[var(--text-mid)] hover:border-[var(--ink-coral)] hover:text-[var(--ink-coral)] disabled:cursor-not-allowed disabled:border-[color-mix(in_oklch,var(--border-hairline)_50%,transparent)] disabled:text-[var(--text-low)] disabled:opacity-60 sm:self-center"
            >
              <Trash2 className="size-[16px]" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>

      {/* Add recipient */}
      <button
        type="button"
        onClick={addRecipient}
        className="btn-ghost mt-[var(--space-sm)] inline-flex items-center gap-[6px] rounded-[var(--r-sm)] border border-dashed border-[var(--border-hairline)] px-[12px] py-[8px] font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-hi)]"
      >
        <Plus className="size-[14px]" aria-hidden="true" />
        Add a recipient
      </button>

      {/* The live running total + validation message. */}
      <div
        className="mt-[var(--space-md)] flex flex-col gap-[var(--space-xs)] border-t border-[var(--border-hairline)] pt-[var(--space-md)]"
        aria-live="polite"
      >
        <div className="flex items-baseline justify-between gap-[var(--space-md)]">
          <span className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-mid)]">
            Total of all shares
          </span>
          <span
            className={[
              "font-[family-name:var(--font-body)] text-[1.5rem] font-semibold leading-none [font-variant-numeric:tabular-nums_lining]",
              isValid ? "text-[var(--text-hi)]" : "text-[var(--ink-coral)]",
            ].join(" ")}
          >
            {total}%
          </span>
        </div>

        {!isValid ? (
          <p
            id={validationId}
            role="status"
            className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[1.5] text-[var(--ink-coral)]"
          >
            {draft.some((r) => !r.name.trim())
              ? "Every recipient needs a name, so you can see who each share pays. Fill in the blank one, or remove it."
              : remainder > 0
                ? `These shares add up to ${total} percent. They need to total 100 percent of the resale royalty before you can save. Adjust a share, or add a recipient for the missing ${remainder} percent.`
                : `These shares add up to ${total} percent. They need to total 100 percent. Lower a share by ${Math.abs(remainder)} percent.`}
          </p>
        ) : (
          <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[1.5] text-[var(--text-on-paper-mid)]">
            The shares total 100 percent. This split is ready to save.
          </p>
        )}
      </div>

      {/* Save / Cancel. Save is disabled (warm-grey, ink stripped) until valid. */}
      <div className="mt-[var(--space-md)] flex flex-col-reverse items-stretch gap-[var(--space-sm)] sm:flex-row sm:items-center sm:justify-end">
        {/* The saved stamp prints last beside the buttons, then can settle. */}
        <AnimatePresence>
          {phase === "saved" ? (
            <motion.span
              key="saved-stamp"
              initial={reduce ? false : { opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="mr-auto inline-flex items-center gap-[6px] font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--teal-verified)]"
              role="status"
            >
              <Check className="size-[16px]" aria-hidden="true" strokeWidth={2.5} />
              Split saved
            </motion.span>
          ) : null}
        </AnimatePresence>

        {phase === "error" ? (
          <p role="alert" className="mr-auto font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--ink-coral)]">
            {error ?? "We could not save that split. Your existing split is unchanged."}
          </p>
        ) : null}

        <Button
          variant="ghost"
          className="btn-ghost"
          onClick={onClose}
          disabled={phase === "saving"}
        >
          Cancel
        </Button>
        <Button
          variant="ink"
          onClick={handleSave}
          disabled={!isValid || phase === "saving" || (!dirty && phase !== "error")}
          aria-disabled={!isValid || phase === "saving" || (!dirty && phase !== "error")}
          className={
            phase === "saving"
              ? "!bg-[var(--ink-marigold-dim)] !text-[var(--ground)] !opacity-100"
              : "btn-ink"
          }
        >
          {phase === "saving" ? (
            <>
              <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
              Saving the split
            </>
          ) : phase === "saved" ? (
            "Saved"
          ) : (
            "Save the split"
          )}
        </Button>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */

function HeadCell({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={[
        "font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-mid)]",
        className ?? "",
      ].join(" ")}
    >
      {children}
    </span>
  );
}

function sameDraft(a: DraftRecipient[], b: DraftRecipient[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (
      a[i].id !== b[i].id ||
      a[i].name !== b[i].name ||
      a[i].role !== b[i].role ||
      a[i].splitPercent !== b[i].splitPercent
    ) {
      return false;
    }
  }
  return true;
}
