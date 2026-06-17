"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { cn } from "@/lib/utils";
import { Container } from "./container";
import { Button } from "./button";
import { WalletConnectModal } from "@/components/WalletConnectModal";

/*
  NavBar: the real public top nav for every non-admin surface (home, catalog,
  pressing, drop, verify, collector, about). The admin surfaces use AdminShell
  instead; this is the storefront chrome.

  DESIGN.md §5 Navigation + client-decisions §8 + the home/about briefs §7:
    - Substrata wordmark (display face) links Home.
    - Nav links: Catalog (/pressings), Verify (/verify), About (/about).
      "My pressings" / the collector shelf lives in the footer, not the top bar,
      so the bar stays object-first and uncrowded; the wallet action is the one
      affordance on the right.
    - "Connect wallet" is a primary (ink) Button (applies .press-weight) that
      opens the WalletConnectModal, the SAME centered modal the drop and collector
      surfaces use. Open state is held here behind this "use client" boundary.
    - Nav items use the .nav-underline hover (the 2px marigold registration-rule
      underline that scales in; it is NOT a pill background). globals.css owns the
      rule; active items get aria-current="page" + the .active class.
    - Active-route detection via usePathname (Next active-route detection).
    - Skip-to-content link is the FIRST focusable element on the page.
    - Sticky, translucent-but-NOT-glassmorphism top bar on the warm-dim ground:
      a semi-opaque warm ground (color-mix) with a solid fallback, an ink hairline
      beneath, NO backdrop-blur and NO frosted panel (the No-Glow Rule).
    - Mobile: a hamburger opens the toolbox Dialog as a SHEET (the Base UI Dialog
      primitive: warm backdrop, focus trap, Escape, click-outside, mobile
      bottom-sheet), never a clipped popover. Touch targets are >= 44px.
*/

interface NavItem {
  label: string;
  href: string;
  /** Match nested routes under this href for the active rule (e.g. /pressings/[slug]). */
  matchNested?: boolean;
}

interface NavBarProps {
  /** Override the default public nav links. */
  items?: NavItem[];
  /** Hide the nav links + connect action (the stripped chrome verify uses). */
  minimal?: boolean;
  className?: string;
}

const PUBLIC_NAV: NavItem[] = [
  { label: "Catalog", href: "/pressings", matchNested: true },
  { label: "Verify", href: "/verify", matchNested: true },
  { label: "About", href: "/about", matchNested: false },
];

/** The active-route rule: exact match, or a nested match where allowed. Home (/) never matches nested. */
function isItemActive(pathname: string, item: NavItem): boolean {
  if (pathname === item.href) return true;
  if (item.matchNested && item.href !== "/") {
    return pathname.startsWith(item.href + "/");
  }
  return false;
}

