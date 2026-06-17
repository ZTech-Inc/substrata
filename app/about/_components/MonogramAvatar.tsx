"use client";

// MonogramAvatar: warm letterpress monogram tile for the About people section.
// The imagery plan (4h) specifies this as the deliberate on-brand treatment for
// the crew, not a fallback: the brand rejects stock-studio portrait energy, so a
// letterpress monogram on a Surface-1/oxblood tile is the correct primary.
// No portrait slot is created to avoid a 404 risk; monograms ARE the design.
//
// Each person gets a deterministic ink pairing from their seed (initials hash).
// Big Shoulders Display initials, riso misregistration offset for the signature,
// soft-square corners (r-md), visible grain via the grain-overlay class.
// Full-round (r-full) reserved for literal circles only; this is r-md.

import * as React from "react";
import { cn } from "@/lib/utils";

// Deterministic ink pairing from a name seed, within the two-ink palette.
// Returns a pair of OKLCH strings: [bg, label ink].
function deriveInkPair(seed: string): [string, string] {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash + seed.charCodeAt(i)) | 0;
  }
  const pairs: Array<[string, string]> = [
    // marigold bg, espresso initials
    ["oklch(0.78 0.165 78)", "oklch(0.21 0.035 42)"],
    // coral bg, espresso initials
    ["oklch(0.64 0.19 32)", "oklch(0.21 0.035 42)"],
    // overprint bg, text-hi initials
    ["oklch(0.55 0.16 45)", "oklch(0.94 0.02 80)"],
    // surface-1 bg, marigold initials
    ["oklch(0.30 0.045 45)", "oklch(0.78 0.165 78)"],
    // oxblood bg, coral initials
    ["oklch(0.27 0.06 30)", "oklch(0.64 0.19 32)"],
  ];
  return pairs[Math.abs(hash) % pairs.length];
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

interface MonogramAvatarProps {
  name: string;
  /** Visual size in px. Defaults to 72. */
  size?: number;
  className?: string;
}

export function MonogramAvatar({ name, size = 72, className }: MonogramAvatarProps) {
  const letters = initials(name);
  const [bg, fg] = deriveInkPair(name);
  // The riso misregistration offset: a 1px shadow in the secondary ink for the
  // signature overprint feel, applied at a named moment (the person's mark).
  const shadowColor =
    fg === "oklch(0.21 0.035 42)"
      ? "oklch(0.64 0.19 32)"
      : "oklch(0.78 0.165 78)";

  return (
    <span
      role="img"
      aria-label={`${name}, letterpress monogram`}
      className={cn(
        "relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden",
        "rounded-[var(--r-md)]",
        className
      )}
      style={{ width: size, height: size, background: bg }}
    >
      {/* Grain overlay: a CSS SVG feTurbulence grain baked as a data-URI for the dim stock. */}
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'200\' height=\'200\'%3E%3Cfilter id=\'grain\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.65\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'200\' height=\'200\' filter=\'url(%23grain)\' opacity=\'0.12\'/%3E%3C/svg%3E")',
          backgroundSize: "120px 120px",
          mixBlendMode: "overlay",
          opacity: 0.5,
          borderRadius: "inherit",
        }}
      />
      {/* Letterpress initials with riso misregistration shadow */}
      <span
        aria-hidden="true"
        style={{
          position: "relative",
          fontFamily: "var(--font-display, 'Big Shoulders Display', 'Arial Narrow', sans-serif)",
          fontSize: size * 0.38,
          fontWeight: 800,
          letterSpacing: "0.01em",
          lineHeight: 1,
          color: fg,
          textShadow: `1px 1px 0 ${shadowColor}`,
          userSelect: "none",
        }}
      >
        {letters}
      </span>
    </span>
  );
}
