// lib/images.ts
//
// Typed image manifest. Phase 3.5 (Creative Director) owns this file.
// Components import from here and never hardcode an image URL.
//
// CONTEXT FOR THIS RUN: codex image generation is unavailable, and the Substrata
// brand is heavily generative/SVG-forward, so almost nothing here is a raster slot.
// The generative collection covers, riso grain/halftone, foil, the obi band, the
// NFC-chip and obi-QR glyphs, the verdict and on-chain-fact marks, badges, the
// certificate artifact, and the portrait monograms are all build-as-css-svg: the
// craft and motion runners build them inline (see .portfolio-factory/imagery-plan.md).
// They are deliberately NOT entries in this manifest.
//
// What IS in this manifest: only the genuine photograph slots, where a real photo
// truly beats SVG (real vinyl as object, a New Orleans record-shop interior, a
// print/press workshop, a sleeve-craft detail). Every one resolves to a stock URL
// that was curl-verified to return HTTP 200 at the exact params shipped here.
//
// Entry shapes:
//   Static:  { src; alt; width; height; treatment? }
//   Themed:  { light; dark; alt; width; height; treatmentLight?; treatmentDark? }
//
// Usage:
//   import { getImage } from "@/lib/images";
//   const entry = getImage("home.object.vinyl", "dark");
//   <Image src={entry.src} alt={entry.alt} width={entry.width} height={entry.height} />
//   // entry.treatment is the CSS class to wrap/apply so the photo reads on the
//   // current stock (an espresso duotone/multiply+grain on the warm-dim ground, a
//   // lighter warm-paper treatment on the paper stock). See app/globals.css.
//
// Or use the <ThemedImage> wrapper which reads the current theme automatically and
// applies entry.treatment for you (components/ui/themed-image.tsx).

/** A simple static image entry (single src for both themes). */
export interface StaticImageEntry {
  src: string;
  alt: string;
  width: number;
  height: number;
  /**
   * Optional CSS class the renderer applies so the photo reads on its surface
   * (a duotone/multiply + grain treatment, never a raw raster on the warm ground).
   */
  treatment?: string;
}

/** A themed image entry with separate light and dark sources and/or treatments. */
export interface ThemedImageEntry {
  light: string;
  dark: string;
  alt: string;
  width: number;
  height: number;
  /** CSS treatment class to apply on the warm-paper (light) stock. */
  treatmentLight?: string;
  /** CSS treatment class to apply on the warm-dim (dark / espresso) stock. */
  treatmentDark?: string;
}

/** An image entry is either static or themed. */
export type ImageEntry = StaticImageEntry | ThemedImageEntry;

function isThemed(entry: ImageEntry): entry is ThemedImageEntry {
  return "light" in entry && "dark" in entry;
}

/**
 * The resolved shape a component renders: a concrete src plus the treatment class
 * appropriate for the requested theme.
 */
export interface ResolvedImage {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** CSS class the renderer applies for the requested theme (may be undefined). */
  treatment?: string;
}

// Treatment class names. The craft runner defines these in app/globals.css.
//
//   .img-espresso-duotone : maps a warm photo onto the espresso/oxblood ground
//                           (duotone toward --ground-oxblood + --ink-marigold
//                           shadows/highlights, a multiply pass, plus the shared
//                           riso grain overlay). This is what lets a single source
//                           photo read on the warm-dim canonical stock. A raw light
//                           raster on espresso is the defect this prevents.
//   .img-paper-warm       : the lighter counterpart for the warm-paper stock
//                           (a gentle warm multiply + paper grain, contrast held
//                           so it reads as ink-on-newsprint, not a bright cutout).
//
// Every photographic slot below sits on the warm-dim ground in this build, so each
// carries the espresso-duotone treatment. The paper-warm treatment is defined and
// documented for the (optional) printed-insert reuse; no slot ships on paper today.
const DUOTONE_DARK = "img-espresso-duotone";
const TREATMENT_PAPER = "img-paper-warm";

/**
 * The image manifest: ONLY genuine photograph slots. Every `src` is a curl-verified
 * (HTTP 200) Unsplash URL in the form
 *   https://images.unsplash.com/photo-{id}?auto=format&fit=crop&w={w}&q=80
 * next.config.ts already allows images.unsplash.com. The remaining visual families
 * (covers, grain, foil, obi, marks, monograms, certificate) are build-as-css-svg and
 * are intentionally absent here (see imagery-plan.md).
 *
 * Each slot is single-source (`src`) because there is one warm photograph per slot;
 * the per-theme difference is the CSS treatment, not a second file (we cannot generate
 * a dark variant this run). `getImage(slot, theme)` returns the right treatment class.
 */
