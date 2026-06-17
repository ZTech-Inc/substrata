"use client";

import { cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/*
  Button: Substrata design tokens, Phase 3.7 restyle.
  Variants: ink (primary), coral (secondary/destructive), ghost, disabled.
  All visual properties reference CSS vars from :root (globals.css).
  Shape: soft-square --r-sm (5px). Never pill. DESIGN.md §5 Buttons.
  Motion: .btn-ink / .btn-ghost utility classes + transition vars.
*/
const buttonVariants = cva(
  [
    // Base: label type (Big Shoulders Display, uppercase, tracked)
    "inline-flex shrink-0 items-center justify-center gap-2",
    "font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold",
    "leading-[var(--lh-label)] tracking-[var(--ls-label)] uppercase",
    "whitespace-nowrap select-none",
    // Radius: always --r-sm (5px), never pill
    "rounded-[var(--r-sm)]",
    // Cursor
    "cursor-pointer",
    // Disabled treatment: ink stripped, warm-grey-on-ground, never pale marigold
    "disabled:cursor-not-allowed disabled:opacity-60",
    "aria-disabled:cursor-not-allowed aria-disabled:opacity-60",
    // Press feedback from .press-weight
    "press-weight",
  ].join(" "),
  {
    variants: {
      variant: {
        // Primary: marigold fill, espresso label. Hover -> overprint-orange via .btn-ink.
        ink: [
          "bg-[var(--ink-marigold)] text-[var(--ground)]",
          "border border-transparent",
          "hover:bg-[var(--ink-overprint)] hover:text-[var(--text-hi)]",
          "disabled:bg-[var(--surface-1)] disabled:text-[var(--text-low)]",
          "disabled:border-[var(--border-hairline)]",
          "aria-disabled:bg-[var(--surface-1)] aria-disabled:text-[var(--text-low)]",
          "focus-visible:outline focus-visible:outline-[var(--focus-ring)]",
          "focus-visible:outline-offset-[var(--focus-ring-offset)]",
          "transition-[background-color,color,transform] duration-[var(--duration-base)]",
          "[transition-timing-function:var(--ease-tonearm)]",
          "active:scale-[0.985]",
        ].join(" "),
        // Secondary / destructive: coral fill. Deepens on hover.
        coral: [
          "bg-[var(--ink-coral)] text-[var(--ground)]",
          "border border-transparent",
          "hover:bg-[oklch(0.56_0.19_32)] hover:text-[var(--ground)]",
          "disabled:bg-[var(--surface-1)] disabled:text-[var(--text-low)]",
          "disabled:border-[var(--border-hairline)]",
          "aria-disabled:bg-[var(--surface-1)] aria-disabled:text-[var(--text-low)]",
          "focus-visible:outline focus-visible:outline-[var(--focus-ring)]",
          "focus-visible:outline-offset-[var(--focus-ring-offset)]",
          "transition-[background-color,color,transform] duration-[var(--duration-base)]",
          "[transition-timing-function:var(--ease-tonearm)]",
          "active:scale-[0.985]",
        ].join(" "),
        // Ghost: transparent, hairline border. Hairline -> marigold on hover.
        ghost: [
          "bg-transparent text-[var(--text-hi)]",
          "border border-[var(--border-hairline)]",
          "hover:border-[var(--ink-marigold)] hover:text-[var(--ink-marigold)]",
          "disabled:bg-transparent disabled:text-[var(--text-low)]",
          "disabled:border-[color-mix(in_oklch,var(--border-hairline)_50%,transparent)]",
          "aria-disabled:opacity-60",
          "focus-visible:outline focus-visible:outline-[var(--focus-ring)]",
          "focus-visible:outline-offset-[var(--focus-ring-offset)]",
          "transition-[border-color,color,transform] duration-[var(--duration-base)]",
          "[transition-timing-function:var(--ease-tonearm)]",
          "active:scale-[0.985]",
        ].join(" "),
      },
      size: {
        default: "px-6 py-[13px]",   // 13px 24px per DESIGN.md
        sm:      "px-4 py-[9px]",
        lg:      "px-8 py-[15px]",
        icon:    "size-10 p-0 rounded-[var(--r-sm)]",
      },
    },
    defaultVariants: {
      variant: "ink",
      size: "default",
    },
  }
);

export type ButtonVariant = VariantProps<typeof buttonVariants>["variant"];

interface ButtonProps extends ButtonPrimitive.Props, VariantProps<typeof buttonVariants> {}

function Button({ className, variant = "ink", size = "default", nativeButton, render, children, ...props }: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size, className }));

  // A navigational CTA passes render={<Link/>} or render={<a/>}. Render it as a
  // real styled anchor (a link is a link), NOT through Base UI's Button, which
  // would add role="button"/type to a non-button and emit a server/client
  // attribute mismatch (hydration error) plus the nativeButton warning. Real
  // buttons still go through ButtonPrimitive for proper native button semantics.
  if (render != null && isValidElement(render) && render.type !== "button") {
    const el = render as ReactElement<Record<string, unknown> & { className?: string; children?: ReactNode }>;
    return cloneElement(
      el,
      { "data-slot": "button", className: cn(classes, el.props.className), ...props },
      el.props.children ?? children,
    );
  }

  // Native button (or render=<button>, or a render function): pass render and
  // nativeButton through ONLY when the caller actually provided them. Passing
  // render={undefined} explicitly trips Base UI's primitive into a render loop
  // ("Maximum update depth exceeded"), so omit them when absent.
  const primitiveProps: Record<string, unknown> = { ...props };
  if (render !== undefined) primitiveProps.render = render;
  if (nativeButton !== undefined) primitiveProps.nativeButton = nativeButton;

  return (
    <ButtonPrimitive data-slot="button" className={classes} {...primitiveProps}>
      {children}
    </ButtonPrimitive>
  );
}

export { Button, buttonVariants };
