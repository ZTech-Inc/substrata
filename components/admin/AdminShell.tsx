"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Disc3,
  Send,
  Coins,
  ScanLine,
  Menu,
  Store,
  type LucideIcon,
} from "lucide-react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { cn } from "@/lib/utils";

/*
  AdminShell: the persistent operator chrome wrapping every /admin/* route
  (briefs/admin.md §5a). A warm-dim LEFT SIDEBAR + a slim TOPBAR framing a
  warm-paper data canvas. The shell stays warm-dim espresso/oxblood for brand
  continuity; the content area is scoped to the paper stock so the data reads
  ink-on-warm-paper while the chrome stays dim (client-decisions item 3 + 9c).
  This is a label's back office under a fluorescent tube, NOT clinical white SaaS.

  WHAT THIS SHELL GUARANTEES (the foundation contract):
    - Skip-to-content link is the FIRST focusable element on the page, targeting
      the #main-content canvas.
    - Sidebar: the Substrata wordmark (links to public Home), then 5 nav items,
      each a Label-type item (Big Shoulders Display, uppercase, 0.14em tracking,
      text-mid at rest -> text-hi on hover/active) + a lucide icon. The ACTIVE
      item carries a 2px MARIGOLD EDGE RULE (the overprint registration mark),
      NOT a filled pill background. A coral ALERT PIP appears on a nav item whose
      surface needs attention. Active item is detected from the route via
      usePathname (Next active-route detection).
    - Sidebar foot: a low-emphasis "Operating as Naomi Castille" line and a
      "Back to the shop" link to /.
    - Topbar: the current surface title, an optional breadcrumb, a calm
      "Polygon mainnet" chip (plain, not a flashing network badge), and a small
      identity avatar. The mobile hamburger lives here.
    - Mobile: at narrow the sidebar collapses behind the hamburger and opens as a
      LEFT-SLIDE mobile SHEET with a backdrop, focus trap, Escape, and click-
      outside (the Base UI Dialog primitive provides all four). Touch targets are
      >= 44px. Skip-to-content stays first in DOM order.

  Data is structural/route-derived; the optional `alerts` prop lets a surface
  light a nav pip (e.g. Verifications has a live flagged cluster) without any
  seed-data dependency here.
*/

interface AdminNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Match nested routes under this href (the active rule). */
  matchNested?: boolean;
}

const ADMIN_NAV: AdminNavItem[] = [
  { label: "Hub", href: "/admin", icon: LayoutDashboard, matchNested: false },
  { label: "Collections", href: "/admin/collections", icon: Disc3, matchNested: true },
  { label: "Allowlists & airdrops", href: "/admin/allowlists", icon: Send, matchNested: true },
  { label: "Royalties", href: "/admin/royalties", icon: Coins, matchNested: true },
  { label: "Verifications", href: "/admin/verifications", icon: ScanLine, matchNested: true },
];

/** Which nav hrefs carry a coral alert pip. Keyed by href. */
type AdminAlerts = Partial<Record<string, boolean>>;

interface AdminShellProps {
  children: React.ReactNode;
  /**
   * Surfaces needing attention, keyed by nav href (e.g. { "/admin/verifications": true }).
   * Lights a coral pip on that nav item. Optional; defaults to none.
   */
  alerts?: AdminAlerts;
  /** The operator identity shown in the sidebar foot + topbar. */
  operatorName?: string;
}

function isItemActive(pathname: string, item: AdminNavItem): boolean {
  if (item.matchNested) {
    return pathname === item.href || pathname.startsWith(item.href + "/");
  }
  return pathname === item.href;
}

/** Derive the current surface title + breadcrumb from the route. */
function deriveCrumb(pathname: string): { title: string; parent?: { label: string; href: string } } {
  const active = ADMIN_NAV.find((i) => isItemActive(pathname, i));
  if (!active) return { title: "Admin" };
  // A deeper sub-route under a section (e.g. /admin/collections/[slug]) gets a
  // breadcrumb back to the section. The leaf title is left to the page to refine
  // via the topbar slot if it wants; here we show the section title.
  const isDeep = active.matchNested && pathname !== active.href && pathname.startsWith(active.href + "/");
  if (isDeep) {
    return { title: active.label, parent: { label: active.label, href: active.href } };
  }
  return { title: active.label };
}

