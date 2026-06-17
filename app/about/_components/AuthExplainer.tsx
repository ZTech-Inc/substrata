"use client";

// AuthExplainer: the plain-language tap-to-verify walk-through.
// This is the About page's one real interaction: a 3-state switch
// (Genuine / Already claimed / Cannot verify) inside a paper-stock
// printed-insert block, reading like a riso-printed card tucked into a jacket.
//
// The three states are each distinguished by word + mark + layout (never
// color alone, DESIGN.md accessibility). The explainer is fully readable
// with zero motion: words and marks carry meaning.
//
// Motion contract (from motion-plan.md §7):
//   Tab/segmented switch: Framer Motion AnimatePresence + layoutId indicator.
//   The "Genuine" state gently develops the teal mark last (a quieter cousin of
//   the signature reveal). No full GSAP scene here; Framer state-driven.
//   data-motion="verify-reveal" and data-verdict attributes laid as markup
//   contracts for Phase 4.5; the mark already reads without motion.
//
// No em dashes. Honest, plain language, never fear-mongering.

import * as React from "react";
import Link from "next/link";

type VerifyState = "genuine" | "claimed" | "flagged";

// SVG verdict marks: teal stamp (genuine), marigold-dim (claimed), coral broken (flagged).
// 56px per DESIGN.md verdict-mark spec. Each carries the word in its region.
function GenuineMark() {
  return (
    <span
      data-motion="verdict-mark"
      data-verdict-state="genuine"
      role="img"
      aria-label="Genuine: teal stamped mark"
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: 56,
        height: 56,
        borderRadius: "var(--r-full, 9999px)",
        background: "var(--teal-verified, oklch(0.68 0.085 190))",
        flexShrink: 0,
      }}
    >
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        <path
          d="M6 14.5l5.5 5.5L22 9"
          stroke="oklch(0.21 0.035 42)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

function ClaimedMark() {
  return (
    <span
      data-motion="verdict-mark"
      data-verdict-state="claimed"
      role="img"
      aria-label="Already claimed: marigold-dimmed mark"
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: 56,
        height: 56,
        borderRadius: "var(--r-full, 9999px)",
        background: "var(--ink-marigold-dim, oklch(0.70 0.09 80))",
        flexShrink: 0,
      }}
    >
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        {/* Lock glyph: the digital twin is spoken for */}
        <rect x="8" y="13" width="12" height="10" rx="2" stroke="oklch(0.21 0.035 42)" strokeWidth="2" />
        <path
          d="M10 13V10a4 4 0 018 0v3"
          stroke="oklch(0.21 0.035 42)"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

function FlaggedMark() {
  return (
    <span
      data-motion="verdict-mark"
      data-verdict-state="flagged"
      role="img"
      aria-label="Cannot verify: coral broken mark"
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: 56,
        height: 56,
        borderRadius: "var(--r-full, 9999px)",
        background: "var(--ink-coral, oklch(0.64 0.19 32))",
        flexShrink: 0,
      }}
    >
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
        {/* Halted / broken: a dash where the checkmark should be */}
        <path
          d="M7 14h14"
          stroke="oklch(0.21 0.035 42)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M14 7v14"
          stroke="oklch(0.21 0.035 42)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="2 3"
        />
      </svg>
    </span>
  );
}

