import * as React from "react";
import { NavBar } from "@/components/ui/nav-bar";
import { Footer } from "@/components/ui/footer";

/*
  SiteChrome: the shared wrapper for every PUBLIC (non-admin) surface. It composes
  the storefront chrome once so each public page wraps only its body:

      <SiteChrome>
        ... page body ...
      </SiteChrome>

  Structure: <NavBar/> + <main id="main-content"> + <Footer/>.

  - The <main> is the skip-to-content target (NavBar renders the skip link as the
    first focusable element; it points at #main-content here). tabIndex={-1} makes
    the region focusable so the skip link lands on it.
  - minimalNav: when true, the nav renders STRIPPED (wordmark only, no links, no
    connect action, no mobile sheet) and the footer is omitted, for the focused
    /verify chrome where a non-crypto walk-in must not be shown wallet/connect or
    catalog distractions while reading a verdict (verify brief; client-decisions
    §3 "no financial framing").

  This is a server component; the only client boundary is inside NavBar (the
  wallet-modal + mobile-sheet open state). The admin surfaces use AdminShell, not
  this; SiteChrome is the public counterpart.

  A warm paper-grain overlay sits behind the content so the espresso/oxblood
  ground reads as worn jacket cardboard, not flat digital black (DESIGN.md §1,
  the visible-grain fidelity floor). It is pointer-events:none and decorative.
*/

interface SiteChromeProps {
  children: React.ReactNode;
  /** Strip the nav to the wordmark and drop the footer (the focused verify chrome). */
  minimalNav?: boolean;
  /** Extra classes on the <main> content region. */
  mainClassName?: string;
}

function SiteChrome({ children, minimalNav = false, mainClassName }: SiteChromeProps) {
  return (
    <div
      data-slot="site-chrome"
      className="relative isolate flex min-h-[100dvh] flex-col bg-[var(--ground)] text-[var(--text-hi)]"
    >
      {/* Decorative warm paper grain over the ground. Behind everything. */}
      <span aria-hidden="true" className="grain-overlay -z-10" />

      <NavBar minimal={minimalNav} />

      <main
        id="main-content"
        tabIndex={-1}
        className={["flex-1 outline-none", mainClassName].filter(Boolean).join(" ")}
      >
        {children}
      </main>

      {!minimalNav && <Footer />}
    </div>
  );
}

export { SiteChrome };
export type { SiteChromeProps };
