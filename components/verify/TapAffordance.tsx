// components/verify/TapAffordance.tsx
//
// The "tap the sleeve" affordance illustration for the /verify entry (imagery-plan
// §4d: a drawn NFC-chip glyph + a phone-to-jacket motif, SVG, in the ink palette,
// soft-square, never a generic stock icon). Most real arrivals are a physical NFC
// tap or an obi-QR scan, so the entry leads with this object motif: a record jacket
// with a foil-numbered obi strip, a phone held to the sleeve, and the NFC chip's
// radiating waves. It is decorative (the heading and copy carry meaning) and
// recolors on the warm-dim ground only (Verify is warm-dim, no paper counterpart).

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TapAffordanceProps {
  className?: string;
}

// Concrete token companions for the inline SVG (mirrors globals.css).
const OXBLOOD = "#3D2622";
const ESPRESSO = "#2B211B";
const SURFACE_1 = "#43352B";
const MARIGOLD = "#F0A52B";
const CORAL = "#E5563D";
const OVERPRINT = "#C7592A";
const TEXT_HI = "#F2E9D8";
const TEXT_LOW = "#9A8E7C";

export function TapAffordance({ className }: TapAffordanceProps) {
  return (
    <svg
      viewBox="0 0 220 220"
      className={cn("block h-full w-full select-none", className)}
      role="img"
      aria-label="A phone held to a record jacket's foil-numbered obi strip, the chip in the sleeve sending three rings to the phone."
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <clipPath id="tap-jacket-clip">
          <rect x="18" y="26" width="118" height="118" rx="8" />
        </clipPath>
        {/* foil sheen built within the ink palette, never iridescent */}
        <linearGradient id="tap-foil" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={MARIGOLD} stopOpacity="0.5" />
          <stop offset="50%" stopColor="#E8C66A" stopOpacity="0.95" />
          <stop offset="100%" stopColor={MARIGOLD} stopOpacity="0.55" />
        </linearGradient>
      </defs>

      {/* ---- the record jacket ---- */}
      <g clipPath="url(#tap-jacket-clip)">
        <rect x="18" y="26" width="118" height="118" fill={OXBLOOD} />
        {/* an asymmetric riso color field (the base ink) */}
        <rect x="18" y="26" width="118" height="74" fill={CORAL} opacity="0.9" />
        {/* the second-ink band, with a 1.5px misregistration nudge (the signature) */}
        <rect
          x="19.5"
          y="78"
          width="118"
          height="30"
          fill={MARIGOLD}
          opacity="0.92"
          style={{ mixBlendMode: "multiply" }}
        />
        {/* overprint accent stripe where the inks cross */}
        <rect x="18" y="96" width="118" height="4" fill={OVERPRINT} opacity="0.85" />
        {/* concentric grooves + center-label disc (the only round element) */}
        <g stroke={ESPRESSO} fill="none" opacity="0.5">
          <circle cx="68" cy="74" r="30" strokeWidth="1" />
          <circle cx="68" cy="74" r="24" strokeWidth="1" />
          <circle cx="68" cy="74" r="18" strokeWidth="1" />
        </g>
        <circle cx="68" cy="74" r="11" fill={TEXT_HI} stroke={ESPRESSO} strokeWidth="0.6" />
        <circle cx="68" cy="74" r="9" fill="none" stroke={MARIGOLD} strokeWidth="1.4" />
        <circle cx="68" cy="74" r="1.4" fill={ESPRESSO} />
        {/* the foil-numbered obi strip across the lower third */}
        <rect x="18" y="120" width="118" height="20" fill={CORAL} opacity="0.96" />
        <rect x="18" y="120" width="118" height="3" fill="url(#tap-foil)" />
        <g stroke={ESPRESSO} strokeWidth="0.7" opacity="0.6">
          <line x1="30" y1="124" x2="30" y2="136" />
          <line x1="44" y1="124" x2="44" y2="136" />
          <line x1="58" y1="124" x2="58" y2="136" />
        </g>
        {/* the obi number, hand-set: 044 (matches the brief's numbered match) */}
        <text
          x="118"
          y="134"
          textAnchor="end"
          fontFamily="'Big Shoulders Display', 'Arial Narrow', sans-serif"
          fontSize="13"
          fontWeight="700"
          fill={ESPRESSO}
        >
          044
        </text>
      </g>
      {/* jacket frame */}
      <rect x="18" y="26" width="118" height="118" rx="8" fill="none" stroke={ESPRESSO} strokeWidth="2" />

      {/* ---- the phone held to the sleeve ---- */}
      <g>
        <rect
          x="120"
          y="78"
          width="74"
          height="120"
          rx="12"
          fill={SURFACE_1}
          stroke={ESPRESSO}
          strokeWidth="2"
        />
        <rect x="127" y="90" width="60" height="96" rx="6" fill={ESPRESSO} />
        {/* speaker notch */}
        <rect x="146" y="84" width="22" height="3" rx="1.5" fill={ESPRESSO} />
        {/* NFC chip glyph on the phone screen: nested soft-square brackets + dot */}
        <g stroke={MARIGOLD} fill="none" strokeWidth="2.4" strokeLinecap="round">
          <path d="M150 120 q-8 0 -8 8 v8" />
          <path d="M164 120 q8 0 8 8 v8" />
          <path d="M150 156 q-8 0 -8 -8" />
          <path d="M164 156 q8 0 8 -8" />
        </g>
        <rect x="151" y="129" width="12" height="18" rx="3" fill={MARIGOLD} opacity="0.92" />
      </g>

      {/* ---- the chip sending three rings from the sleeve to the phone ---- */}
      <g fill="none" stroke={MARIGOLD} strokeLinecap="round">
        <path d="M104 92 a18 18 0 0 1 0 36" strokeWidth="2.6" opacity="0.95" />
        <path d="M110 84 a28 28 0 0 1 0 52" strokeWidth="2.2" opacity="0.6" />
        <path d="M116 76 a38 38 0 0 1 0 68" strokeWidth="1.8" opacity="0.32" />
      </g>

      {/* a small grounding caption mark under the scene: "TAP" tick, hand-set feel */}
      <text
        x="77"
        y="170"
        textAnchor="middle"
        fontFamily="'Big Shoulders Display', 'Arial Narrow', sans-serif"
        fontSize="11"
        fontWeight="600"
        letterSpacing="2"
        fill={TEXT_LOW}
      >
        TAP THE SLEEVE
      </text>
    </svg>
  );
}

export default TapAffordance;
