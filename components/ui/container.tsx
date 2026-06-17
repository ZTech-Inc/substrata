import * as React from "react";
import { cn } from "@/lib/utils";

/*
  Container: responsive content-width wrapper, Substrata design tokens.
  Three widths matching DESIGN.md breakpoints:
    narrow 375px / mid 834px / wide 1440px.
  Content-driven breakpoints via clamp and max-width; never magic pixel values.
  Horizontal padding uses --space-md / --space-lg so it breathes on every viewport.
*/

interface ContainerProps extends React.ComponentProps<"div"> {
  width?: "default" | "narrow" | "wide" | "full";
}

function Container({ className, width = "default", children, ...props }: ContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-[var(--space-md)] sm:px-[var(--space-lg)]",
        width === "default" && "max-w-[1280px]",
        width === "narrow"  && "max-w-[680px]",
        width === "wide"    && "max-w-[1440px]",
        width === "full"    && "max-w-none",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export { Container };
export type { ContainerProps };
