// app/about/page.tsx
//
// About: the label story, the people, the catalog philosophy, and a plain-language
// authentication explainer. The trust-and-story surface.
//
// Design register: liner-note / inner-gatefold editorial, NOT a card march.
// Long prose is in proper text blocks with real measure (max 65ch), not stuffed in cards.
// People: monogram-avatar tiles with name + role + short bio (no stock faces).
// Auth explainer: paper-stock "printed insert" block, the 3-state walk-through.
// Imagery: about.story.workshop (full-width, duotone) + about.object.obi (detail, duotone),
//   both visible via ThemedImage at their imagery-plan treatments.
//
// Motion: section-rise per beat (motion-plan.md 3.3), lightweight.
// The explainer walk-through is Framer state-driven in AuthExplainer.tsx.
// No em dashes anywhere.

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getImage } from "@/lib/images";
import { SiteChrome } from "@/components/SiteChrome";
import { Section } from "@/components/ui/section";
import { Container } from "@/components/ui/container";
import { MonogramAvatar } from "./_components/MonogramAvatar";
import { AuthExplainer } from "./_components/AuthExplainer";

export const metadata: Metadata = {
  title: "About | Substrata Sound Works",
  description:
    "Eleven people in a converted Bywater ice-house, pressing heavyweight reissues of music the majors forgot, and done getting ripped off by bootleggers.",
};

// Team: inline editorial content (marketing surface, not a data resource).
// Named from PRODUCT.md (Naomi Castille, Wendell Boes) + three roles seeded by brief.
const TEAM = [
  {
    name: "Naomi Castille",
    role: "Owner and head",
    bio: "Naomi inherited the label from her uncle's mail-order soul-45s operation and turned it into a heavyweight pressing house in a converted Bywater ice-house. She picks the catalog, negotiates the licenses, and runs the business. She once described a smart contract to a journalist as a vending machine that pays the band, and that is exactly the register this platform was built in.",
    featured: true,
  },
  {
    name: "Wendell Boes",
    role: "Business partner, former mastering engineer",
    bio: "Wendell spent fifteen years cutting lacquers at a now-closed New Orleans studio before Naomi pulled him into Substrata as a partner. He oversees every cut quality decision: the lacquer, the pressing spec, the EQ pass on the dub plates. If a pressing does not sound right, Wendell catches it before the test-press approval.",
    featured: false,
  },
  {
    name: "Ines Dufour",
    role: "Sleeve designer and riso lead",
    bio: "Ines designs every sleeve and riso insert in-house. The foil-numbered obi strips, the halftone overprint passes, the deliberate 1 to 2px misregistration that is the Substrata signature: all Ines. She trained at a letterpress studio in Lyon and brought that discipline to a garage riso press in the Seventh Ward.",
    featured: false,
  },
  {
    name: "Tremaine Arceneaux",
    role: "Lacquer cutter",
    bio: "Tremaine cuts the lacquers for every Substrata pressing. He came up as a DJ and spent a decade engineering live recordings of second-line parades before learning to cut. He handles the transfer sessions and the dub-plate originals that become the platform's verifiable A-side downloads.",
    featured: false,
  },
  {
    name: "Priya Krishnamurthy",
    role: "Licensing and estates lead",
    bio: "Priya negotiates the licenses for every reissue: the estates, the regional-label catalog holders, the session-musician successors. She ensures the royalty splits that Substrata routes back on resale are correctly mapped to the people who played, arranged, and produced the music, not just whoever holds the master.",
    featured: false,
  },
];

// Collector and shop notes: named person + role or city + specific checkable outcome.
const NOTES = [
  {
    person: "Renata Diaz",
    role: "Record shop owner, Marigny, New Orleans",
    note: "A walk-in brought in three copies of the Bayou Telephone reissue wanting consignment prices. Two tapped genuine on their first try. The third came back flagged. I kept the two real ones, told the customer the third would not verify, and they left. Took under a minute.",
  },
  {
    person: "Marcus Trahan",
    role: "Collector and DJ, Houston",
    note: "I bought a secondhand copy of the Soul Brothers reissue and verified it at the counter before I handed over the cash. Pressing 186 of 300. Genuine. I claimed the digital edition the same night and got the dub-plate download the next morning.",
  },
  {
    person: "Lena Arceneaux",
    role: "Estate representative, The Soul Brothers Inc.",
    note: "We licensed Bayou Telephone to Substrata in 2025 and the first resale royalty payment arrived six weeks after the edition sold out. The breakdown was clear: which pressings sold, at what price, to whom. My grandfather played on that session. He deserved to see that payment.",
  },
];

