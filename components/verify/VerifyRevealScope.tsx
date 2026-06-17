"use client";

// components/verify/VerifyRevealScope.tsx
//
// A thin CLIENT scope around the (server-rendered) VerifyResult so the signature
// GSAP reveal can attach on the /verify/[tag] route without making the whole result
// a client component. The result markup (with data-motion="verify-reveal" +
// data-verdict, the CoverTile stages, the verdict mark, the aria-live verdict word)
// stays server-rendered for fast paint and clean hydration; this wrapper only adds a
// ref'd container and runs the reveal timeline once on mount.
//
// The reveal plays once, when the resolved result mounts (it replaces the "reading
// the tag" loading beat, so the develop reads as one continuous settle). Reduced
// motion shows the static end-state with zero motion (handled in useVerifyReveal via
// gsap.matchMedia).

import * as React from "react";
import { useVerifyReveal } from "@/components/motion/useVerifyReveal";

export function VerifyRevealScope({ children }: { children: React.ReactNode }) {
  const scope = React.useRef<HTMLDivElement | null>(null);
  // Play once on mount (no replayKey). Continuous platter on genuine (a settled
  // record keeps turning); flagged/claimed never spin.
  useVerifyReveal(scope, { continuousPlatter: true });

  // contents: do not introduce a layout box that could shift the result; render a
  // display:contents wrapper is risky for refs, so use a plain div with no styling
  // that affects flow (it wraps the single result section).
  return <div ref={scope}>{children}</div>;
}

export default VerifyRevealScope;
