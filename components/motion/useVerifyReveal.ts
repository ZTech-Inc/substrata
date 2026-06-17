"use client";

// components/motion/useVerifyReveal.ts
//
// THE SIGNATURE: the riso second-pass verification reveal, as a GSAP timeline.
// (.portfolio-factory/motion-plan.md §1, §6.1; DESIGN.md "Notable interactions".)
//
// One shared hook drives every instance of the signature gesture (the /verify/[tag]
// result, the Home verify-teaser, the pressing-detail hero develop). It attaches to
// the structural markup the craft runners laid down WITHOUT restructuring it:
//
//   - a wrapper carrying data-motion="verify-reveal" and data-verdict (genuine |
//     claimed | flagged). The timeline branches on data-verdict.
//   - a CoverTile whose stage groups carry data-stage attributes (base, second-pass,
//     grain, disc). These are NOT global ids (many tiles can mount on a page), so we
//     select them by [data-stage="..."] SCOPED INSIDE the verify-reveal wrapper.
//   - the verdict mark as its own element, data-motion="verdict-mark", that "prints
//     last".
//
// The verdict WORD stays plain server-rendered text in the aria-live region and is
// NEVER the motion carrier. It is present and legible from first paint.
//
// REDUCED MOTION + NO-JS: the markup already renders the correct STATIC END-STATE
// (every stage laid down, mark seated, disc not spinning). We only ever set a hidden
// from-state INSIDE gsap.matchMedia({ "(prefers-reduced-motion: no-preference)" }),
// so reduced-motion users (and users before/without JS) keep the visible end-state.
// There is never an un-driven opacity:0. matchMedia reverts its tweens (restoring the
// end-state) when the query stops matching.
//
// PERFORMANCE: transform / opacity / clip-path only. No layout properties. Ease-out
// exponential (the tonearm curve), no bounce, no elastic. The platter spin-up is an
// eased ramp handed to a single continuous transform; on flagged it never runs.