export default async function AboutPage() {
  // Resolve imagery slots for the two About photograph positions.
  const workshopImg = getImage("about.story.workshop", "dark");
  const obiImg = getImage("about.object.obi", "dark");

  return (
    <SiteChrome>
      {/* ================================================================
          1. Story opener
          Hand-set Display headline, editorial lede, full-width workshop image.
          Asymmetric, poster-scale. The object anchors the beat.
          ================================================================ */}
      <Section
        data-motion="section-rise"
        className="pt-[clamp(48px,7vw,96px)] pb-0"
      >
        <Container>
          {/* Eyebrow label */}
          <p
            className="mb-[var(--space-lg)] font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-mid)]"
          >
            About Substrata Sound Works
          </p>

          {/* Headline grid: Display headline left, lede right */}
          <div className="grid gap-[var(--space-xl)] md:grid-cols-[1fr_1.1fr] md:gap-[var(--space-section)] items-start">
            <h1
              className="font-[family-name:var(--font-display)] text-[length:var(--fs-display)] font-extrabold leading-[var(--lh-display)] tracking-[var(--ls-display)] text-[var(--text-hi)]"
            >
              Eleven people in a converted ice-house.
            </h1>

            <div className="flex flex-col gap-[var(--space-lg)] pt-[0.3em]">
              <p
                className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-hi)] max-w-[65ch]"
              >
                Substrata Sound Works is an independent vinyl pressing house and reissue label in the
                Bywater, New Orleans. We press heavyweight 180-gram reissues of deep funk, gulf-coast
                soul, second-line brass, and dub from estates and regional catalogs the majors forgot,
                licensed properly, pressed heavy, and sleeved with care.
              </p>
              <p
                className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)] max-w-[65ch]"
              >
                Our reputation is built on the lacquer cut and obsessive sleeve craft: foil-numbered
                obi strips, riso-printed inserts, hand-stamped jackets. Eleven people. Every pressing
                limited. None of it cheap to make. And for years, someone else was selling fakes of
                it at the same price.
              </p>
            </div>
          </div>
        </Container>

        {/* Workshop image: full-width band, duotone-treated, visible and prominent */}
        <div
          className="mt-[var(--space-xl)] relative overflow-hidden bg-[var(--ground-oxblood)]"
          style={{ maxHeight: "560px" }}
        >
          <Image
            src={workshopImg.src}
            alt={workshopImg.alt}
            width={workshopImg.width}
            height={workshopImg.height}
            className={workshopImg.treatment}
            priority
            sizes="100vw"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 40%",
              display: "block",
            }}
          />
          {/* Warm gradient fade so content below reads cleanly */}
          <span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[var(--ground)] to-transparent pointer-events-none"
          />
        </div>
      </Section>

      {/* ================================================================
          2. The people
          Named crew as editorial composition, NOT identical avatar cards.
          Naomi is featured larger; the rest are a considered grid.
          MonogramAvatar tiles: letterpress initials, no stock faces.
          ================================================================ */}
      <Section data-motion="section-rise">
        <Container>
          <p
            className="mb-[var(--space-xl)] font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-mid)]"
          >
            The people
          </p>

          {/* Featured: Naomi. Larger, lead profile. */}
          {TEAM.filter((m) => m.featured).map((member) => (
            <div
              key={member.name}
              className="mb-[var(--space-section)] grid gap-[var(--space-lg)] sm:grid-cols-[auto_1fr] sm:gap-[var(--space-xl)] items-start"
            >
              <MonogramAvatar name={member.name} size={96} className="hover-lift" />
              <div className="flex flex-col gap-[var(--space-sm)]">
                <div>
                  <h2
                    className="font-[family-name:var(--font-display)] text-[length:var(--fs-headline)] font-bold leading-[var(--lh-headline)] tracking-[var(--ls-headline)] text-[var(--text-hi)]"
                  >
                    {member.name}
                  </h2>
                  <p
                    className="mt-1 font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--ink-marigold)]"
                  >
                    {member.role}
                  </p>
                </div>
                {/* Bio is a proper text block, generous measure */}
                <p
                  className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)] max-w-[65ch]"
                >
                  {member.bio}
                </p>
              </div>
            </div>
          ))}

          {/* Rest of crew: a 2-column editorial grid, stacks to 1 on narrow. */}
          <div className="grid gap-[var(--space-xl)] sm:grid-cols-2 lg:grid-cols-2">
            {TEAM.filter((m) => !m.featured).map((member) => (
              <div
                key={member.name}
                className="flex flex-col gap-[var(--space-md)]"
              >
                <div className="flex items-center gap-[var(--space-md)]">
                  <MonogramAvatar name={member.name} size={64} className="hover-lift" />
                  <div>
                    <h3
                      className="font-[family-name:var(--font-display)] text-[length:var(--fs-title)] font-semibold leading-[var(--lh-title)] text-[var(--text-hi)]"
                    >
                      {member.name}
                    </h3>
                    <p
                      className="mt-0.5 font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--ink-marigold)]"
                    >
                      {member.role}
                    </p>
                  </div>
                </div>
                {/* Bio is a proper text block, not inside a card */}
                <p
                  className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)] max-w-[55ch]"
                >
                  {member.bio}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* ================================================================
          Object detail: about.object.obi image between people and philosophy.
          A ~360px-tall detail figure, duotone-treated, full opacity.
          ================================================================ */}
      <div
        data-motion="section-rise"
        className="relative overflow-hidden bg-[var(--surface-1)]"
        style={{ maxHeight: "360px" }}
      >
        <Image
          src={obiImg.src}
          alt={obiImg.alt}
          width={obiImg.width}
          height={obiImg.height}
          className={obiImg.treatment}
          sizes="100vw"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 55%",
            display: "block",
          }}
        />
        {/* Fade top and bottom into the page */}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[var(--ground)] to-transparent pointer-events-none"
        />
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[var(--ground)] to-transparent pointer-events-none"
        />
      </div>

      {/* ================================================================
          3. Catalog philosophy
          Short editorial beat. Pull-quote in marigold Display.
          Long prose in proper text blocks, not cards.
          ================================================================ */}
      <Section data-motion="section-rise">
        <Container width="narrow">
          <p
            className="mb-[var(--space-lg)] font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-mid)]"
          >
            What we press and why
          </p>

          {/* Pull-quote in marigold Display */}
          <blockquote
            className="mb-[var(--space-xl)] border-l-2 border-[var(--ink-marigold)] pl-[var(--space-lg)]"
          >
            <p
              className="font-[family-name:var(--font-display)] text-[length:var(--fs-headline)] font-bold leading-[var(--lh-headline)] tracking-[var(--ls-headline)] text-[var(--ink-marigold)]"
            >
              The music the majors forgot is the music people keep looking for.
            </p>
          </blockquote>

          <div className="flex flex-col gap-[var(--space-lg)] max-w-[65ch]">
            <p
              className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-hi)]"
            >
              We pick catalog from estates and regional-label archives that the major distributors let
              go out of print. Gulf-coast funk sessions recorded in weekend studios. Second-line brass
              performances that never made it to national distribution. Dub plates cut in Jamaica and
              licensed to small New Orleans shops in the 1980s that are now impossible to find. Music
              that serious collectors track across three continents for one clean copy.
            </p>
            <p
              className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]"
            >
              We license properly from the estates and the musicians who played on the sessions, and
              we press heavy: 180-gram virgin vinyl, lacquer cut in-house, test-pressed and approved
              before the run goes to plate. The sleeves are made the way the originals were made. The
              resale royalty mechanic routes a share of every secondary-market sale back to the
              copyright holders, because that is the deal this platform makes possible and the one
              the artists deserve.
            </p>
            <p
              className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]"
            >
              We keep the runs short, between 200 and 500 copies, and we do not repress. The
              scarcity is real: the rarity table on every digital edition reflects exactly what the
              generator produced, counts sum to the run, and the numbers are on-chain and public.
              When a pressing sells out, it is done.
            </p>
          </div>
        </Container>
      </Section>

      {/* ================================================================
          4. How tap-to-verify works, honestly (the printed-insert block)
          Paper-stock insert. 3-state interactive walk-through.
          Anchor: #verify (linked from the footer)
          ================================================================ */}
      <Section data-motion="section-rise">
        <Container>
          <AuthExplainer />
        </Container>
      </Section>

      {/* ================================================================
          5. Why we built it (proud and defiant)
          Specific bootleg problem stated. Coral as the obi-red/defiant accent.
          Collector and shop notes: named person + role + specific outcome.
          ================================================================ */}
      <Section data-motion="section-rise" className="bg-[var(--ground-oxblood)]">
        <Container>
          <p
            className="mb-[var(--space-lg)] font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-mid)]"
          >
            Why we built this
          </p>

          <div className="grid gap-[var(--space-section)] lg:grid-cols-[1fr_1fr] items-start">
            {/* Story: the specific bootleg problem and the fix */}
            <div className="flex flex-col gap-[var(--space-lg)] max-w-[65ch]">
              <h2
                className="font-[family-name:var(--font-display)] text-[length:var(--fs-headline)] font-bold leading-[var(--lh-headline)] tracking-[var(--ls-headline)] text-[var(--ink-coral)]"
              >
                We were getting ripped off. So were the artists.
              </h2>
              <p
                className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-hi)]"
              >
                Starting in early 2024, bootleg copies of Substrata pressings began showing up at
                secondhand shops and online platforms: photocopied jacket art with the registration
                slightly off, dead-stock filler vinyl with none of the cut quality, reselling at or
                above our original pressing prices. Buyers were paying Substrata prices for something
                we never made, and none of that money reached us or the artists and estates we license
                from.
              </p>
              <p
                className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]"
              >
                We built this platform to fix that. Every pressing now ships with an NFC chip and a
                foil-numbered obi strip. A buyer or shop can verify in two seconds, for free, with no
                wallet and no app, that the record in their hands is genuine and which numbered copy
                it is. And every time a genuine pressing changes hands on a secondary market, a share
                of the sale routes back to the estate or the musicians who made the music, because the
                royalty split is configured into the contract.
              </p>
              <p
                className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]"
              >
                That is the whole thing. Prove it is real. Reward who owns one. Pay the artist back.
              </p>
            </div>

            {/* Notes: named person + role + specific outcome */}
            <div className="flex flex-col gap-[var(--space-lg)]">
              <p
                className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-mid)]"
              >
                From the people who use it
              </p>
              {NOTES.map((n) => (
                <figure
                  key={n.person}
                  className="flex flex-col gap-[var(--space-sm)] border-l-2 border-[var(--ink-coral)] pl-[var(--space-lg)]"
                >
                  {/* Quote is long prose, placed as a proper text block not inside a card */}
                  <blockquote>
                    <p
                      className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-hi)] italic max-w-[55ch]"
                    >
                      {n.note}
                    </p>
                  </blockquote>
                  <figcaption
                    className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-mid)]"
                  >
                    {n.person}, {n.role}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </Container>
      </Section>

      {/* ================================================================
          6. A quiet close + paths out
          Warm invitation links to catalog and verify. Not a hard CTA wall.
          ================================================================ */}
      <Section data-motion="section-rise">
        <Container width="narrow">
          <div className="flex flex-col items-start gap-[var(--space-xl)]">
            <h2
              className="font-[family-name:var(--font-display)] text-[length:var(--fs-headline)] font-bold leading-[var(--lh-headline)] tracking-[var(--ls-headline)] text-[var(--text-hi)] max-w-[30ch]"
            >
              Every pressing is numbered, chipped, and provable.
            </h2>
            <p
              className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)] max-w-[60ch]"
            >
              The catalog is the proof. Browse the pressings, or tap to verify one you already have.
            </p>
            <div className="flex flex-wrap gap-[var(--space-md)]">
              <Link
                href="/pressings"
                className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[var(--r-sm)] bg-[var(--ink-marigold)] px-6 py-[13px] font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)] text-[var(--ground)] transition-[background-color,color,transform] duration-[var(--duration-base)] [transition-timing-function:var(--ease-tonearm)] hover:bg-[var(--ink-overprint)] hover:text-[var(--text-hi)] active:scale-[0.985] focus-visible:outline focus-visible:outline-[var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring-offset)]"
              >
                Browse the pressings
              </Link>
              <Link
                href="/verify"
                className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[var(--r-sm)] border border-[var(--border-hairline)] bg-transparent px-6 py-[13px] font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)] text-[var(--text-hi)] transition-[border-color,color] duration-[var(--duration-base)] [transition-timing-function:var(--ease-tonearm)] hover:border-[var(--ink-marigold)] hover:text-[var(--ink-marigold)] active:scale-[0.985] focus-visible:outline focus-visible:outline-[var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring-offset)]"
              >
                Tap to verify
              </Link>
            </div>
          </div>
        </Container>
      </Section>
    </SiteChrome>
  );
}
