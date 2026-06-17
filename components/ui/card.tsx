import * as React from "react";
import { cn } from "@/lib/utils";

/*
  Card: Substrata design tokens, Phase 3.7 restyle.
  DESIGN.md §5 Cards/Containers:
    - Corner: --r-md (8px) default, --r-lg (12px) for large feature panels.
    - Background: surface-1 on dim ground; paper for printed-insert / admin paper cards.
    - Shadow: Resting Jacket at rest, Raised Sleeve on hover (via .hover-lift).
    - Border: ink hairline (--border-hairline) where a rule is needed.
    - Padding: 20px on public cards; 10-12px row rhythm in admin tables.
  The stock shadcn look (rounded-xl, bg-card, ring-1 ring-foreground/10) is removed.
*/

interface CardProps extends React.ComponentProps<"div"> {
  size?: "default" | "sm" | "feature";
  stock?: "dim" | "paper"; // dim = warm espresso ground, paper = warm-paper admin canvas
}

function Card({ className, size = "default", stock = "dim", ...props }: CardProps) {
  return (
    <div
      data-slot="card"
      data-size={size}
      data-stock={stock}
      className={cn(
        // Base structure
        "flex flex-col overflow-hidden",
        // Corner radius
        size === "feature"
          ? "rounded-[var(--r-lg)]"
          : "rounded-[var(--r-md)]",
        // Background and text
        stock === "paper"
          ? "bg-[var(--paper)] text-[var(--text-on-paper)]"
          : "bg-[var(--surface-1)] text-[var(--text-hi)]",
        // Shadow: Resting Jacket
        stock === "paper"
          ? "shadow-[var(--shadow-paper-card)]"
          : "shadow-[var(--shadow-resting-jacket)]",
        // Border: ink hairline
        "border",
        stock === "paper"
          ? "border-[var(--border-paper)]"
          : "border-[var(--border-hairline)]",
        // Padding
        size === "sm" ? "gap-3 py-3" : "gap-4 py-5",
        className
      )}
      {...props}
    />
  );
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn("grid auto-rows-min items-start gap-1 px-5", className)}
      {...props}
    />
  );
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        "font-[family-name:var(--font-display)] text-[length:var(--fs-headline)]",
        "font-bold leading-[var(--lh-headline)] tracking-[var(--ls-headline)]",
        className
      )}
      {...props}
    />
  );
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn(
        "font-[family-name:var(--font-body)] text-[length:var(--fs-body)]",
        "leading-[var(--lh-body)] text-[var(--text-mid)]",
        className
      )}
      {...props}
    />
  );
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn("col-start-2 row-span-2 row-start-1 self-start justify-self-end", className)}
      {...props}
    />
  );
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-5", className)}
      {...props}
    />
  );
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex items-center rounded-b-[var(--r-md)] border-t border-[var(--border-hairline)]",
        "bg-[color-mix(in_oklch,var(--surface-2)_60%,transparent)] px-5 py-3",
        className
      )}
      {...props}
    />
  );
}

export {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
};
