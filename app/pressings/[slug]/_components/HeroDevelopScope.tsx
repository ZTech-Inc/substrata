"use client";

// app/pressings/[slug]/_components/HeroDevelopScope.tsx
//
// A thin CLIENT scope around the (server-rendered) PressingHero so the Phase 4.5 hero
// "develop on load" can attach without making the hero a client component. The hero
// markup (with data-motion="hero-develop" and the CoverTile stages inside) stays
// server-rendered for fast paint; this wrapper runs the develop once when the hero
// enters the viewport. Reduced motion shows the fully-printed cover with zero motion.

import * as React from "react";
import { useHeroDevelop } from "@/components/motion/useVerifyReveal";

export function HeroDevelopScope({ children }: { children: React.ReactNode }) {
  const scope = React.useRef<HTMLDivElement | null>(null);
  useHeroDevelop(scope);
  return <div ref={scope}>{children}</div>;
}

export default HeroDevelopScope;
