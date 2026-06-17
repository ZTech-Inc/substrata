// components/verify/VerifyResult.tsx
//
// The resolved verification result for /verify/[tag]: the product's soul. It renders
// one of three honest verdict states (genuine, already-claimed, flagged) plus a
// distinct network-error state, on the warm-dim ground, comprehensible above the
// fold on a phone at a shop counter.
//
// Color is NEVER the only signal. Every state is carried by an explicit WORD, a
// distinct MARK, and a distinct LAYOUT (and, in Phase 4.5, the riso second-pass
// motion, which completes on genuine and withholds on flagged). A red-green or
// blue color-blind shopkeeper reads the result instantly with color removed.
//
// CRITICAL signature markup contract (.portfolio-factory/motion-plan.md §1.4). The
// Phase 4.5 GSAP reveal attaches WITHOUT restructuring this, so:
//   - the result wrapper carries data-motion="verify-reveal" and
//     data-verdict="genuine | claimed | flagged".
//   - the cover renders via <CoverTile> (its named ids #cover-base /
//     #cover-second-pass / #cover-grain / #platter-disc / #tonearm are the timeline
//     targets) on the genuine and claimed states.
//   - the verdict MARK is its own element (<VerdictMark>, data-motion="verdict-mark").
//   - the verdict WORD is plain server-rendered text inside an aria-live region,
//     NEVER animated as the carrier of meaning, so reduced-motion and screen-readers
//     get the truth from first paint.
// This file builds the correct STATIC END-STATE; reduced-motion shows exactly this.

import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { CoverTile } from "@/components/collection/CoverTile";
import { OnChainFact } from "@/components/OnChainFact";
import { Button } from "@/components/ui/button";
import { VerdictMark, type VerdictState } from "@/components/verify/VerdictMark";
import { pad3, formatDate as formatMintDate, formatYear } from "@/lib/format";
import type { ResolvedVerification, ResolvedGenuine } from "@/lib/verify-resolution";

// ---------------------------------------------------------------------------
// Small formatting helpers: the label's numbers in the body face, never mono.
// pad3 and the UTC-pinned date formatters live in lib/format.ts (the canonical
// module) so server and client always render the same day from a date-only seed.
// ---------------------------------------------------------------------------

/** "verified 3 times" / "verified once", plain language, body face. */
function verifiedPhrase(count: number): string {
  if (count <= 1) return "Verified once";
  return `Verified ${count} times`;
}

// ---------------------------------------------------------------------------
// Shared bits
// ---------------------------------------------------------------------------

function Eyebrow({ children, tone }: { children: React.ReactNode; tone: string }) {
  return (
    <p
      className={cn(
        "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
        "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
        tone,
      )}
    >
      {children}
    </p>
  );
}

/** A labeled fact line: a Label-face term + a body-face value (tabular figures). */
function Fact({
  term,
  children,
}: {
  term: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt
        className={cn(
          "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
          "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
          "text-[var(--text-low)]",
        )}
      >
        {term}
      </dt>
      <dd className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] tabular-nums text-[var(--text-hi)]">
        {children}
      </dd>
    </div>
  );
}

// ---------------------------------------------------------------------------
// The cover zone: the live numbered variant via CoverTile, with the motion-plan's
// named ids intact (they live inside CoverTile). The frame holds the box so there
// is no layout shift, and a faint obi-number caption ties the digital twin to the
// physical copy.
// ---------------------------------------------------------------------------