import * as React from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Register ScrollTrigger once at module scope (used by the pressing-detail hero
// develop "fire once on enter"). Guarded so it is a no-op on the server.
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export type RevealVerdict = "genuine" | "claimed" | "flagged";

/** Read a CSS custom property as a number of milliseconds (e.g. "380ms" -> 380). */
function cssMs(name: string, fallback: number): number {
  if (typeof window === "undefined") return fallback;
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  if (!raw) return fallback;
  const n = parseFloat(raw);
  if (Number.isNaN(n)) return fallback;
  // values may be "380ms" or "0.38s"
  return raw.endsWith("ms") ? n : n * 1000;
}

/** The canonical tonearm easing as a cubic-bezier array (mirrors --ease-tonearm). */
const TONEARM = "cubic-bezier(0.16, 1, 0.3, 1)";

export interface UseVerifyRevealOptions {
  /**
   * A value that, when it changes, replays the timeline (e.g. a "tap to replay"
   * counter on the Home teaser). Omit for play-once-on-mount surfaces.
   */
  replayKey?: unknown;
  /**
   * When true the platter keeps a slow continuous rotation after the genuine spin-up
   * (the literal disc on a settled record). Default true; the verify result and Home
   * teaser want it, a one-shot develop may not.
   */
  continuousPlatter?: boolean;
}

/**
 * Attach the signature reveal to the [data-motion="verify-reveal"] element found
 * inside `scopeRef`. Returns nothing; it is a side-effecting hook with automatic
 * gsap.context cleanup via useGSAP.
 */
export function useVerifyReveal(
  scopeRef: React.RefObject<HTMLElement | null>,
  options: UseVerifyRevealOptions = {},
): void {
  const { replayKey, continuousPlatter = true } = options;

  useGSAP(
    () => {
      const root = scopeRef.current;
      if (!root) return;
      const wrap = root.matches?.('[data-motion="verify-reveal"]')
        ? root
        : root.querySelector<HTMLElement>('[data-motion="verify-reveal"]');
      if (!wrap) return;

      const verdict = (wrap.getAttribute("data-verdict") as RevealVerdict) ?? "genuine";

      // Scope the stage selection INSIDE this wrapper (the data-stage attributes are
      // shared across tiles; never global). gsap.utils.selector binds queries to wrap.
      const q = gsap.utils.selector(wrap);
      const base = q('[data-stage="base"]');
      const secondPass = q('[data-stage="second-pass"]');
      const grain = q('[data-stage="grain"]');
      const disc = q('[data-stage="disc"]');
      const mark = q('[data-motion="verdict-mark"]');

      const dBase = cssMs("--duration-base", 240) / 1000;
      const dSlow = cssMs("--duration-slow", 380) / 1000;

      const mm = gsap.matchMedia();

      // Only animate when the user has NOT asked for reduced motion. Under reduce the
      // add() callback never runs, so the static (visible, settled) end-state shows.
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // FROM-STATE, set in JS only (never in CSS), so no un-driven opacity:0 ships.
        // Every set/tween is guarded on a non-empty target: the flagged state renders
        // NO CoverTile (a distinct calm layout), so base/second-pass/grain/disc are
        // absent there; guarding avoids GSAP "target not found" warnings and keeps the
        // console clean. The second pass wipes in via a clip-path inset (a bounded
        // paint box, the riso "second color laying down"); the misregistration offset
        // is already baked statically on the stage, so we animate only its reveal.
        if (secondPass.length) gsap.set(secondPass, { clipPath: "inset(0% 100% 0% 0%)", opacity: 1 });
        if (grain.length) gsap.set(grain, { opacity: 0 });
        if (mark.length) gsap.set(mark, { opacity: 0, scale: 0.92, transformOrigin: "50% 50%" });
        if (base.length) gsap.set(base, { opacity: 0.001, scale: 1.012, transformOrigin: "50% 50%" });

        const tl = gsap.timeline({
          defaults: { ease: TONEARM },
          // The whole reveal sits inside the --duration-reveal budget (~1100ms); it is
          // built from measured cues, not one long tween.
        });

        // CUE 1: the tonearm-lowering settle -> the base print seats (a brief eased
        // settle, the record dropping onto the platter).
        if (base.length) tl.to(base, { opacity: 1, scale: 1, duration: dSlow }, 0);

        // CUE 2: the second ink pass wipes ACROSS with the intentional misregistration
        // (clip-path inset opening left to right). The signature gesture.
        if (secondPass.length) {
          tl.to(
            secondPass,
            { clipPath: "inset(0% 0% 0% 0%)", duration: dSlow + 0.18 },
            dBase * 0.6,
          );
        }

        // CUE 3: the halftone / grain overlay settles in (opacity only, bounded box).
        if (grain.length) tl.to(grain, { opacity: 1, duration: dBase }, "<0.12");

        if (verdict === "flagged") {
          // FLAGGED: the pass HALTS partway. The wipe stops short and the
          // misregistration freezes mid-pass; the platter pointedly does NOT spin up.
          // (On this surface the cover is absent entirely; the coral broken mark and
          // the cannot-verify word, both present from first paint, carry the signal
          // without motion.) If a cover is ever present, arrest the pass before it
          // completes.
          if (secondPass.length) {
            tl.set(secondPass, { clipPath: "inset(0% 38% 0% 0%)" }, ">-0.18");
          }
          // The coral broken mark gets the calm opacity settle (no celebratory stamp),
          // so nothing reads as "approved".
          if (mark.length) tl.to(mark, { opacity: 1, scale: 1, duration: dBase }, ">0.02");
          // Disc stays put. (No spin-up tween is ever added on flagged.)
          return; // cleanup handled by matchMedia/useGSAP revert.
        }

        // GENUINE + CLAIMED: the pass completes. The mark "prints last" as the final
        // stamp (a weighty settle, no bounce). Claimed stays in the calm marigold-dim
        // register with no celebratory spin; genuine spins the platter up to speed.
        if (mark.length) tl.to(mark, { opacity: 1, scale: 1, duration: dSlow }, ">0.04");

        if (verdict === "genuine" && disc.length) {
          // The platter spins UP to a steady velocity and HOLDS (the record confirming
          // itself). Mechanism (motion-plan decision audit): GSAP eases the spin-up,
          // then a single continuous linear rotation runs at the --motion-rotate-platter
          // velocity (one turn per 14s). We build the continuous tween SYNCHRONOUSLY so
          // the useGSAP context tracks it for cleanup, start it at timeScale 0 (frozen),
          // and ramp its timeScale 0 -> 1 over the spin-up so the disc accelerates from
          // rest into steady rotation with no seam. Transform only, GPU compositable.
          const spin = gsap.to(disc, {
            rotation: "+=360",
            duration: 14,
            ease: "none",
            repeat: continuousPlatter ? -1 : 0,
            transformOrigin: "50% 50%",
          });
          spin.timeScale(0);
          // Ramp the spin from rest to full speed (the tonearm-drop into 33 1/3).
          tl.to(spin, { timeScale: 1, duration: 0.9, ease: TONEARM }, "<0.1");
          if (!continuousPlatter) {
            // One-shot develop (pressing-detail): let it reach speed, then ease to rest.
            tl.to(spin, { timeScale: 0, duration: 0.6, ease: "power1.out" }, ">0.2");
          }
        }
        // CLAIMED: no spin-up. The disc settles seated (already its static state).
      });

      // (No ScrollTrigger here: the verify result plays on mount; the Home teaser and
      // pressing develop wrap this hook with their own in-view / replay trigger.)
    },
    { scope: scopeRef, dependencies: [replayKey] },
  );
}