function AdminShell({ children, alerts, operatorName = "Naomi Castille" }: AdminShellProps) {
  const pathname = usePathname() ?? "/admin";
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const hamburgerRef = React.useRef<HTMLButtonElement>(null);

  // The sheet closes itself whenever a nav target is activated: every link in
  // SidebarContent calls onNavigate -> setMobileOpen(false). That covers all
  // ways to leave the sheet (nav item, wordmark, "Back to the shop"), so no
  // route-watching effect is needed (and it avoids a cascading-render effect).

  const crumb = deriveCrumb(pathname);

  return (
    <div
      data-slot="admin-shell"
      className="min-h-[100dvh] bg-[var(--ground)] text-[var(--text-hi)] lg:grid lg:grid-cols-[260px_1fr]"
    >
      {/* Skip-to-content: FIRST focusable element, every admin page. */}
      <a href="#main-content" className="skip-to-content">
        Skip to content
      </a>

      {/* ===== Persistent LEFT SIDEBAR (warm-dim). Hidden on mobile; the sheet
              below carries the same nav. ===== */}
      <aside
        className={cn(
          "hidden lg:flex lg:flex-col lg:sticky lg:top-0 lg:h-[100dvh]",
          // Warm-dim ground with an oxblood seam on the trailing edge.
          "bg-[var(--ground)] border-r border-[var(--border-hairline)]",
          "relative"
        )}
        aria-label="Operator navigation"
      >
        {/* Oxblood seam (the trailing-edge warmth, DESIGN.md §5a). */}
        <span
          aria-hidden="true"
          className="absolute inset-y-0 right-0 w-[2px] bg-[color-mix(in_oklch,var(--ground-oxblood)_70%,transparent)]"
        />
        <SidebarContent pathname={pathname} alerts={alerts} operatorName={operatorName} />
      </aside>

      {/* ===== Right column: topbar + canvas ===== */}
      <div className="flex min-w-0 flex-col">
        {/* ----- Slim TOPBAR (warm-dim, hairline rule beneath) ----- */}
        <header
          className={cn(
            "sticky top-0 z-30 flex h-14 items-center gap-[var(--space-md)]",
            "bg-[var(--ground)] border-b border-[var(--border-hairline)]",
            "px-[var(--space-md)] sm:px-[var(--space-lg)]"
          )}
          role="banner"
        >
          {/* Mobile hamburger: opens the left-slide sheet. >= 44px target. */}
          <button
            ref={hamburgerRef}
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open operator menu"
            aria-haspopup="dialog"
            aria-expanded={mobileOpen}
            className={cn(
              "lg:hidden inline-flex size-11 items-center justify-center -ml-2",
              "rounded-[var(--r-sm)] text-[var(--text-hi)]",
              "press-weight",
              "focus-visible:outline focus-visible:outline-[var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring-offset)]"
            )}
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>

          {/* Surface title + breadcrumb */}
          <div className="flex min-w-0 items-center gap-[var(--space-xs)]">
            {crumb.parent ? (
              <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-[var(--space-xs)] min-w-0">
                <Link
                  href={crumb.parent.href}
                  className={cn(
                    "truncate font-[family-name:var(--font-body)] text-[length:var(--fs-body)]",
                    "text-[var(--text-mid)] hover:text-[var(--text-hi)]",
                    "transition-colors duration-[var(--duration-base)] [transition-timing-function:var(--ease-tonearm)]",
                    "focus-visible:outline focus-visible:outline-[var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring-offset)]"
                  )}
                >
                  {crumb.parent.label}
                </Link>
                <span aria-hidden="true" className="text-[var(--text-low)]">
                  /
                </span>
              </nav>
            ) : null}
            <h2
              className={cn(
                "truncate font-[family-name:var(--font-body)] text-[length:var(--fs-title)]",
                "font-semibold leading-[var(--lh-title)] text-[var(--text-hi)]"
              )}
            >
              {crumb.title}
            </h2>
          </div>

          {/* Right cluster: Polygon chip + identity avatar */}
          <div className="ml-auto flex items-center gap-[var(--space-sm)]">
            <PolygonChip />
            <IdentityAvatar name={operatorName} />
          </div>
        </header>

        {/* ----- The CANVAS: warm-paper data stock. The shell frames the lit
                worktable. id="main-content" is the skip-link target. ----- */}
        <main
          id="main-content"
          tabIndex={-1}
          className={cn(
            // Scope the paper stock here: data reads ink-on-warm-paper.
            "paper",
            "flex-1 bg-[var(--paper)] text-[var(--text-on-paper)]",
            "px-[var(--space-md)] py-[var(--space-lg)] sm:px-[var(--space-lg)] sm:py-[var(--space-xl)]",
            "outline-none"
          )}
        >
          {children}
        </main>
      </div>

      {/* ===== Mobile SHEET (left-slide drawer): backdrop + focus trap + Escape
              + click-outside via the Base UI Dialog primitive (modal=true). ===== */}
      <DialogPrimitive.Root open={mobileOpen} onOpenChange={setMobileOpen}>
        <DialogPrimitive.Portal>
          {/* Backdrop: warm scrim, fades. */}
          <DialogPrimitive.Backdrop
            className={cn(
              "fixed inset-0 z-40 lg:hidden bg-[rgba(20,12,8,0.66)]",
              "transition-opacity duration-[var(--duration-slow)] [transition-timing-function:var(--ease-tonearm)]",
              "opacity-0 data-[open]:opacity-100 data-[closed]:opacity-0"
            )}
          />
          {/* The drawer: slides in from the LEFT (translateX), full height. */}
          <DialogPrimitive.Popup
            data-slot="admin-mobile-sheet"
            aria-modal="true"
            finalFocus={hamburgerRef}
            className={cn(
              "fixed inset-y-0 left-0 z-50 lg:hidden flex w-[280px] max-w-[85vw] flex-col",
              "bg-[var(--ground)] border-r border-[var(--border-hairline)] outline-none",
              "shadow-[var(--shadow-modal-lift)]",
              "transition-transform duration-[var(--duration-slow)] [transition-timing-function:var(--ease-tonearm)]",
              "data-[closed]:-translate-x-full data-[open]:translate-x-0"
            )}
            aria-label="Operator navigation"
          >
            <SidebarContent
              pathname={pathname}
              alerts={alerts}
              operatorName={operatorName}
              onNavigate={() => setMobileOpen(false)}
            />
          </DialogPrimitive.Popup>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Sidebar content: shared by the persistent aside and the mobile sheet.       */
/* -------------------------------------------------------------------------- */

function SidebarContent({
  pathname,
  alerts,
  operatorName,
  onNavigate,
}: {
  pathname: string;
  alerts?: AdminAlerts;
  operatorName: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="relative z-[1] flex h-full flex-col gap-[var(--space-lg)] p-[var(--space-md)]">
      {/* Wordmark -> public Home (always a way back to the storefront). */}
      <Link
        href="/"
        onClick={onNavigate}
        className={cn(
          "inline-flex items-center self-start",
          "font-[family-name:var(--font-display)] text-[1.05rem]",
          "font-bold uppercase tracking-[var(--ls-label)]",
          "text-[var(--text-hi)] hover:text-[var(--ink-marigold)]",
          "transition-colors duration-[var(--duration-base)] [transition-timing-function:var(--ease-tonearm)]",
          "focus-visible:outline focus-visible:outline-[var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring-offset)]",
          "px-[var(--space-xs)] py-[var(--space-xs)]"
        )}
        aria-label="Substrata Sound Works home"
      >
        Substrata
      </Link>

      {/* The 5 nav items. */}
      <nav aria-label="Admin sections" className="flex-1">
        <ul className="m-0 flex list-none flex-col gap-[2px] p-0">
          {ADMIN_NAV.map((item) => {
            const active = isItemActive(pathname, item);
            const hasAlert = Boolean(alerts?.[item.href]);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative flex items-center gap-[var(--space-sm)]",
                    // >= 44px touch target.
                    "min-h-[44px] rounded-[var(--r-sm)] pl-[var(--space-md)] pr-[var(--space-sm)] py-[var(--space-xs)]",
                    "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
                    "font-semibold uppercase tracking-[var(--ls-label)]",
                    // Text-mid at rest -> text-hi on hover/active.
                    active ? "text-[var(--text-hi)]" : "text-[var(--text-mid)]",
                    "hover:text-[var(--text-hi)]",
                    "transition-colors duration-[var(--duration-base)] [transition-timing-function:var(--ease-tonearm)]",
                    "focus-visible:outline focus-visible:outline-[var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring-offset)]"
                  )}
                >
                  {/* The 2px MARIGOLD EDGE RULE on the active item (the overprint
                      registration mark), NOT a filled pill. A left edge rule. */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute left-0 top-[8px] bottom-[8px] w-[2px] rounded-[var(--r-xs)]",
                      "origin-top transition-transform duration-[var(--duration-base)] [transition-timing-function:var(--ease-tonearm)]",
                      active
                        ? "bg-[var(--ink-marigold)] scale-y-100"
                        : "bg-[var(--ink-marigold)] scale-y-0 group-hover:scale-y-100 group-hover:opacity-40"
                    )}
                  />
                  <Icon
                    className={cn(
                      "size-[18px] shrink-0",
                      active ? "text-[var(--ink-marigold)]" : "text-[var(--text-low)] group-hover:text-[var(--text-mid)]"
                    )}
                    aria-hidden="true"
                    strokeWidth={2}
                  />
                  <span className="min-w-0 flex-1 truncate">{item.label}</span>
                  {/* Coral ALERT PIP: this surface needs attention. The label
                      below carries an sr-only word so it is not colour-alone. */}
                  {hasAlert ? (
                    <span className="relative flex size-[8px] shrink-0">
                      <span
                        aria-hidden="true"
                        className="inline-flex size-[8px] rounded-[var(--r-full)] bg-[var(--ink-coral)]"
                      />
                      <span className="sr-only">(needs attention)</span>
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Sidebar foot: identity + back to the shop. */}
      <div className="flex flex-col gap-[var(--space-sm)] border-t border-[var(--border-hairline)] pt-[var(--space-md)]">
        <p className="px-[var(--space-xs)] font-[family-name:var(--font-body)] text-[0.8125rem] leading-[1.4] text-[var(--text-low)]">
          Operating as{" "}
          <span className="text-[var(--text-mid)]">{operatorName}</span>
        </p>
        <Link
          href="/"
          onClick={onNavigate}
          className={cn(
            "inline-flex items-center gap-[var(--space-xs)] px-[var(--space-xs)]",
            "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
            "font-semibold uppercase tracking-[var(--ls-label)]",
            "text-[var(--text-mid)] hover:text-[var(--ink-marigold)]",
            "transition-colors duration-[var(--duration-base)] [transition-timing-function:var(--ease-tonearm)]",
            "focus-visible:outline focus-visible:outline-[var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring-offset)]",
            "min-h-[44px]"
          )}
        >
          <Store className="size-[15px]" aria-hidden="true" strokeWidth={2} />
          Back to the shop
        </Link>
      </div>
    </div>
  );
}

/* The calm "Polygon mainnet" environment chip: plain, not a flashing badge. */
function PolygonChip() {
  return (
    <span
      data-slot="env-chip"
      className={cn(
        "hidden sm:inline-flex items-center gap-[6px] rounded-[var(--r-xs)]",
        "border border-[var(--border-hairline)] px-[8px] py-[3px]",
        "font-[family-name:var(--font-display)] text-[0.7rem]",
        "font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-mid)]"
      )}
    >
      {/* A small steady dot (not pulsing); teal would imply "verified", so this
          is a neutral warm dot, purely a presence indicator. */}
      <span
        aria-hidden="true"
        className="size-[6px] rounded-[var(--r-full)] bg-[var(--text-low)]"
      />
      Polygon mainnet
    </span>
  );
}

/* A small identity avatar: the operator's initials on a warm surface. No photo
   dependency; a letterpress-monogram style fallback. */
function IdentityAvatar({ name }: { name: string }) {
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <span
      data-slot="identity-avatar"
      title={`Operating as ${name}`}
      className={cn(
        "inline-flex size-8 items-center justify-center rounded-[var(--r-full)]",
        "border border-[var(--border-hairline)] bg-[var(--surface-1)]",
        "font-[family-name:var(--font-display)] text-[0.75rem] font-bold",
        "tracking-[0.04em] text-[var(--text-mid)]"
      )}
    >
      <span aria-hidden="true">{initials}</span>
      <span className="sr-only">Operating as {name}</span>
    </span>
  );
}

export { AdminShell, ADMIN_NAV };
export type { AdminShellProps, AdminNavItem, AdminAlerts };
