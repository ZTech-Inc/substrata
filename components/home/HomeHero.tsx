"use client";

// components/home/HomeHero.tsx
//
// The Home hero: object-first, "Drenched" (briefs/home.md §3, §5.1). The
// heavyweight record-as-object dominates one side; the hand-set Display headline,
// a serif sub-line, and the two honest CTAs hold the other. Asymmetric and
// confident, never a centered-hero template.
//
// MOTION CONTRACT (motion-plan.md §2, the once-only orchestrated page-load):
//   - The wrapper carries data-motion="home-load" (the GSAP scope).
//   - The staggered children each carry data-load-step="1".."5" in the order the
//     Client named: (1) the sleeve frame [LCP object], (2) the Display headline,
//     (3) the serif sub-line, (4) the two CTAs together, (5) the featured-drop
//     figures (the figures live in the drop section; here steps 1-4 settle).
//   - The disc/label motif rotates via #platter-disc / data-motion="platter"
//     inside the CoverTile; Phase 4.5 starts the slow continuous rotation as the
//     final act.
//   EVERYTHING IS VISIBLE BY DEFAULT. No initial hidden state in CSS or here:
//   Phase 4.5 sets the from-state in JS, gated on gsap.matchMedia (no-preference),
//   so reduced-motion and no-JS users see the fully settled hero (home brief §6).
//
// The live cover is the real seeded CoverTile (client-decisions §9a). A light
// interaction steps through a few numbered variants from the run so the hero reads
// as "real art per copy", keyboard-operable, weighty settle (no bounce).
//
// Client island ONLY for the variant-step state + the GSAP scope mount. The
// headline, sub-line, and CTAs are real text/links (no meaning gated behind motion).

import * as React from "react";
import Link from "next/link";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { cn } from "@/lib/utils";
import { CoverTile } from "@/components/collection/CoverTile";
import { ObiBand } from "@/components/brand/ObiBand";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import type { CoverVariant } from "@/lib/data/types";

// The Home page-load orchestration (motion-plan.md §2): a 5-cue weighted stagger that
// settles the hero parts in sequence with turntable mass, ONCE on first paint, then
// spins the hero platter up to its slow continuous rotation as the final act. Runs
// only when motion is allowed (gsap.matchMedia) and only once per session (a back
// navigation does not replay it). Everything is visible by default; the from-state is
// set in JS here, never in CSS, so reduced-motion and no-JS show the settled hero.
const HOME_LOAD_FLAG = "substrata:home-load-played";

function useHomeLoad(scopeRef: React.RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const root = scopeRef.current;
      if (!root) return;

      // Once per session: if the load already played, leave the settled end-state.
      let alreadyPlayed = false;
      try {
        alreadyPlayed = sessionStorage.getItem(HOME_LOAD_FLAG) === "1";
      } catch {
        // sessionStorage may be unavailable (privacy mode); treat as not-played.
      }
      if (alreadyPlayed) return;

      const q = gsap.utils.selector(root);
      // The staggered children, in the Client-named order (1 sleeve+eyebrow, 2 headline,
      // 3 sub-line, 4 CTAs, 5 drop figures live in the drop section below the hero).
      const steps = q("[data-load-step]");
      if (!steps.length) return; // nothing to orchestrate (defensive; avoids GSAP warn)
      // The hero platter disc lives INSIDE this scope only (the page has other discs;
      // we scope to the hero so only this one spins up on load).
      const disc = q('[data-motion="platter"] [data-stage="disc"], [data-stage="disc"]');

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Mark played as soon as we commit to animating (so a fast re-render or a
        // Strict-Mode revert does not double-play; the flag persists for the session).
        try {
          sessionStorage.setItem(HOME_LOAD_FLAG, "1");
        } catch {
          /* ignore */
        }

        // FROM-STATE in JS only: a small rise + fade. Small offsets keep the offscreen
        // compositor cost low and avoid any layout read/write (transform/opacity only).
        gsap.set(steps, { autoAlpha: 0, y: 14 });

        const tl = gsap.timeline({ defaults: { ease: "cubic-bezier(0.16, 1, 0.3, 1)" } });

        // The weighted stagger: each cue settles in sequence (~70ms apart), inside the
        // --duration-load budget. The sleeve frame (step 1) is the LCP and settles first.
        tl.to(steps, {
          autoAlpha: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.07,
        });

        // FINAL ACT: the hero label disc spins up to its slow continuous rotation. A
        // single continuous tween (tracked by the useGSAP context) whose timeScale ramps
        // 0 -> 1, so it accelerates from rest into a steady 14s/turn rotation and holds.
        if (disc.length) {
          const heroDisc = disc[0];
          const spin = gsap.to(heroDisc, {
            rotation: "+=360",
            duration: 14,
            ease: "none",
            repeat: -1,
            transformOrigin: "50% 50%",
          });
          spin.timeScale(0);
          tl.to(spin, { timeScale: 1, duration: 1.0, ease: "cubic-bezier(0.16, 1, 0.3, 1)" }, "<0.2");
        }
      });
    },
    { scope: scopeRef },
  );
}

