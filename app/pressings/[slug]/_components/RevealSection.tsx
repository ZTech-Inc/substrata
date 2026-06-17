"use client";

// app/pressings/[slug]/_components/RevealSection.tsx
//
// The page-local scroll-reveal wrapper for pressing-detail (.portfolio-factory/motion-plan.md
// §"Pressing detail": "section-rise per section (hero fact strip, gallery, rarity insert,
// metadata, provenance, artist/royalty, perks, foot CTA)"). A light craft pass: each
// section rises once as it enters the viewport, transform + opacity only, ease-out
// (the tonearm settle), no bounce, no parallax. Phase 4.5 owns the heavier motion layer
// (the hero riso second-pass develop), keyed off the data-motion hooks the hero lays down.
//
// Mechanism: Framer Motion `whileInView` with `once`, via LazyMotion + the `m` component
// so only the dom animation features are shipped. Under prefers-reduced-motion the variant
// resolves to the settled end-state with no transform (handled by the reduced-motion check),
// so reduced-motion users see static, fully-readable sections.
//
// This is the only motion this craft pass adds beyond the named hover/press utility
// classes already in app/globals.css; it stays light and does not gold-plate Phase 4.5.

import * as React from "react";
import {
  LazyMotion,
  domAnimation,
  m,
  useReducedMotion,
  type Variants,
} from "framer-motion";

/** section-rise: a weighty ease-out settle from a small offset, once on enter. */
const sectionRise: Variants = {
  hidden: { opacity: 0, y: 24 },
  shown: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      // ease-out exponential (the tonearm settle); matches --ease-tonearm.
      ease: [0.16, 1, 0.3, 1],
    },
  },
};

interface RevealSectionProps extends React.ComponentProps<typeof m.div> {
  /** Render as a different element if a semantic tag is wanted (default div). */
  as?: "div" | "section";
}

export function RevealSection({
  children,
  as = "div",
  ...props
}: RevealSectionProps) {
  const reduce = useReducedMotion();
  const Tag = as === "section" ? m.section : m.div;

  // Reduced motion: render settled immediately, no transform. The content is always
  // present and readable; the rise is pure flourish.
  if (reduce) {
    return (
      <LazyMotion features={domAnimation} strict>
        <Tag {...props}>{children}</Tag>
      </LazyMotion>
    );
  }

  return (
    <LazyMotion features={domAnimation} strict>
      <Tag
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true, margin: "0px 0px -12% 0px" }}
        variants={sectionRise}
        {...props}
      >
        {children}
      </Tag>
    </LazyMotion>
  );
}

export default RevealSection;