function NavBar({ items, minimal = false, className }: NavBarProps) {
  const pathname = usePathname() ?? "/";
  const navItems = items ?? PUBLIC_NAV;

  // The wallet modal open-state lives on this client boundary; the button toggles
  // it and the modal reports a (mocked) connect outcome back here.
  const [walletOpen, setWalletOpen] = React.useState(false);
  // The mobile sheet open-state.
  const [menuOpen, setMenuOpen] = React.useState(false);
  const hamburgerRef = React.useRef<HTMLButtonElement>(null);

  const openWallet = React.useCallback(() => {
    setMenuOpen(false); // close the sheet first if we came from it
    setWalletOpen(true);
  }, []);

  const handleConnect = React.useCallback((walletId: string) => {
    // Demo chrome: the storefront does not own a connection. The drop/collector
    // surfaces drive the real (mocked) connected console; here we simply let the
    // modal run its own idle -> connecting -> close lifecycle.
    void walletId;
  }, []);

  return (
    <>
      {/* Skip-to-content: the FIRST focusable element on every public page. */}
      <a href="#main-content" className="skip-to-content">
        Skip to content
      </a>

      <header
        data-slot="nav-bar"
        className={cn(
          "sticky top-0 z-40 w-full",
          // Translucent-but-not-glassmorphism: a semi-opaque warm ground with a
          // solid fallback, an ink hairline beneath. No backdrop-blur, no frost.
          "bg-[var(--ground)] supports-[color:color-mix(in_oklch,white,black)]:bg-[color-mix(in_oklch,var(--ground)_88%,transparent)]",
          "border-b border-[var(--border-hairline)]",
          className,
        )}
        role="banner"
      >
        <Container>
          <nav
            className="flex h-16 items-center justify-between gap-[var(--space-lg)]"
            aria-label="Main navigation"
          >
            {/* Wordmark -> Home. Display face, the brand's voice at the top left.
                inline-flex + min-h-44 gives a >=44px tap target inside the 64px
                bar (WCAG 2.5.5); the wordmark's visual size is unchanged. */}
            <Link
              href="/"
              className={cn(
                "flex-none press-weight inline-flex min-h-[44px] items-center rounded-[var(--r-xs)]",
                "font-[family-name:var(--font-display)] text-[1.15rem] leading-none",
                "font-extrabold uppercase tracking-[0.08em]",
                "text-[var(--text-hi)] hover:text-[var(--ink-marigold)]",
                "transition-colors duration-[var(--duration-base)] [transition-timing-function:var(--ease-tonearm)]",
                "focus-visible:outline focus-visible:outline-[var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring-offset)]",
              )}
              aria-label="Substrata Sound Works home"
            >
              Substrata
            </Link>

            {!minimal && (
              <>
                {/* Desktop nav links + connect action. */}
                <div className="hidden items-center gap-[var(--space-xl)] md:flex">
                  <ul className="m-0 flex list-none items-center gap-[var(--space-lg)] p-0">
                    {navItems.map((item) => {
                      const active = isItemActive(pathname, item);
                      return (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            aria-current={active ? "page" : undefined}
                            className={cn(
                              // An invisible centered ::before lifts the tap target
                              // to 44px tall inside the 64px bar without moving the
                              // nav-underline ::after (which sits under the label).
                              "nav-underline relative inline-flex items-center",
                              "before:absolute before:left-0 before:right-0 before:top-1/2 before:h-[44px]",
                              "before:-translate-y-1/2 before:content-['']",
                              "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
                              "font-semibold uppercase tracking-[var(--ls-label)]",
                              active && "active",
                            )}
                          >
                            {item.label}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>

                  <Button variant="ink" size="sm" onClick={openWallet}>
                    Connect wallet
                  </Button>
                </div>

                {/* Mobile hamburger: opens the sheet. >= 44px target. */}
                <button
                  ref={hamburgerRef}
                  type="button"
                  onClick={() => setMenuOpen(true)}
                  aria-label="Open navigation menu"
                  aria-haspopup="dialog"
                  aria-expanded={menuOpen}
                  className={cn(
                    "press-weight inline-flex size-11 items-center justify-center md:hidden",
                    "-mr-2 rounded-[var(--r-sm)] text-[var(--text-hi)]",
                    "focus-visible:outline focus-visible:outline-[var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring-offset)]",
                  )}
                  data-slot="mobile-nav-toggle"
                >
                  <Menu className="size-5" aria-hidden="true" />
                </button>
              </>
            )}
          </nav>
        </Container>
      </header>

      {/* ===== Mobile NAV SHEET: the toolbox Dialog primitive as a bottom-sheet.
              Backdrop + focus trap + Escape + click-outside are provided by the
              Base UI Dialog (modal=true). NOT a clipping popover. ===== */}
      {!minimal && (
        <DialogPrimitive.Root open={menuOpen} onOpenChange={setMenuOpen}>
          <DialogPrimitive.Portal>
            {/* Warm scrim, fades in/out. */}
            <DialogPrimitive.Backdrop
              className={cn(
                "fixed inset-0 z-50 bg-[rgba(20,12,8,0.66)] md:hidden",
                "transition-opacity duration-[var(--duration-slow)] [transition-timing-function:var(--ease-tonearm)]",
                "opacity-0 data-[open]:opacity-100 data-[closed]:opacity-0",
              )}
            />
            {/* The sheet: settles up from the bottom edge (translateY). */}
            <DialogPrimitive.Popup
              data-slot="mobile-nav-sheet"
              aria-modal="true"
              finalFocus={hamburgerRef}
              className={cn(
                "fixed inset-x-0 bottom-0 z-50 flex flex-col md:hidden",
                "max-h-[85dvh] rounded-t-[var(--r-md)] outline-none",
                "bg-[var(--surface-2)] text-[var(--text-hi)]",
                "border-t border-[var(--border-hairline)] shadow-[var(--shadow-modal-lift)]",
                "pb-[max(var(--space-lg),env(safe-area-inset-bottom))]",
                "transition-transform duration-[var(--duration-slow)] [transition-timing-function:var(--ease-tonearm)]",
                "data-[closed]:translate-y-full data-[open]:translate-y-0",
              )}
              aria-label="Site navigation"
            >
              <div className="flex items-center justify-between gap-[var(--space-md)] px-[var(--space-lg)] pt-[var(--space-lg)]">
                <DialogPrimitive.Title
                  className={cn(
                    "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
                    "font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-mid)]",
                  )}
                >
                  Substrata
                </DialogPrimitive.Title>
                <DialogPrimitive.Close
                  className={cn(
                    "press-weight inline-flex size-11 items-center justify-center -mr-2",
                    "rounded-[var(--r-sm)] text-[var(--text-hi)]",
                    "focus-visible:outline focus-visible:outline-[var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring-offset)]",
                  )}
                  aria-label="Close navigation menu"
                >
                  <X className="size-5" aria-hidden="true" />
                </DialogPrimitive.Close>
              </div>

              <ul className="m-0 flex list-none flex-col gap-[2px] p-[var(--space-md)]">
                {navItems.map((item) => {
                  const active = isItemActive(pathname, item);
                  return (
                    <li key={item.href}>
                      <DialogPrimitive.Close
                        render={
                          <Link
                            href={item.href}
                            aria-current={active ? "page" : undefined}
                          />
                        }
                        className={cn(
                          "flex min-h-[44px] items-center rounded-[var(--r-sm)] px-[var(--space-md)]",
                          "font-[family-name:var(--font-display)] text-[length:var(--fs-title)]",
                          "font-bold uppercase tracking-[var(--ls-label)]",
                          active ? "text-[var(--ink-marigold)]" : "text-[var(--text-hi)]",
                          "transition-colors duration-[var(--duration-base)] [transition-timing-function:var(--ease-tonearm)]",
                          "hover:bg-[var(--surface-1)]",
                          "focus-visible:outline focus-visible:outline-[var(--focus-ring)] focus-visible:outline-offset-[calc(-1*var(--focus-ring-offset))]",
                        )}
                      >
                        {item.label}
                      </DialogPrimitive.Close>
                    </li>
                  );
                })}
              </ul>

              <div className="px-[var(--space-md)] pb-[var(--space-xs)]">
                <Button variant="ink" onClick={openWallet} className="w-full">
                  Connect wallet
                </Button>
              </div>
            </DialogPrimitive.Popup>
          </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
      )}

      {/* The wallet / network picker: the shared centered modal. */}
      {!minimal && (
        <WalletConnectModal
          open={walletOpen}
          onOpenChange={setWalletOpen}
          onConnect={handleConnect}
          networkName="Polygon"
        />
      )}
    </>
  );
}

// PUBLIC_NAV and isItemActive are internal to this module (no external
// consumer); they stay unexported so the public surface is just <NavBar>.
export { NavBar };
export type { NavItem, NavBarProps };
