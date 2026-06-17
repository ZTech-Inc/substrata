import * as React from "react";
import { cn } from "@/lib/utils";

/*
  Section: semantic page section primitive, Substrata design tokens.
  Applies the generous public-surface section spacing scale (--space-section).
  Admin surfaces pass size="tight" for the tighter tabular rhythm.
  Can carry a data-motion anchor for Phase 4.5 GSAP ScrollTrigger.
*/

interface SectionProps extends React.ComponentProps<"section"> {
  size?: "default" | "tight" | "flush";
  as?: React.ElementType;
  "data-motion"?: string;
  "data-load-step"?: string;
}

function Section({
  className,
  size = "default",
  as: Tag = "section",
  children,
  ...props
}: SectionProps) {
  return (
    <Tag
      className={cn(
        "relative w-full",
        size === "default" && "py-[var(--space-section)]",
        size === "tight"   && "py-[var(--space-lg)]",
        size === "flush"   && "py-0",
        className
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}

export { Section };
export type { SectionProps };