// ---------------------------------------------------------------------------
// useHeroDevelop: the pressing-detail hero jacket "develop on load" (motion-plan.md
// §3 "Pressing detail", decision audit "Pressing-detail hero jacket develop-on-load").
// It REUSES the signature develop in the genuine register with NO verdict branch and
// NO verdict mark: the same bespoke riso second-pass pass laying the cover down. It
// fires ONCE when the hero enters the viewport (ScrollTrigger), or immediately if it
// is already in view on load. Reduced motion shows the static end-state (the cover is
// fully printed from first paint).
// ---------------------------------------------------------------------------

export function useHeroDevelop(scopeRef: React.RefObject<HTMLElement | null>): void {
  useGSAP(
    () => {
      const root = scopeRef.current;
      if (!root) return;
      const wrap = root.matches?.('[data-motion="hero-develop"]')
        ? root
        : root.querySelector<HTMLElement>('[data-motion="hero-develop"]');
      if (!wrap) return;

      const q = gsap.utils.selector(wrap);
      const base = q('[data-stage="base"]');
      const secondPass = q('[data-stage="second-pass"]');
      const grain = q('[data-stage="grain"]');
      const disc = q('[data-stage="disc"]');

      const dSlow = cssMs("--duration-slow", 380) / 1000;
      const dBase = cssMs("--duration-base", 240) / 1000;

      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // FROM-STATE in JS only (the cover is fully laid down in the static markup).
        // Guarded on non-empty targets so a hero without a cover never warns.
        if (secondPass.length) gsap.set(secondPass, { clipPath: "inset(0% 100% 0% 0%)", opacity: 1 });
        if (grain.length) gsap.set(grain, { opacity: 0 });
        if (base.length) gsap.set(base, { opacity: 0.001, scale: 1.01, transformOrigin: "50% 50%" });

        const tl = gsap.timeline({
          defaults: { ease: "cubic-bezier(0.16, 1, 0.3, 1)" },
          paused: true,
        });
        if (base.length) tl.to(base, { opacity: 1, scale: 1, duration: dSlow }, 0);
        if (secondPass.length) {
          tl.to(
            secondPass,
            { clipPath: "inset(0% 0% 0% 0%)", duration: dSlow + 0.18 },
            dBase * 0.6,
          );
        }
        if (grain.length) tl.to(grain, { opacity: 1, duration: dBase }, "<0.12");

        // A brief settle-spin on the disc (the record seating), then ease to rest. The
        // pressing hero is not a "live spinning" surface, so it does not hold rotation.
        if (disc.length) {
          const heroDisc = disc[0];
          const spin = gsap.to(heroDisc, {
            rotation: "+=300",
            duration: 1.6,
            ease: "cubic-bezier(0.16, 1, 0.3, 1)",
            transformOrigin: "50% 50%",
            paused: true,
          });
          tl.add(() => spin.play(), dBase);
        }

        // Fire once when the hero enters the viewport (or immediately if already shown).
        ScrollTrigger.create({
          trigger: wrap,
          start: "top 85%",
          once: true,
          onEnter: () => tl.play(),
        });
        // If the hero is already within the viewport on mount, play right away (the
        // ScrollTrigger onEnter also covers this, but calling refresh ensures it fires
        // for above-the-fold heroes without a scroll).
        ScrollTrigger.refresh();
      });
    },
    { scope: scopeRef },
  );
}
