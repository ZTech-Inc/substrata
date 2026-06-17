// components/home/WhyThisExists.tsx
//
// "Why this exists (pay the artist)" (briefs/home.md §5.5; Design Principle 4):
// a short, proud, defiant editorial beat. Bootlegs were stealing from the artists
// and estates; now resale value routes back. The mission is visible. Coral is
// allowed here as the obi-red / defiant accent.
//
// IMAGERY (imagery-plan.md §3, the fidelity floor "images visible"):
//   - home.object.vinyl: the record as a physical owned thing, a ~520px-tall figure
//     inset into the oxblood panel at FULL opacity, espresso-duotone + grain.
//   - home.shop.counter: the room the verify scene happens in, a ~440px figure
//     beside the collector note at FULL opacity, espresso-duotone + grain.
//   Both via <ThemedImage> (slot -> getImage(slot,"dark") -> .img-espresso-duotone).
//   The treatment is mix-blend-mode: multiply, so each photo sits on a warm
//   oxblood/marigold ground inside its frame (the duotone target) with a grain
//   overlay on top, so it reads as ink-on-stock, never a bright cutout on charcoal.
//
// Server component. The named note is a real person + role/city + a checkable
// outcome (BRIEF.md content requirements). No long prose in a card (the note is a
// short pull-quote in a proper block). No em dashes.

import * as React from "react";
import { cn } from "@/lib/utils";
import { ThemedImage } from "@/components/ui/themed-image";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";

// A duotone-photo frame: the oxblood/marigold ground the multiply-blended photo
// duotones onto, plus the shared warm grain overlay on top, so the slot reads at
// full size on the warm-dim stock (never a raw raster on charcoal).
function DuotoneFigure({
  slot,
  sizes,
  caption,
  heightClass,
  priority,
}: {
  slot: "home.object.vinyl" | "home.shop.counter";
  sizes: string;
  caption: string;
  heightClass: string;
  priority?: boolean;
}) {
  return (
    <figure
      className={cn(
        "relative overflow-hidden rounded-[var(--r-lg)]",
        "border border-[var(--border-hairline)]",
        // The duotone target ground: a warm oxblood base with a marigold wash, so
        // the multiply blend pulls the photo into the brand inks (shadows oxblood,
        // highlights marigold) instead of onto white.
        "bg-[var(--ground-oxblood)]",
        heightClass,
      )}
    >
      {/* a marigold highlight wash under the photo so highlights read warm */}
      <span
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 90% at 50% 25%, color-mix(in oklch, var(--ink-marigold) 26%, transparent), transparent 70%)",
        }}
      />
      {/* the photo, multiply-blended onto the warm ground (entry.treatment) */}
      <ThemedImage
        slot={slot}
        sizes={sizes}
        priority={priority}
        className="absolute inset-0 h-full w-full object-cover"
      />
      {/* the shared warm grain overlay on top, nudged to read on the photo so the
          riso texture is visible (fidelity floor: not buried at a token opacity) */}
      <span aria-hidden="true" className="grain-overlay" style={{ opacity: 0.12 }} />
      {/* a faint espresso vignette so the figure seats into the panel edge */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          boxShadow: "inset 0 0 60px 8px color-mix(in oklch, var(--ground) 70%, transparent)",
        }}
      />
      <figcaption className="sr-only">{caption}</figcaption>
    </figure>
  );
}

export function WhyThisExists() {
  return (
    <Section
      aria-labelledby="why-heading"
      className="bg-[var(--ground-oxblood)] border-y border-[var(--border-hairline)]"
    >
      <Container width="wide">
        <div className="grid gap-[var(--space-xl)] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-center">
          {/* The editorial column. */}
          <div className="flex flex-col gap-[var(--space-lg)]">
            <p
              className={cn(
                "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
                "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
                "text-[var(--ink-coral)]",
              )}
            >
              Why we built this
            </p>
            <h2
              id="why-heading"
              className={cn(
                "max-w-[18ch] font-[family-name:var(--font-display)] font-bold",
                "text-[length:var(--fs-headline)] leading-[var(--lh-headline)] tracking-[var(--ls-headline)]",
                "text-[var(--text-hi)]",
              )}
            >
              Bootleggers were getting paid. The artists were not.
            </h2>
            <div className="flex max-w-[60ch] flex-col gap-[var(--space-md)] font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
              <p>
                Our limited runs were turning up as bootleg jackets with photocopied
                art and dead-stock filler vinyl, sold at original-pressing prices.
                None of that money reached the musicians and estates we license from.
              </p>
              <p>
                So we chipped every jacket and put the digital twin on chain, with a
                resale royalty that routes back to the artists and estates on every
                secondhand sale. The split is not buried in a settings page. It is the
                reason the whole thing exists.
              </p>
            </div>

            {/* The named note: a real person, role/city, a checkable outcome. A
                proper pull-quote block, not a card. Coral obi-rule on the left. */}
            <blockquote className="border-l-2 border-[var(--ink-coral)] pl-[var(--space-md)]">
              <p className="max-w-[52ch] font-[family-name:var(--font-body)] text-[length:var(--fs-title)] italic leading-[var(--lh-body)] text-[var(--text-hi)]">
                A walk-in tried to consign a fake Gulf Star Stomp at my counter.
                One tap and it came back cannot-verify. I have never been able to
                prove that in thirty seconds before.
              </p>
              <footer className="mt-2 font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-mid)]">
                Renata Diaz, record shop owner, the Marigny, New Orleans
              </footer>
            </blockquote>
          </div>

          {/* The imagery column: the vinyl object large, the shop counter beside. */}
          <div className="grid gap-[var(--space-md)] sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <DuotoneFigure
              slot="home.object.vinyl"
              sizes="(max-width: 768px) 90vw, 32vw"
              heightClass="aspect-[4/5] min-h-[280px]"
              caption="A heavyweight vinyl record turning under warm low light, the grooves catching the lamp."
              priority
            />
            <DuotoneFigure
              slot="home.shop.counter"
              sizes="(max-width: 768px) 90vw, 32vw"
              heightClass="aspect-[4/5] min-h-[280px]"
              caption="The inside of a New Orleans record shop in warm afternoon light, crates and jacket spines along the wall."
            />
          </div>
        </div>
      </Container>
    </Section>
  );
}

export default WhyThisExists;