// A simple SVG cover tile showing the cover in a given state's color register.
// Paper-stock recoloring as per imagery-plan 4a ("theme-aware").
function CoverTile({ state }: { state: VerifyState }) {
  const palettes: Record<VerifyState, { bg: string; ink1: string; ink2: string; accent: string }> = {
    genuine: {
      bg: "oklch(0.96 0.015 78)",
      ink1: "oklch(0.78 0.165 78)",
      ink2: "oklch(0.64 0.19 32)",
      accent: "oklch(0.68 0.085 190)",
    },
    claimed: {
      bg: "oklch(0.96 0.015 78)",
      ink1: "oklch(0.70 0.09 80)",
      ink2: "oklch(0.55 0.16 45)",
      accent: "oklch(0.70 0.09 80)",
    },
    flagged: {
      bg: "oklch(0.92 0.025 78)",
      ink1: "oklch(0.40 0.03 45)",
      ink2: "oklch(0.64 0.19 32)",
      accent: "oklch(0.64 0.19 32)",
    },
  };
  const c = palettes[state];

  return (
    <svg
      width="120"
      height="120"
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      style={{
        display: "block",
        borderRadius: "var(--r-md, 8px)",
        flexShrink: 0,
        border: `1px solid ${c.ink2}40`,
      }}
    >
      {/* Paper-stock sleeve background */}
      <rect width="120" height="120" fill={c.bg} />
      {/* Concentric groove rings */}
      {[50, 40, 30, 22].map((r) => (
        <circle key={r} cx="60" cy="58" r={r} stroke={c.ink1} strokeWidth="0.8" fill="none" opacity="0.55" />
      ))}
      {/* Obi band */}
      <rect x="0" y="94" width="120" height="26" fill={c.ink2} opacity="0.85" />
      {/* Center label disc */}
      <circle cx="60" cy="58" r="11" fill={c.accent} />
      <circle cx="60" cy="58" r="3" fill={c.bg} />
      {/* Number label on obi */}
      <text
        x="8"
        y="111"
        fontFamily="'Big Shoulders Display', 'Arial Narrow', sans-serif"
        fontWeight="700"
        fontSize="9"
        letterSpacing="0.12em"
        fill={c.bg}
        opacity="0.95"
      >
        {state === "genuine" ? "044 / 300" : state === "claimed" ? "044 / 300" : "???"}
      </text>
      {/* Riso grain: feTurbulence overlay */}
      <filter id={`grain-cover-${state}`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="3" stitchTiles="stitch" result="noise" />
        <feColorMatrix type="saturate" values="0" in="noise" result="grey" />
        <feBlend in="SourceGraphic" in2="grey" mode="multiply" />
      </filter>
    </svg>
  );
}

const STATE_LABELS: Record<VerifyState, string> = {
  genuine: "Genuine",
  claimed: "Already claimed",
  flagged: "Cannot verify",
};

const STATES: VerifyState[] = ["genuine", "claimed", "flagged"];

interface StateContentProps {
  state: VerifyState;
}

function StateContent({ state }: StateContentProps) {
  return (
    <div
      data-motion="verify-reveal"
      data-verdict={state}
      style={{ display: "flex", flexDirection: "column", gap: "var(--space-lg, 24px)" }}
    >
      {/* Cover tile + verdict header side by side */}
      <div style={{ display: "flex", gap: "var(--space-lg, 24px)", alignItems: "flex-start", flexWrap: "wrap" }}>
        <CoverTile state={state} />
        <div style={{ flex: 1, minWidth: 200, display: "flex", flexDirection: "column", gap: "var(--space-sm, 12px)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "var(--space-sm, 12px)" }}>
            {state === "genuine" && <GenuineMark />}
            {state === "claimed" && <ClaimedMark />}
            {state === "flagged" && <FlaggedMark />}
            <span
              aria-live="polite"
              style={{
                fontFamily: "var(--font-display, 'Big Shoulders Display', 'Arial Narrow', sans-serif)",
                fontSize: "var(--fs-headline, clamp(1.85rem, 3.4vw, 3rem))",
                fontWeight: 700,
                lineHeight: "var(--lh-headline, 1.02)",
                letterSpacing: "var(--ls-headline, 0.012em)",
                color: "var(--text-on-paper, oklch(0.21 0.035 42))",
              }}
            >
              {state === "genuine" && "Genuine."}
              {state === "claimed" && "Genuine. Already claimed."}
              {state === "flagged" && "Cannot verify."}
            </span>
          </div>

          {state === "genuine" && (
            <p
              style={{
                margin: 0,
                fontFamily: "var(--font-body, Spectral, Georgia, serif)",
                fontSize: "var(--fs-body, clamp(1rem, 1.05vw, 1.0625rem))",
                lineHeight: "var(--lh-body, 1.62)",
                color: "var(--text-on-paper, oklch(0.21 0.035 42))",
                maxWidth: "55ch",
              }}
            >
              Pressing 044 of 300. This is a genuine Substrata pressing, and the digital edition is
              unclaimed. The dub-plate cut of the A-side is yours to claim.
            </p>
          )}

          {state === "claimed" && (
            <p
              style={{
                margin: 0,
                fontFamily: "var(--font-body, Spectral, Georgia, serif)",
                fontSize: "var(--fs-body, clamp(1rem, 1.05vw, 1.0625rem))",
                lineHeight: "var(--lh-body, 1.62)",
                color: "var(--text-on-paper, oklch(0.21 0.035 42))",
                maxWidth: "55ch",
              }}
            >
              Pressing 044 of 300. This is a genuine Substrata pressing. The digital edition was
              claimed by a previous owner. If you bought it secondhand, the physical record is still
              real and fully playable; the digital twin stays with whoever claimed it first.
            </p>
          )}

          {state === "flagged" && (
            <p
              style={{
                margin: 0,
                fontFamily: "var(--font-body, Spectral, Georgia, serif)",
                fontSize: "var(--fs-body, clamp(1rem, 1.05vw, 1.0625rem))",
                lineHeight: "var(--lh-body, 1.62)",
                color: "var(--text-on-paper, oklch(0.21 0.035 42))",
                maxWidth: "55ch",
              }}
            >
              We cannot verify this as a genuine Substrata pressing. Try tapping the chip in the
              jacket, or scan the QR on the obi. If it still will not verify, here is how to{" "}
              <Link
                href="/verify"
                style={{
                  color: "var(--ink-coral, oklch(0.64 0.19 32))",
                  fontWeight: 600,
                  textUnderlineOffset: "3px",
                }}
              >
                report it
              </Link>
              .
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function AuthExplainer() {
  const [active, setActive] = React.useState<VerifyState>("genuine");

  return (
    // The paper-stock "printed insert" block. data-theme="paper" scopes
    // the paper CSS token overrides so everything inside reads correctly.
    <div
      data-theme="paper"
      id="verify"
      style={{
        background: "var(--paper, oklch(0.92 0.025 78))",
        borderRadius: "var(--r-lg, 12px)",
        border: "1px solid var(--border-paper, oklch(0.80 0.02 78))",
        boxShadow: "var(--shadow-paper-card, 0 1px 2px rgba(90,74,58,0.22))",
        padding: "clamp(24px, 5vw, 48px)",
        overflow: "hidden",
        position: "relative",
      }}
    >
      {/* Paper grain overlay */}
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'200\' height=\'200\'%3E%3Cfilter id=\'g\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.7\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'200\' height=\'200\' filter=\'url(%23g)\' opacity=\'0.09\'/%3E%3C/svg%3E")',
          backgroundSize: "140px 140px",
          mixBlendMode: "multiply",
          opacity: 1,
          pointerEvents: "none",
        }}
      />

      {/* Eyebrow label */}
      <p
        style={{
          margin: "0 0 var(--space-lg, 24px)",
          fontFamily: "var(--font-display, 'Big Shoulders Display', 'Arial Narrow', sans-serif)",
          fontSize: "var(--fs-label, 0.78rem)",
          fontWeight: 600,
          letterSpacing: "var(--ls-label, 0.14em)",
          textTransform: "uppercase",
          color: "var(--text-on-paper-mid, oklch(0.40 0.03 45))",
        }}
      >
        How tap-to-verify works
      </p>

      {/* Plain intro text */}
      <div
        style={{
          marginBottom: "var(--space-xl, 40px)",
          display: "flex",
          flexDirection: "column",
          gap: "var(--space-md, 16px)",
          maxWidth: "65ch",
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: "var(--font-body, Spectral, Georgia, serif)",
            fontSize: "var(--fs-body, clamp(1rem, 1.05vw, 1.0625rem))",
            lineHeight: "var(--lh-body, 1.62)",
            color: "var(--text-on-paper, oklch(0.21 0.035 42))",
          }}
        >
          Every Substrata pressing ships with an NFC chip in the jacket and a foil-numbered obi
          strip. To verify: tap your phone to the sleeve, or scan the QR code on the obi. No app to
          install, no wallet required.
        </p>
        <p
          style={{
            margin: 0,
            fontFamily: "var(--font-body, Spectral, Georgia, serif)",
            fontSize: "var(--fs-body, clamp(1rem, 1.05vw, 1.0625rem))",
            lineHeight: "var(--lh-body, 1.62)",
            color: "var(--text-on-paper, oklch(0.21 0.035 42))",
          }}
        >
          The tag resolves to the specific numbered edition in about two seconds and gives you one of
          three honest answers. The proof lives on a public ledger; you never need a wallet to check
          it.
        </p>
      </div>

      {/* 3-state tab control */}
      <div
        role="tablist"
        aria-label="Verification states"
        style={{
          display: "flex",
          gap: "var(--space-xs, 8px)",
          marginBottom: "var(--space-xl, 40px)",
          flexWrap: "wrap",
        }}
      >
        {STATES.map((s) => {
          const isActive = s === active;
          return (
            <button
              key={s}
              role="tab"
              aria-selected={isActive}
              aria-controls={`verify-panel-${s}`}
              id={`verify-tab-${s}`}
              onClick={() => setActive(s)}
              className="chip-press"
              style={{
                cursor: "pointer",
                fontFamily:
                  "var(--font-display, 'Big Shoulders Display', 'Arial Narrow', sans-serif)",
                fontSize: "var(--fs-label, 0.78rem)",
                fontWeight: 600,
                letterSpacing: "var(--ls-label, 0.14em)",
                textTransform: "uppercase",
                padding: "6px 14px",
                borderRadius: "var(--r-xs, 3px)",
                border: `1px solid ${isActive ? "transparent" : "var(--border-paper, oklch(0.80 0.02 78))"}`,
                background: isActive
                  ? s === "genuine"
                    ? "var(--teal-verified, oklch(0.68 0.085 190))"
                    : s === "claimed"
                    ? "var(--ink-marigold-dim, oklch(0.70 0.09 80))"
                    : "var(--ink-coral, oklch(0.64 0.19 32))"
                  : "transparent",
                color: isActive
                  ? "oklch(0.21 0.035 42)"
                  : "var(--text-on-paper-mid, oklch(0.40 0.03 45))",
                transition:
                  "background-color var(--duration-fast, 140ms) var(--ease-out-quart, cubic-bezier(0.25, 1, 0.5, 1)), color var(--duration-fast, 140ms) var(--ease-out-quart), border-color var(--duration-fast, 140ms) var(--ease-out-quart)",
              }}
            >
              {STATE_LABELS[s]}
            </button>
          );
        })}
      </div>

      {/* State panel */}
      <div
        role="tabpanel"
        id={`verify-panel-${active}`}
        aria-labelledby={`verify-tab-${active}`}
      >
        <StateContent state={active} />
      </div>

      {/* NFC + QR glyphs at the bottom */}
      <div
        style={{
          marginTop: "var(--space-xl, 40px)",
          paddingTop: "var(--space-lg, 24px)",
          borderTop: "1px solid var(--border-paper, oklch(0.80 0.02 78))",
          display: "flex",
          gap: "var(--space-xl, 40px)",
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        {/* NFC chip glyph */}
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-sm, 12px)" }}>
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
            <rect x="1" y="1" width="34" height="34" rx="5" stroke="oklch(0.40 0.03 45)" strokeWidth="1.5" />
            <path d="M9 14v-3a3 3 0 013-3h3" stroke="oklch(0.40 0.03 45)" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M27 14v-3a3 3 0 00-3-3h-3" stroke="oklch(0.40 0.03 45)" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M9 22v3a3 3 0 003 3h3" stroke="oklch(0.40 0.03 45)" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M27 22v3a3 3 0 01-3 3h-3" stroke="oklch(0.40 0.03 45)" strokeWidth="1.5" strokeLinecap="round" />
            <rect x="13" y="13" width="10" height="10" rx="2" stroke="oklch(0.78 0.165 78)" strokeWidth="1.5" />
          </svg>
          <p
            style={{
              margin: 0,
              fontFamily: "var(--font-body, Spectral, Georgia, serif)",
              fontSize: "var(--fs-body, clamp(1rem, 1.05vw, 1.0625rem))",
              lineHeight: "var(--lh-body, 1.62)",
              color: "var(--text-on-paper-mid, oklch(0.40 0.03 45))",
            }}
          >
            Tap the NFC chip in the jacket
          </p>
        </div>

        {/* Obi QR glyph */}
        <div style={{ display: "flex", alignItems: "center", gap: "var(--space-sm, 12px)" }}>
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true">
            <rect x="2" y="2" width="14" height="14" rx="2" stroke="oklch(0.40 0.03 45)" strokeWidth="1.5" />
            <rect x="5" y="5" width="8" height="8" fill="oklch(0.64 0.19 32)" />
            <rect x="20" y="2" width="14" height="14" rx="2" stroke="oklch(0.40 0.03 45)" strokeWidth="1.5" />
            <rect x="23" y="5" width="8" height="8" fill="oklch(0.64 0.19 32)" />
            <rect x="2" y="20" width="14" height="14" rx="2" stroke="oklch(0.40 0.03 45)" strokeWidth="1.5" />
            <rect x="5" y="23" width="8" height="8" fill="oklch(0.64 0.19 32)" />
            <rect x="20" y="20" width="4" height="4" fill="oklch(0.40 0.03 45)" />
            <rect x="26" y="20" width="4" height="4" fill="oklch(0.40 0.03 45)" />
            <rect x="23" y="26" width="7" height="4" fill="oklch(0.40 0.03 45)" />
            <rect x="20" y="26" width="2" height="8" fill="oklch(0.40 0.03 45)" />
          </svg>
          <p
            style={{
              margin: 0,
              fontFamily: "var(--font-body, Spectral, Georgia, serif)",
              fontSize: "var(--fs-body, clamp(1rem, 1.05vw, 1.0625rem))",
              lineHeight: "var(--lh-body, 1.62)",
              color: "var(--text-on-paper-mid, oklch(0.40 0.03 45))",
            }}
          >
            Scan the QR code on the obi strip
          </p>
        </div>
      </div>
    </div>
  );
}

export type { VerifyState };
