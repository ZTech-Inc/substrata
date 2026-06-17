"use client";

import * as React from "react";
import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

/*
  PublishModal: the guarded publish confirm (briefs/admin-collections.md §6
  "Publish lifecycle"). Publishing is destructive-shaped (records ship once it
  is live), so it is GATED behind a CENTERED confirm modal, never an inline
  one-click or an anchored popover. Built on the dialog.tsx primitive, which
  provides the backdrop, focus trap, Escape, click-outside, and the mobile
  bottom-sheet.

  Lifecycle: enabled -> (open) confirm modal -> publishing (marigold-dim
  pending) -> published (a stamp + the success line, status flips). The confirm
  is the coral secondary (the deliberate weight of "this ships records"); the
  cancel is a ghost "Not yet".
*/

type PublishPhase = "confirm" | "publishing" | "done";

export function PublishModal({
  open,
  onOpenChange,
  title,
  runSize,
  onPublished,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  runSize: number;
  onPublished: () => void;
}) {
  const [phase, setPhase] = React.useState<PublishPhase>("confirm");
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  const handlePublish = () => {
    setPhase("publishing");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setPhase("done");
      onPublished();
    }, 1100);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next: boolean) => {
        // Do not let the backdrop/Escape close mid-publish; otherwise free.
        if (phase === "publishing") return;
        // Reset to the confirm step as the modal closes, so a re-open is fresh
        // (without a set-state-in-effect on the open flag).
        if (!next) setPhase("confirm");
        onOpenChange(next);
      }}
    >
      <DialogContent showCloseButton={phase !== "publishing"} className="sm:max-w-md">
        {phase === "done" ? (
          <>
            <DialogHeader>
              <span className="inline-flex size-[44px] items-center justify-center rounded-[var(--r-full)] bg-[var(--teal-verified)] text-[var(--ground)]">
                <Check className="size-6" aria-hidden="true" strokeWidth={2.5} />
              </span>
              <DialogTitle>Live</DialogTitle>
              <DialogDescription>
                {runSize} numbered twins are ready to claim. Buyers can mint and claim once
                the window opens.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button variant="ink" />}>Done</DialogClose>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Publish the {title} edition?</DialogTitle>
              <DialogDescription>
                Buyers will be able to mint and claim once the window opens. You can still edit
                the rarity sheet and re-run the marketplace check before then.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose
                render={<Button variant="ghost" />}
                disabled={phase === "publishing"}
              >
                Not yet
              </DialogClose>
              <Button
                variant="coral"
                type="button"
                onClick={handlePublish}
                disabled={phase === "publishing"}
                aria-disabled={phase === "publishing"}
                className={
                  phase === "publishing"
                    ? "!bg-[var(--ink-marigold-dim)] !text-[var(--ground)] !opacity-100"
                    : undefined
                }
              >
                {phase === "publishing" ? "Publishing" : "Publish"}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