export interface HomeHeroProps {
  /** The featured drop, named so the hero leads with the object that is live now. */
  pressingTitle: string;
  pressingArtist: string;
  format: string;
  /** The catalog/obi code, e.g. "STX-BT300". */
  obiCode: string;
  runSize: number;
  /** The drop route the primary CTA leads to (/drop/[slug]). */
  dropSlug: string;
  /** A small set of numbered variants from the run, for the live cover stepper. */
  variants: CoverVariant[];
  /** The seed string base (pressing slug) so the cover is deterministic per copy. */
  seedBase: string;
}

export function HomeHero({
  pressingTitle,
  pressingArtist,
  format,
  obiCode,
  runSize,
  dropSlug,
  variants,
  seedBase,
}: HomeHeroProps) {
  const heroRef = React.useRef<HTMLElement | null>(null);
  useHomeLoad(heroRef);

  const [index, setIndex] = React.useState(0);
  const safeVariants = variants.length > 0 ? variants : [];
  const current = safeVariants[index];
  const editionNumber = current?.tokenId
    ? // tokenId is the absolute id within the range; show its position in the run
      ((current.tokenId - 1) % runSize) + 1
    : 44;
  const seed = current?.seed ?? `${seedBase}-hero`;

  const step = (dir: 1 | -1) => {
    if (safeVariants.length === 0) return;
    setIndex((i) => (i + dir + safeVariants.length) % safeVariants.length);
  };

  return (
    <section
      ref={heroRef}
      data-motion="home-load"
      aria-labelledby="home-hero-heading"
      className={cn(
        "relative isolate overflow-hidden",
        // Drenched: the oxblood ground fills the hero field (briefs/home.md §3).
        "bg-[var(--ground-oxblood)]",
        // A warm hairline floor seats the hero on the page below.
        "border-b border-[var(--border-hairline)]",
      )}
    >
      <Container
        width="wide"
        className={cn(
          "grid items-center gap-[var(--space-xl)] py-[clamp(40px,7vw,88px)]",
          // Asymmetric: type column + the big sleeve. Sleeve weighted right on wide.
          "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]",
        )}
      >
        {/* ---------------------------------------------------------------
            Type column. On narrow this stacks BELOW the sleeve (order-2 ->
            order-1 swap handled by source order: sleeve first on narrow).
           --------------------------------------------------------------- */}
        <div className="order-2 flex flex-col gap-[var(--space-lg)] lg:order-1">
          {/* Eyebrow: the label, plainspoken. */}
          <p
            data-load-step="1"
            className={cn(
              "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
              "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
              "text-[var(--ink-marigold)]",
            )}
          >
            Substrata Sound Works / New Orleans
          </p>

          {/* The hand-set Display headline. The wordmark carries the overprint
              registration: the key phrase is set in marigold with a 1-2px coral
              echo behind it (the Misregistration Rule), built with a stacked
              pseudo-layer below. */}
          <h1
            id="home-hero-heading"
            data-load-step="2"
            className={cn(
              "font-[family-name:var(--font-display)] font-extrabold",
              "text-[length:var(--fs-display)] leading-[var(--lh-display)] tracking-[var(--ls-display)]",
              "text-[var(--text-hi)]",
              "max-w-[16ch] text-balance",
            )}
          >
            Every pressing is{" "}
            {/* The overprint registration moment: marigold word with a coral
                misregistration echo offset 1.5px behind. Bounded, not global. */}
            <span className="relative inline-block">
              <span
                aria-hidden="true"
                className="absolute left-[1.5px] top-[1.5px] text-[var(--ink-coral)] opacity-70"
              >
                provable
              </span>
              <span className="relative text-[var(--ink-marigold)]">provable</span>
            </span>
            . Tap the sleeve.
          </h1>

          {/* Serif sub-line: warm, human, one or two sentences. */}
          <p
            data-load-step="3"
            className={cn(
              "max-w-[52ch] font-[family-name:var(--font-body)] text-[length:var(--fs-body)]",
              "leading-[var(--lh-body)] text-[var(--text-mid)]",
            )}
          >
            We press heavyweight reissues of deep funk, gulf-coast soul, and dub,
            and chip every jacket so a counterfeit cannot pass. No wallet to check,
            no jargon, about two seconds at the counter.
          </p>

          {/* The two honest CTAs: collector -> the drop; verifier -> verify. */}
          <div data-load-step="4" className="flex flex-wrap items-center gap-[var(--space-sm)]">
            <Button render={<Link href={`/drop/${dropSlug}`} />} className="btn-ink">
              See the current drop
            </Button>
            <Button
              variant="ghost"
              render={<Link href="/verify" />}
              className="btn-ghost"
            >
              Tap to verify
            </Button>
          </div>
        </div>

        {/* ---------------------------------------------------------------
            The object: the live generative sleeve, large, slightly angled
            like a jacket pulled from the rack, with its foil-numbered obi
            across the lower third. data-load-step="1" so it settles FIRST.
           --------------------------------------------------------------- */}
        <div
          data-load-step="1"
          className="relative order-1 mx-auto w-full max-w-[min(92vw,560px)] lg:order-2"
        >
          {/* A faint second jacket behind, so the object reads as a stack pulled
              from a crate (depth via tonal layering, not a hard shadow). */}
          <div
            aria-hidden="true"
            className={cn(
              "absolute -right-3 -top-3 h-full w-full rounded-[var(--r-lg)]",
              "bg-[var(--surface-1)] opacity-50",
              "rotate-[2.5deg]",
            )}
          />

          {/* The sleeve frame: a jacket on the oxblood ground, soft-square --r-lg. */}
          <div
            className={cn(
              "relative rounded-[var(--r-lg)] border border-[var(--border-hairline)]",
              "bg-[var(--ground)] p-[clamp(10px,1.6vw,16px)]",
              "shadow-[var(--shadow-raised-sleeve)]",
              // a gentle pull-from-the-rack angle, settled
              "rotate-[-1.5deg]",
            )}
          >
            <div className="relative aspect-square w-full overflow-hidden rounded-[var(--r-md)] bg-[var(--ground-oxblood)]">
              <CoverTile
                seed={seed}
                variant={current}
                theme="dim"
                size={560}
                alt={`Live generative riso cover for ${pressingTitle} by ${pressingArtist}, ${format}, one of ${runSize} numbered copies`}
              />
            </div>

            {/* The foil-numbered obi across the lower third. */}
            <div className="absolute inset-x-[clamp(10px,1.6vw,16px)] bottom-[clamp(18px,3vw,30px)]">
              <ObiBand
                code={obiCode}
                editionNumber={editionNumber}
                runSize={runSize}
                tagline={`${pressingTitle}, ${format}`}
              />
            </div>
          </div>

          {/* The live-cover variant stepper: read as "real art per copy", not one
              static image. Keyboard-operable, weighty (no bounce). Honest label. */}
          {safeVariants.length > 1 && (
            <div className="mt-[var(--space-md)] flex items-center justify-center gap-[var(--space-sm)]">
              <button
                type="button"
                onClick={() => step(-1)}
                className={cn(
                  "press-weight inline-flex size-9 items-center justify-center",
                  "rounded-[var(--r-sm)] border border-[var(--border-hairline)]",
                  "text-[var(--text-mid)] hover:border-[var(--ink-marigold)] hover:text-[var(--ink-marigold)]",
                  "transition-colors duration-[var(--duration-base)] [transition-timing-function:var(--ease-tonearm)]",
                )}
                aria-label="Show the previous numbered copy from this run"
              >
                <span aria-hidden="true">{"‹"}</span>
              </button>
              <p
                aria-live="polite"
                className={cn(
                  "min-w-[14ch] text-center font-[family-name:var(--font-body)] text-[0.85rem]",
                  "tabular-nums text-[var(--text-mid)]",
                )}
              >
                Copy {String(editionNumber).padStart(3, "0")} of {runSize}
              </p>
              <button
                type="button"
                onClick={() => step(1)}
                className={cn(
                  "press-weight inline-flex size-9 items-center justify-center",
                  "rounded-[var(--r-sm)] border border-[var(--border-hairline)]",
                  "text-[var(--text-mid)] hover:border-[var(--ink-marigold)] hover:text-[var(--ink-marigold)]",
                  "transition-colors duration-[var(--duration-base)] [transition-timing-function:var(--ease-tonearm)]",
                )}
                aria-label="Show the next numbered copy from this run"
              >
                <span aria-hidden="true">{"›"}</span>
              </button>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}

export default HomeHero;
