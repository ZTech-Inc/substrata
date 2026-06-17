import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Container } from "./container";

/*
  Footer: the real public footer (home/about briefs §5 "Footer shell", DESIGN.md
  voice). In-brand, restrained, NOT a giant link farm and no prose in cards.

  Content:
    - Label identity: the wordmark "Substrata Sound Works" + "New Orleans".
    - A short in-voice line: "The object speaks first."
    - Link columns: Catalog, Verify, About (plus the collector shelf under Verify),
      kept to a couple of short columns, not a sitemap.
    - A calm "Built on Polygon" note (plumbing stated plainly, not a flashing badge).
    - A small "How verification works" link -> /about (the honest explainer).
    - Copyright.

  A server component (pure content, no interactivity). Warm-dim ground, ink
  hairline rules, Big Shoulders Label type for the column heads and links.
*/

interface FooterLink {
  label: string;
  href: string;
}

interface FooterColumn {
  heading: string;
  links: FooterLink[];
}

const FOOTER_COLUMNS: FooterColumn[] = [
  {
    heading: "Records",
    links: [
      { label: "Catalog", href: "/pressings" },
      { label: "About the label", href: "/about" },
    ],
  },
  {
    heading: "Proof",
    links: [
      { label: "Verify a pressing", href: "/verify" },
      { label: "My pressings", href: "/collector" },
      { label: "How verification works", href: "/about#verify" },
    ],
  },
];

interface FooterProps {
  columns?: FooterColumn[];
  className?: string;
}

function Footer({ columns = FOOTER_COLUMNS, className }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer
      data-slot="footer"
      className={cn(
        "w-full border-t border-[var(--border-hairline)]",
        "bg-[var(--ground)] text-[var(--text-mid)]",
        className,
      )}
      aria-label="Site footer"
    >
      <Container>
        <div
          className={cn(
            "grid gap-[var(--space-xl)] py-[var(--space-xl)]",
            "sm:grid-cols-[1.4fr_1fr_1fr] sm:gap-[var(--space-lg)]",
          )}
        >
          {/* Label identity + in-voice line. */}
          <div className="flex flex-col gap-[var(--space-sm)]">
            <Link
              href="/"
              className={cn(
                "self-start press-weight rounded-[var(--r-xs)]",
                "font-[family-name:var(--font-display)] text-[1.05rem] leading-none",
                "font-extrabold uppercase tracking-[0.06em]",
                "text-[var(--text-hi)] hover:text-[var(--ink-marigold)]",
                "transition-colors duration-[var(--duration-base)] [transition-timing-function:var(--ease-tonearm)]",
                "focus-visible:outline focus-visible:outline-[var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring-offset)]",
              )}
              aria-label="Substrata Sound Works home"
            >
              Substrata Sound Works
            </Link>
            <p
              className={cn(
                "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
                "font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]",
              )}
            >
              New Orleans, Louisiana
            </p>
            <p
              className={cn(
                "mt-[var(--space-xs)] max-w-[34ch]",
                "font-[family-name:var(--font-body)] text-[length:var(--fs-body)]",
                "italic leading-[var(--lh-body)] text-[var(--text-mid)]",
              )}
            >
              The object speaks first.
            </p>
          </div>

          {/* Link columns. */}
          {columns.map((column) => (
            <nav
              key={column.heading}
              aria-label={column.heading}
              className="flex flex-col gap-[var(--space-sm)]"
            >
              <h2
                className={cn(
                  "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
                  "font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]",
                )}
              >
                {column.heading}
              </h2>
              {/* Rows are 44px tall (WCAG 2.5.5 target size); the list gap is
                  dropped so the taller rows abut instead of spreading the footer. */}
              <ul className="m-0 flex list-none flex-col p-0">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className={cn(
                        "inline-flex min-h-[44px] items-center",
                        "font-[family-name:var(--font-body)] text-[length:var(--fs-body)]",
                        "text-[var(--text-mid)] hover:text-[var(--text-hi)]",
                        "transition-colors duration-[var(--duration-base)] [transition-timing-function:var(--ease-tonearm)]",
                        "focus-visible:outline focus-visible:outline-[var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring-offset)]",
                      )}
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Bottom rule: copyright + the calm Polygon note. */}
        <div
          className={cn(
            "flex flex-col gap-[var(--space-xs)] border-t border-[var(--border-hairline)]",
            "py-[var(--space-md)] sm:flex-row sm:items-center sm:justify-between sm:gap-[var(--space-md)]",
          )}
        >
          <p
            className={cn(
              "font-[family-name:var(--font-body)] text-[length:var(--fs-body)]",
              "text-[var(--text-low)]",
            )}
          >
            &copy; {year} Substrata Sound Works. Resale royalties route back to the music.
          </p>
          {/* "Built on Polygon": plumbing stated plainly. A steady warm dot, not a
              flashing network badge; teal is reserved for "verified", so this dot
              is neutral. */}
          <p
            className={cn(
              "inline-flex items-center gap-[var(--space-xs)]",
              "font-[family-name:var(--font-display)] text-[0.72rem]",
              "font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]",
            )}
          >
            <span
              aria-hidden="true"
              className="size-[6px] rounded-[var(--r-full)] bg-[var(--text-low)]"
            />
            Built on Polygon
          </p>
        </div>
      </Container>
    </footer>
  );
}

export { Footer, FOOTER_COLUMNS };
export type { FooterProps, FooterColumn, FooterLink };