function CoverZone({
  resolved,
  alt,
}: {
  resolved: ResolvedGenuine;
  alt: string;
}) {
  return (
    <figure className="flex flex-col gap-[var(--space-sm)]">
      <div
        className={cn(
          "relative aspect-square w-full overflow-hidden rounded-[var(--r-md)]",
          "border border-[var(--border-hairline)] bg-[var(--ground-oxblood)]",
          "shadow-[var(--shadow-resting-jacket)]",
        )}
      >
        {/* The CoverTile carries #cover-base / #cover-second-pass / #cover-grain /
            #platter-disc / #tonearm: the exact reveal-timeline targets. */}
        <CoverTile
          seed={resolved.coverSeed}
          theme="dim"
          size={560}
          alt={alt}
        />
      </div>
      <figcaption
        className={cn(
          "flex items-center justify-between gap-2",
          "font-[family-name:var(--font-display)] text-[length:var(--fs-label)]",
          "font-semibold uppercase leading-[var(--lh-label)] tracking-[var(--ls-label)]",
          "text-[var(--text-low)]",
        )}
      >
        <span>Obi {pad3(resolved.certificate.editionNumber)}</span>
        <span>{verifiedPhrase(resolved.verificationCount)}</span>
      </figcaption>
    </figure>
  );
}

// ---------------------------------------------------------------------------
// GENUINE (teal, earned). The certificate + provenance + perks + the pressing it
// belongs to, token id via OnChainFact. The riso reveal completes here in Phase 4.5.
// ---------------------------------------------------------------------------

