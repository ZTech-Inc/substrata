import type { Metadata } from "next";
import { SiteChrome } from "@/components/SiteChrome";
import { Container } from "@/components/ui/container";
import { TapAffordance } from "@/components/verify/TapAffordance";
import { ManualCodeForm } from "@/components/verify/ManualCodeForm";

export const metadata: Metadata = {
  title: "Verify a pressing | Substrata Sound Works",
  description:
    "Hold your phone to the chip in the jacket, or enter the code on the obi strip, and we will tell you whether this record is the real thing. No app, no account.",
};

// /verify: the no-wallet, two-second entry. A plain-language landing for an in-store
// customer or shopkeeper who tapped an NFC chip or scanned an obi QR. The object
// speaks first (a record jacket and its obi strip); the technology is plumbing.
// Most real arrivals come pre-addressed from a physical tag and land straight on
// /verify/[tag]; this surface exists for the hand-typed fallback and to make a cold
// visitor understand the surface in one glance. Nothing financial, no wallet.
export default function VerifyEntryPage() {
  return (
    <SiteChrome minimalNav>
      <Container width="narrow" className="py-[var(--space-xl)] sm:py-[var(--space-section)]">
        <div className="flex flex-col items-start gap-[var(--space-xl)]">
          {/* Heading + one-line explainer. The verdict surface's calm front door. */}
          <header className="flex flex-col gap-[var(--space-md)]">
            <p
              className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)] text-[var(--ink-marigold)]"
            >
              Phygital authentication
            </p>
            <h1
              className="font-[family-name:var(--font-display)] text-[length:var(--fs-display)] font-extrabold leading-[var(--lh-display)] tracking-[var(--ls-display)] text-balance text-[var(--text-hi)]"
            >
              Every pressing is numbered, chipped, and provable. Tap the sleeve.
            </h1>
            <p
              className="max-w-[52ch] font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]"
            >
              Hold your phone to the chip in the jacket, and we will tell you whether
              this record is the real thing. No app, no account.
            </p>
          </header>

          {/* The primary affordance: the physical tap, drawn as the obi-tap motif.
              Most arrivals come from a real tag, so this leads the page. */}
          <section
            aria-label="How to tap"
            className="flex w-full flex-col items-center gap-[var(--space-lg)] rounded-[var(--r-lg)] border border-[var(--border-hairline)] bg-[var(--ground-oxblood)] p-[var(--space-lg)] sm:flex-row sm:p-[var(--space-xl)]"
          >
            <div className="w-full max-w-[260px] shrink-0">
              <TapAffordance />
            </div>
            <div className="flex flex-col gap-[var(--space-sm)]">
              <h2
                className="font-[family-name:var(--font-display)] text-[length:var(--fs-headline)] font-bold leading-[var(--lh-headline)] tracking-[var(--ls-headline)] text-[var(--text-hi)]"
              >
                Tap it to the chip in the jacket
              </h2>
              <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
                The chip sits inside the sleeve. Hold the back of your phone flat
                against it for a second, or scan the QR printed on the foil obi
                strip. The answer comes back in about two seconds.
              </p>
            </div>
          </section>

          {/* The clearly secondary manual fallback. A hairline divider sets it apart
              so the tap stays the headline action. */}
          <section
            aria-label="Enter a code by hand"
            className="w-full border-t border-[var(--border-hairline)] pt-[var(--space-xl)]"
          >
            <ManualCodeForm />
          </section>
        </div>
      </Container>
    </SiteChrome>
  );
}
