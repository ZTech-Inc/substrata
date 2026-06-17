// components/verify/VerifyFrame.tsx
//
// The shared centered frame for the /verify/[tag] surface. Loading and every
// resolved verdict occupy the SAME frame so the settle into a result reads as one
// continuous beat, not a page swap (verify brief §5). It also carries the
// back-to-verify affordance, kept quiet so it never competes with the verdict.

import * as React from "react";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { cn } from "@/lib/utils";

export function VerifyFrame({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Container
      width="default"
      className={cn("max-w-[920px] py-[var(--space-xl)] sm:py-[var(--space-section)]", className)}
    >
      {/* A quiet way back to the entry, above the verdict, never competing with it.
          It is the only way back on this nav-stripped screen, so it carries a
          >=44px hit area (WCAG 2.5.5); the mark stays label-sized. */}
      <Link
        href="/verify"
        className={cn(
          "underline-draw mb-[var(--space-md)] inline-flex min-h-[44px] items-center gap-1.5",
          "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
          "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
          "text-[var(--text-mid)]",
        )}
      >
        <span aria-hidden="true">&larr;</span>
        Verify another pressing
      </Link>

      {children}
    </Container>
  );
}

export default VerifyFrame;
