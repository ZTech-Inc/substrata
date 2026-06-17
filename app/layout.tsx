import type { Metadata } from "next";
// next/font/google: the three DESIGN.md brand typefaces.
// Big_Shoulders = "Big Shoulders Display" on Google Fonts, the letterpressed
//   display/poster grotesque (condensed, high ink-presence, industrial authority).
// Spectral = the inked editorial serif (sturdy, screen-first, warm, long-reading).
// Spline_Sans_Mono = the data instrument (warm humanist monospace, rounded terminals,
//   scoped strictly to on-chain data, never the brand voice or body copy).
import { Big_Shoulders, Spectral, Spline_Sans_Mono } from "next/font/google";
import "./globals.css";

const bigShouldersDisplay = Big_Shoulders({
  subsets: ["latin"],
  variable: "--font-display",
  // Load weights used in DESIGN.md: 600 (label), 700 (headline), 800 (display)
  weight: ["600", "700", "800"],
  display: "swap",
  // Next.js cannot compute fallback-metric overrides for this condensed face:
  // it looks up camelCase("Big Shoulders") = "bigShoulders" in capsize-font-metrics.json,
  // but the entry is "bigShouldersDisplay". CLS is verified 0 so the absence of
  // computed override metrics has no layout-shift cost. Providing an explicit
  // fallback array bypasses the lookup in both webpack and Turbopack build paths;
  // adjustFontFallback: false handles webpack as a belt-and-suspenders guard.
  fallback: ["Impact", "Arial Narrow", "Arial", "sans-serif"],
  adjustFontFallback: false,
});

const spectral = Spectral({
  subsets: ["latin"],
  variable: "--font-body",
  // Load weights used: 400 (body), 600 (title)
  weight: ["400", "600"],
  display: "swap",
  style: ["normal", "italic"],
});

const splineSansMono = Spline_Sans_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  // 500 per DESIGN.md mono spec; 400 as fallback. Italic omitted: never used
  // (mono is scoped to on-chain data primitives only, always upright).
  weight: ["400", "500"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Substrata Sound Works",
  description: "Phygital authentication and utility platform for limited vinyl pressings.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={[
        bigShouldersDisplay.variable,
        spectral.variable,
        splineSansMono.variable,
      ].join(" ")}
    >
      <body>
        {children}
      </body>
    </html>
  );
}