function GenuineBody({ resolved }: { resolved: ResolvedGenuine }) {
  const { certificate: cert, pressing } = resolved;
  const claimed = resolved.state === "already-claimed";

  const coverAlt = `Generative riso cover for ${pressing.title}, pressing ${pad3(
    cert.editionNumber,
  )} of ${cert.runSize}, marigold and coral over espresso with a concentric-groove motif.`;

  // The pay-the-artist line: the estate's cut named plainly (the mission, visible).
  const split = cert.royaltySplit;
  const sortedRecipients = [...split.recipients].sort(
    (a, b) => b.splitPercent - a.splitPercent,
  );

  return (
    <div className="grid grid-cols-1 gap-[var(--space-xl)] lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] lg:items-start">
      {/* The object zone: the exact numbered cover (left on wide, top on narrow). */}
      <div className="order-2 lg:order-1">
        <CoverZone resolved={resolved} alt={coverAlt} />
      </div>

      {/* The provenance + perks zone. */}
      <div className="order-3 flex flex-col gap-[var(--space-lg)] lg:order-2">
        {/* The honest artifact line: what this digital twin is. */}
        <p className="max-w-[60ch] font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
          This is the digital twin of your copy: a Substrata reissue of{" "}
          {pressing.artist}, pressed in {formatYear(cert.mintDate)}.
          {claimed
            ? " Its digital edition is owned by someone already, and we keep the owner private."
            : ""}
        </p>

        {/* The numbered match + provenance facts. One column on a phone (so the
            label's numbers keep their labels and never crowd), two from sm up. */}
        <dl className="grid grid-cols-1 gap-x-[var(--space-lg)] gap-y-[var(--space-md)] sm:grid-cols-2">
          <Fact term="Pressing">
            {pad3(cert.editionNumber)} <span className="text-[var(--text-low)]">of {cert.runSize}</span>
          </Fact>
          <Fact term="Pressed">{formatMintDate(cert.mintDate)}</Fact>
          <Fact term="Artist">{pressing.artist}</Fact>
          <Fact term="Format">{pressing.format}</Fact>
        </dl>

        {/* Pay-the-artist made visible: resale royalty + the split, plain language. */}
        <div className="rounded-[var(--r-md)] border border-[var(--border-hairline)] bg-[var(--surface-1)] p-[var(--space-md)]">
          {/* On the raised surface-1, the small label steps up to text-mid to hold
              AA (text-low is only safe at label size on the ground, DESIGN.md §2). */}
          <Eyebrow tone="text-[var(--text-mid)]">Where resale value goes</Eyebrow>
          <p className="mt-2 font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-hi)]">
            Resells route{" "}
            <span className="tabular-nums">{split.totalRoyaltyPercent}%</span> back to
            the music:{" "}
            {sortedRecipients.map((r, i) => (
              <React.Fragment key={r.id}>
                <span className="tabular-nums">{r.splitPercent}%</span> to{" "}
                {/* Recipient names are seeded plainly, e.g. "The Soul Brothers Inc.
                    (estate)"; the parenthetical role reads as natural English and
                    keeps the artist/estate cut legible (pay-the-artist, visible). */}
                {r.name.replace(/\s*\(([^)]+)\)\s*$/, " $1")}
                {i < sortedRecipients.length - 1 ? ", " : "."}
              </React.Fragment>
            ))}
          </p>
        </div>

        {/* Perks: short, scannable, music-real. Not prose in a card. */}
        <div className="flex flex-col gap-[var(--space-sm)]">
          <Eyebrow tone="text-[var(--text-low)]">
            {claimed ? "What this edition unlocks" : "Yours to claim with the edition"}
          </Eyebrow>
          <ul className="flex flex-col gap-2">
            {cert.perks.map((perk) => (
              <li
                key={perk.id}
                className="flex items-start gap-2.5 font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-hi)]"
              >
                <span
                  aria-hidden="true"
                  className="mt-[0.55em] size-1.5 shrink-0 rounded-[var(--r-full)] bg-[var(--ink-marigold)]"
                />
                <span>{perk.label}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* The copyable on-chain fact: the token id, the only mono datum here. */}
        <div className="flex flex-wrap items-center gap-2">
          <OnChainFact
            label="Token id"
            value={`#${cert.tokenId}`}
            kind="token-id"
          />
          <OnChainFact
            label="Standard"
            value={pressing.tokenStandard}
            kind="standard"
          />
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Onward actions (bottom, secondary). Genuine-unclaimed -> claim; already-claimed
// -> transfer guidance. Never competing with the verdict.
// ---------------------------------------------------------------------------

function GenuineActions({ resolved }: { resolved: ResolvedGenuine }) {
  if (resolved.state === "already-claimed") {
    return (
      <div className="flex flex-col gap-[var(--space-sm)] border-t border-[var(--border-hairline)] pt-[var(--space-lg)]">
        <p className="max-w-[60ch] font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
          Bought this record secondhand? Here is how the digital edition transfers to
          the new owner.
        </p>
        <div>
          <Button
            render={<Link href={`/pressings/${resolved.pressingSlug}`} />}
            variant="ghost"
            className="btn-ghost min-h-[44px]"
          >
            See how transfers work
          </Button>
        </div>
      </div>
    );
  }

  // Genuine, unclaimed: claim hands off to the dApp (which owns wallet connect).
  return (
    <div className="flex flex-col gap-[var(--space-sm)] border-t border-[var(--border-hairline)] pt-[var(--space-lg)]">
      <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-title)] font-semibold leading-[var(--lh-title)] text-[var(--text-hi)]">
        The dub-plate cut is yours to claim.
      </p>
      <div className="flex flex-wrap gap-[var(--space-sm)]">
        <Button
          render={<Link href={`/drop/${resolved.pressingSlug}`} />}
          variant="ink"
          className="btn-ink min-h-[44px]"
        >
          Claim the digital edition
        </Button>
        <Button
          render={<Link href={`/pressings/${resolved.pressingSlug}`} />}
          variant="ghost"
          className="btn-ghost min-h-[44px]"
        >
          See the pressing
        </Button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// FLAGGED (coral, never crypto-red-alarm, never accuses the holder). The cover and
// provenance zone is replaced by plain, calm guidance. The platter pointedly does
// not spin up (Phase 4.5); the static layout, coral broken mark, and the
// cannot-verify word carry it with zero motion.
// ---------------------------------------------------------------------------

function FlaggedBody({ tagId }: { tagId: string }) {
  return (
    <div className="flex max-w-[64ch] flex-col gap-[var(--space-lg)]">
      {/* Non-accusatory reassurance. */}
      <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-title)] leading-[var(--lh-title)] text-[var(--text-hi)]">
        This does not mean you did anything wrong. It means this tag did not match a
        record we pressed.
      </p>

      {/* Calm guidance: try this, then this, then report. */}
      <div className="flex flex-col gap-[var(--space-md)] rounded-[var(--r-md)] border border-[var(--border-hairline)] bg-[var(--surface-1)] p-[var(--space-lg)]">
        {/* text-mid on the raised surface so the small label holds AA. */}
        <Eyebrow tone="text-[var(--text-mid)]">What to try</Eyebrow>
        <ol className="flex flex-col gap-[var(--space-sm)]">
          {[
            "Tap the chip seated inside the jacket, holding your phone flat against the sleeve.",
            "If that does not read, scan the QR printed on the foil obi strip.",
            "If it still will not verify, report it and we will look into the tag.",
          ].map((step, i) => (
            <li
              key={i}
              className="flex items-start gap-3 font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-hi)]"
            >
              <span
                aria-hidden="true"
                className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-[var(--r-full)] border border-[var(--border-hairline)] font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold tabular-nums text-[var(--text-mid)]"
              >
                {i + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* The tag we could not match, shown plainly (not as an on-chain fact: it is
          not a genuine on-chain primitive, it is the unmatched code). */}
      <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-mid)]">
        The code we could not match: {tagId}.
      </p>

      <div className="flex flex-wrap gap-[var(--space-sm)] border-t border-[var(--border-hairline)] pt-[var(--space-lg)]">
        <Button
          render={<Link href="/verify" />}
          variant="coral"
          className="btn-ink min-h-[44px]"
        >
          Try another tap
        </Button>
        <Button
          render={<Link href="/about#authentication" />}
          variant="ghost"
          className="btn-ghost min-h-[44px]"
        >
          How to report this
        </Button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// ERROR (distinct from flagged: a network blip, not a verdict). Plain what-happened
// + how-to-fix + a retry. No coral alarm semantics, a different mark and copy, so a
// holder's genuine record is never told it "cannot be verified" on a blip.
// ---------------------------------------------------------------------------

function ErrorBody({ tagId }: { tagId: string }) {
  return (
    <div className="flex max-w-[60ch] flex-col gap-[var(--space-lg)]">
      <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-title)] leading-[var(--lh-title)] text-[var(--text-hi)]">
        We could not reach the verification service just now. Check your connection
        and try again. This is a hiccup on our side, not a problem with your record.
      </p>
      <div className="flex flex-wrap gap-[var(--space-sm)]">
        {/* A real retry: re-resolve the same tag. */}
        <Button
          render={<Link href={`/verify/${encodeURIComponent(tagId)}`} />}
          variant="ink"
          className="btn-ink min-h-[44px]"
        >
          Try again
        </Button>
        <Button
          render={<Link href="/verify" />}
          variant="ghost"
          className="btn-ghost min-h-[44px]"
        >
          Start over
        </Button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// The verdict header: the two-second read. The MARK + the WORD, side by side. The
// word is plain server-rendered text inside an aria-live region (never animated as
// the carrier of meaning). The supporting line settles below.
// ---------------------------------------------------------------------------

interface VerdictHeaderProps {
  markState: VerdictState;
  /** The Display verdict word (AAA on its surface). */
  word: string;
  /** The settling sub-line below the word (body face). */
  subline: string;
  /** The eyebrow tone class (color is reinforcement only). */
  eyebrowTone: string;
  eyebrow: string;
}

function VerdictHeader({
  markState,
  word,
  subline,
  eyebrowTone,
  eyebrow,
}: VerdictHeaderProps) {
  return (
    <div className="flex flex-col gap-[var(--space-md)]">
      <div className="flex items-start gap-[var(--space-md)] sm:gap-[var(--space-lg)]">
        <VerdictMark state={markState} className="mt-1" />
        <div className="flex flex-col gap-[var(--space-xs)]">
          <Eyebrow tone={eyebrowTone}>{eyebrow}</Eyebrow>
          {/* The verdict WORD: AAA Text High, plain text, inside the live region
              (the wrapper below provides aria-live), present from first paint. It
              is the section's accessible name (aria-labelledby on the wrapper). */}
          <h1
            id="verify-verdict-word"
            className="font-[family-name:var(--font-display)] text-[length:var(--fs-display)] font-extrabold leading-[var(--lh-display)] tracking-[var(--ls-display)] text-balance text-[var(--text-hi)]"
          >
            {word}
          </h1>
        </div>
      </div>
      <p className="max-w-[60ch] font-[family-name:var(--font-body)] text-[length:var(--fs-title)] leading-[var(--lh-title)] text-[var(--text-mid)]">
        {subline}
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// VerifyResult: the dispatcher. Lays the EXACT signature markup on the wrapper.
// ---------------------------------------------------------------------------

export interface VerifyResultProps {
  resolved: ResolvedVerification;
}

export function VerifyResult({ resolved }: VerifyResultProps) {
  // data-verdict drives the Phase 4.5 timeline branch. Map the resolved state to
  // the three reveal verdicts (error is not a reveal; it renders without the
  // verify-reveal wrapper so the timeline never runs on a blip).
  if (resolved.state === "error") {
    return (
      <section
        aria-labelledby="verify-verdict-word"
        className="flex flex-col gap-[var(--space-xl)]"
      >
        <div aria-live="polite">
          <VerdictHeader
            markState="error"
            eyebrow="Service unavailable"
            eyebrowTone="text-[var(--text-mid)]"
            word="We could not check this just now."
            subline="The verification service did not answer. Your record is fine; this is a network hiccup, not a verdict."
          />
        </div>
        <ErrorBody tagId={resolved.tagId} />
      </section>
    );
  }

  if (resolved.state === "flagged") {
    return (
      <section
        data-motion="verify-reveal"
        data-verdict="flagged"
        aria-labelledby="verify-verdict-word"
        className="flex flex-col gap-[var(--space-xl)]"
      >
        <div aria-live="polite">
          <VerdictHeader
            markState="flagged"
            eyebrow="Cannot verify"
            eyebrowTone="text-[var(--ink-coral)]"
            word="We cannot verify this as a genuine Substrata pressing."
            subline="We checked the chip against every record we have pressed and found no match."
          />
        </div>
        <FlaggedBody tagId={resolved.tagId} />
      </section>
    );
  }

  // genuine or already-claimed: both render the cover (the reveal target) and carry
  // data-verdict for the timeline branch.
  const claimed = resolved.state === "already-claimed";
  const verdictNumber = `Pressing ${pad3(resolved.certificate.editionNumber)} of ${resolved.certificate.runSize}.`;

  return (
    <section
      data-motion="verify-reveal"
      data-verdict={claimed ? "claimed" : "genuine"}
      aria-labelledby="verify-verdict-word"
      className="flex flex-col gap-[var(--space-xl)]"
    >
      <div aria-live="polite">
        <VerdictHeader
          markState={resolved.state}
          eyebrow={claimed ? "Genuine, and spoken for" : "Genuine"}
          eyebrowTone={claimed ? "text-[var(--ink-marigold-dim)]" : "text-[var(--teal-verified)]"}
          word={claimed ? `Genuine. ${verdictNumber} The digital edition is already claimed.` : `Genuine. ${verdictNumber}`}
          subline={
            claimed
              ? "This is a real Substrata pressing. Its digital edition is owned by someone already, and we keep the owner private."
              : "This is a real Substrata pressing, matched to the exact numbered copy in your hands."
          }
        />
      </div>

      <GenuineBody resolved={resolved} />
      <GenuineActions resolved={resolved} />
    </section>
  );
}

export default VerifyResult;
