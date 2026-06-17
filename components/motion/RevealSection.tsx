"use client";

// components/motion/RevealSection.tsx
//
// The shared scroll-reveal wrapper: the `section-rise` vocabulary from
// .portfolio-factory/motion-plan.md §3. A content section rises in once as it enters
// the viewport: transform translateY(16px) -> 0 plus opacity 0 -> 1, eased on the
// tonearm curve (--ease-tonearm), --duration-slow, fired once (never re-animates on
// scroll-up). Deliberately quiet so it never competes with the signature reveal.
//
// Mechanism: Framer Motion `whileInView` with `once`, via LazyMotion + the `m`
// component so only the dom animation features ship (the bundle stays small).
//
// PROGRESSIVE ENHANCEMENT (do not regress the Phase 4 fix): the content is VISIBLE BY
// DEFAULT. Under prefers-reduced-motion the wrapper renders the settled end-state with
// NO transform (Framer's reducer path here renders the children with no hidden initial
// state). There is never an un-driven opacity:0 in CSS; the only hidden initial state
// is the Framer `initial="hidden"`, applied by JS when motion is active.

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
  hidden: { opacity: 0, y: 16 },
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

export function RevealSection({ children, as = "div", ...props }: RevealSectionProps) {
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