export const images = {
  // Home, "why this exists" / object beat. A heavyweight record as a physical object:
  // grooves and label in warm low light. Renders on the espresso ground with the
  // duotone+grain treatment so it reads as worn vinyl, not a bright stock cutout.
  // where-rendered: home, "why this exists" object band, ~520px-tall figure inset
  // into the oxblood panel at full opacity, duotone-treated.
  "home.object.vinyl": {
    src: "https://images.unsplash.com/photo-1461360228754-6e81c478b882?auto=format&fit=crop&w=1600&q=80",
    alt: "A heavyweight vinyl record turning under warm low light, the grooves catching the lamp, the label just legible at the center.",
    width: 1600,
    height: 1067,
    treatment: DUOTONE_DARK,
  },

  // Home, optional secondary object/room anchor: a New Orleans record-shop interior,
  // crates and jacket spines in warm light, the room the verify scene happens in.
  // where-rendered: home, "why this exists" beat, right-hand ~440px figure beside the
  // collector note, full opacity, duotone-treated. Optional; the build may lead on the
  // vinyl object alone.
  "home.shop.counter": {
    src: "https://images.unsplash.com/photo-1593698054469-2bb6fdf4b512?auto=format&fit=crop&w=1600&q=80",
    alt: "The inside of a record shop in warm afternoon light: crates of records and rows of jacket spines along the wall.",
    width: 1600,
    height: 1067,
    treatment: DUOTONE_DARK,
  },

  // About, story opener / "why we built it" anchor: a print and press workshop, the
  // kind of room a pressing house and its riso inserts come out of, warm-lit.
  // where-rendered: about, story opener, full-width ~560px band behind/beside the lede
  // at full opacity, duotone-treated; reused smaller in the "why we built it" beat.
  "about.story.workshop": {
    src: "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?auto=format&fit=crop&w=1600&q=80",
    alt: "A print and press workshop in warm light: an ink-stained press, type and printed sheets across the bench.",
    width: 1600,
    height: 1067,
    treatment: DUOTONE_DARK,
  },

  // About, sleeve-craft detail: hands working a printed sheet, standing in for the
  // foil-numbered obi and hand-stamped sleeve craft the label is known for.
  // where-rendered: about, between the people and the catalog-philosophy beats, a
  // ~360px-tall detail figure at full opacity, duotone-treated. Optional accent.
  "about.object.obi": {
    src: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1200&q=80",
    alt: "Hands at a bench working a freshly printed sheet, ink and registration marks visible at the edge.",
    width: 1200,
    height: 800,
    treatment: DUOTONE_DARK,
  },
} as const satisfies Record<string, ImageEntry>;

export type ImageSlot = keyof typeof images;

// Referenced so the documented paper-stock treatment constant is not flagged unused;
// it is the contract for any photographic slot reused inside a printed-insert block.
export const TREATMENTS = {
  espressoDuotone: DUOTONE_DARK,
  paperWarm: TREATMENT_PAPER,
} as const;

/**
 * Resolve an image entry to a concrete { src, alt, width, height, treatment } for
 * next/image. For themed entries it picks the per-theme src and treatment; for static
 * entries it returns the single src and (theme-independent) treatment. Defaults to the
 * canonical "dark" warm-dim stock.
 */
export function getImage(
  slot: ImageSlot,
  theme: "light" | "dark" = "dark"
): ResolvedImage {
  const entry = images[slot] as ImageEntry | undefined;
  if (!entry) {
    throw new Error(
      `Image slot "${String(slot)}" not found in lib/images.ts. Only genuine photograph slots live here; covers, grain, foil, obi, marks, and monograms are build-as-css-svg (see imagery-plan.md).`
    );
  }
  if (isThemed(entry)) {
    return {
      src: theme === "dark" ? entry.dark : entry.light,
      alt: entry.alt,
      width: entry.width,
      height: entry.height,
      treatment: theme === "dark" ? entry.treatmentDark : entry.treatmentLight,
    };
  }
  return {
    src: entry.src,
    alt: entry.alt,
    width: entry.width,
    height: entry.height,
    treatment: entry.treatment,
  };
}

// ThemedImage React component lives in components/ui/themed-image.tsx (JSX requires .tsx).
// Import it from there: import { ThemedImage } from "@/components/ui/themed-image"
