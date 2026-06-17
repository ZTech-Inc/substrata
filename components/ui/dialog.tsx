"use client";

import * as React from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { XIcon } from "lucide-react";

/*
  Dialog: Substrata centered modal, Phase 3.7 restyle.
  A proper centered modal per DESIGN.md §5 + client-decisions §8:
    - Backdrop: warm scrim rgba(20,12,8,0.66) via --modal-scrim CSS var.
    - Focus trap + Escape + click-outside: provided by @base-ui/react/dialog.
    - Mobile bottom-sheet: via @media (max-width: 640px) translateY from bottom.
    - Shadow: Modal Lift (0 24px 64px -20px rgba(15,9,6,0.7)).
    - No glassmorphism, no frosted blur (the No-Glow Rule).
    - Corner: --r-md (8px).
    - Background: surface-2 (raised-higher, DESIGN.md §4 Elevation).
    - Motion: scale(0.98) + translateY(8px) -> rest at --duration-slow / --ease-tonearm.
    - prefers-reduced-motion: instant appear/disappear, scrim still dims.
*/

function Dialog({ ...props }: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />;
}

function DialogTrigger({ ...props }: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

function DialogPortal({ ...props }: DialogPrimitive.Portal.Props) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />;
}

function DialogClose({ ...props }: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

function DialogOverlay({ className, ...props }: DialogPrimitive.Backdrop.Props) {
  return (
    <DialogPrimitive.Backdrop
      data-slot="dialog-overlay"
      className={cn(
        // Warm scrim: rgba(20,12,8,0.66) per DESIGN.md Modal Lift
        "fixed inset-0 isolate z-50",
        "bg-[rgba(20,12,8,0.66)]",
        // Opacity fade in/out: base-ui uses data-open/data-closed
        "duration-[var(--duration-slow)] [transition-timing-function:var(--ease-tonearm)]",
        "data-[open]:animate-none data-[closed]:animate-none",
        "transition-opacity opacity-0 data-[open]:opacity-100 data-[closed]:opacity-0",
        className
      )}
      {...props}
    />
  );
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  ...props
}: DialogPrimitive.Popup.Props & { showCloseButton?: boolean }) {
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        // Base UI enforces modality via focus guards + sibling inert; set the
        // attribute explicitly too, since some assistive tech keys off it.
        aria-modal="true"
        className={cn(
          // Centered: fixed, 50%/50%, translate back
          "fixed z-50 grid w-full outline-none",
          // Desktop: centered modal
          "sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2",
          "sm:max-w-lg sm:rounded-[var(--r-md)]",
          // Mobile: bottom-sheet (slides up from bottom)
          "max-sm:bottom-0 max-sm:left-0 max-sm:right-0",
          "max-sm:rounded-t-[var(--r-md)] max-sm:rounded-b-none",
          // Token-based surface + shadow
          "bg-[var(--surface-2)] text-[var(--text-hi)]",
          "shadow-[var(--shadow-modal-lift)]",
          "border border-[var(--border-hairline)]",
          // Spacing
          "gap-4 p-6",
          // Motion: enter from scale(0.98) + y(8px) -> settled
          // Base UI data-attributes: data-[open] / data-[closed]
          "transition-[opacity,transform]",
          "duration-[var(--duration-slow)] [transition-timing-function:var(--ease-tonearm)]",
          "data-[closed]:opacity-0",
          "sm:data-[open]:scale-100 sm:data-[open]:translate-y-0",
          "sm:data-[closed]:scale-[0.98] sm:data-[closed]:translate-y-2",
          // Mobile sheet: slides up from bottom
          "max-sm:data-[open]:translate-y-0",
          "max-sm:data-[closed]:translate-y-full",
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            render={
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-3 right-3 !p-0 size-8"
              />
            }
          >
            <XIcon className="size-4" />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Popup>
    </DialogPortal>
  );
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  );
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<"div"> & { showCloseButton?: boolean }) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "-mx-6 -mb-6 flex flex-col-reverse gap-2",
        "rounded-b-[var(--r-md)] border-t border-[var(--border-hairline)]",
        "bg-[color-mix(in_oklch,var(--surface-2)_60%,var(--ground)_40%)] p-4",
        "sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close render={<Button variant="ghost" />}>
          Close
        </DialogPrimitive.Close>
      )}
    </div>
  );
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(
        "font-[family-name:var(--font-display)] text-[length:var(--fs-headline)]",
        "font-bold leading-[var(--lh-headline)] tracking-[var(--ls-headline)]",
        "text-[var(--text-hi)]",
        className
      )}
      {...props}
    />
  );
}

function DialogDescription({ className, ...props }: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "font-[family-name:var(--font-body)] text-[length:var(--fs-body)]",
        "leading-[var(--lh-body)] text-[var(--text-mid)]",
        "[&_a]:underline [&_a]:underline-offset-2 [&_a]:hover:text-[var(--text-hi)]",
        className
      )}
      {...props}
    />
  );
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
};
