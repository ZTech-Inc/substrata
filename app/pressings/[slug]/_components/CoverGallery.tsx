"use client";

// app/pressings/[slug]/_components/CoverGallery.tsx
//
// THE CENTERPIECE (briefs/pressing-detail.md §5 "The generative cover gallery"). A
// browsable gallery of the ACTUAL numbered variants in the run, rendered live (SVG via
// CoverTile), not stock images. A run of 300 has 300 distinct deterministic variants;
// this lets a collector browse and inspect individual numbered copies and see which
// traits each carries.
//
// PERFORMANCE DECISION (brief §10, client follow-up #2): the gallery does NOT eagerly
// paint hundreds of live SVGs. It paints a PAGED WINDOW of CoverTiles (an initial page,
// computed server-side to match the rarity-sheet distribution, then "load more" appends
// the next window). The WHOLE run stays conceptually addressable via a jump-to-number
// field that opens any copy directly in the inspector. The rendered sample reflects the
// true trait distribution (honesty rule): the scarce teal / foil run-out copies appear
// at their real frequency and are surfaced in the lead page, so the gallery never
// becomes a wall of rares or a pretty subset that misrepresents the run.
//
// VARIANT INSPECTOR (brief §7, default per §10): a CENTERED MODAL (Base UI dialog.tsx:
// backdrop dim with a warm scrim, focus trap, Escape, click-outside, mobile bottom-sheet),
// never an anchored popover that clips under the header. It shows the selected variant
// large with its full trait list and its on-chain token id (via OnChainFact, the only
// mono on the page).
//
// MOTION: tiles apply .hover-lift (Resting -> Raised Sleeve, transform/opacity, no glow);
// the modal open is the Base UI dialog motion (Phase 4.5 may layer the Framer Motion
// settle, but the primitive already animates correctly and respects reduced-motion).
// The center-label disc inside each tile is the only continuous-motion candidate and is
// owned by Phase 4.5 (the .platter-spinning class on #platter-disc); this craft pass
// leaves the static end-state.

import * as React from "react";
import { cn } from "@/lib/utils";
import { CoverTile } from "@/components/collection/CoverTile";
import { OnChainFact } from "@/components/OnChainFact";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { CoverVariant } from "@/lib/data/types";
import { pad3 } from "./format";

// A small marker shown on scarce tiles: the explicit word + a mark, never color alone.
function ScarceMark({ value }: { value: string }) {
  const isTeal = /teal/i.test(value);
  return (
    <span
      className={cn(
        "pointer-events-none absolute left-2 top-2 z-10 inline-flex items-center gap-1",
        "rounded-[var(--r-xs)] border px-1.5 py-0.5",
        "font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase leading-none tracking-[var(--ls-label)]",
        "bg-[color-mix(in_oklch,var(--ground)_72%,transparent)] backdrop-blur-0",
        isTeal
          ? "border-[var(--teal-verified)] text-[var(--teal-verified)]"
          : "border-[var(--ink-marigold)] text-[var(--ink-marigold)]",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-1.5 rounded-[var(--r-full)]",
          isTeal ? "bg-[var(--teal-verified)]" : "bg-[var(--ink-marigold)]",
        )}
      />
      Rare
    </span>
  );
}

// One gallery tile: the live cover, the numbered label, and the open affordance. The
// whole tile is the button that opens the inspector.
function GalleryTile({
  variant,
  edition,
  runSize,
  onOpen,
}: {
  variant: CoverVariant;
  edition: number;
  runSize: number;
  onOpen: (v: CoverVariant) => void;
}) {
  const scarce = variant.traits.find((t) => t.isScarce);
  return (
    <li className="relative">
      <button
        type="button"
        onClick={() => onOpen(variant)}
        className={cn(
          "hover-lift group relative block w-full overflow-hidden text-left",
          "rounded-[var(--r-md)] border border-[var(--border-hairline)]",
          "bg-[var(--surface-1)] shadow-[var(--shadow-resting-jacket)]",
          "outline-none focus-visible:outline focus-visible:outline-[var(--focus-ring)] focus-visible:outline-offset-[var(--focus-ring-offset)]",
        )}
        aria-label={`Open pressing ${pad3(edition)} of ${runSize}${scarce ? `, ${scarce.traitValue}` : ""}`}
      >
        {scarce && <ScarceMark value={scarce.traitValue} />}
        <div className="relative aspect-square w-full overflow-hidden bg-[var(--ground-oxblood)]">
          <CoverTile seed={variant.seed} variant={variant} theme="dim" size={300} decorative />
        </div>
        {/* The numbered label: the label's number in Spectral tabular figures. */}
        <span className="flex items-baseline justify-between gap-2 px-2.5 py-2 font-[family-name:var(--font-body)] tabular-nums">
          <span className="text-[length:var(--fs-body)] text-[var(--text-hi)]">
            {pad3(edition)}
            <span className="text-[var(--text-low)]"> / {runSize}</span>
          </span>
          <span className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--ink-marigold)] opacity-0 transition-opacity duration-[var(--duration-base)] group-hover:opacity-100 group-focus-visible:opacity-100">
            Inspect
          </span>
        </span>
      </button>
    </li>
  );
}

export interface CoverGalleryProps {
  /** Every numbered copy (cheap objects; only a paged window is painted). */
  allVariants: CoverVariant[];
  /** The initial page (computed server-side to reflect the rarity distribution). */
  initialVariants: CoverVariant[];
  /** How many tiles to add per "load more". */
  pageSize: number;
  runSize: number;
  /** The token id of the first copy (to compute edition numbers). */
  startTokenId: number;
  pressingTitle: string;
  pressingArtist: string;
  contractAddress: string;
  tokenStandard: string;
  /** PolygonScan token base, e.g. https://polygonscan.com/token/0x..?a= . */
  tokenExplorerBase?: string;
}

export function CoverGallery({
  allVariants,
  initialVariants,
  pageSize,
  runSize,
  startTokenId,
  pressingTitle,
  pressingArtist,
  contractAddress,
  tokenStandard,
  tokenExplorerBase,
}: CoverGalleryProps) {
  const [shown, setShown] = React.useState<CoverVariant[]>(initialVariants);
  const [selected, setSelected] = React.useState<CoverVariant | null>(null);
  const [jump, setJump] = React.useState("");
  const [jumpError, setJumpError] = React.useState<string | null>(null);

  const editionOf = React.useCallback(
    (tokenId: number) => tokenId - startTokenId + 1,
    [startTokenId],
  );

  // "Load more" appends the next window of copies not already shown, in token order.
  const loadMore = React.useCallback(() => {
    setShown((prev) => {
      const seen = new Set(prev.map((v) => v.tokenId));
      const next: CoverVariant[] = [];
      for (const v of allVariants) {
        if (next.length >= pageSize) break;
        if (!seen.has(v.tokenId)) next.push(v);
      }
      return [...prev, ...next].sort((a, b) => a.tokenId - b.tokenId);
    });
  }, [allVariants, pageSize]);

  const remainingToLoad = allVariants.length - shown.length;

  // Jump-to-number: open any copy in the run directly in the inspector.
  const onJump = React.useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const n = Number.parseInt(jump.trim(), 10);
      if (!Number.isFinite(n) || n < 1 || n > runSize) {
        setJumpError(`Enter a number between 1 and ${runSize}.`);
        return;
      }
      setJumpError(null);
      const variant = allVariants[n - 1];
      if (variant) setSelected(variant);
    },
    [jump, runSize, allVariants],
  );

  const selectedEdition = selected ? editionOf(selected.tokenId) : 0;
  const selectedScarce = selected?.traits.find((t) => t.isScarce);
  const tokenHref =
    selected && tokenExplorerBase ? `${tokenExplorerBase}${selected.tokenId}` : undefined;

  return (
    <div className="flex flex-col gap-[var(--space-lg)]">
      {/* The jump-to-number control: the whole run is addressable even though only a
          page is painted. A plain field, the field-focus class, the label's number. */}
      <form
        onSubmit={onJump}
        className="flex flex-wrap items-end gap-[var(--space-sm)]"
        aria-describedby={jumpError ? "gallery-jump-error" : undefined}
      >
        <div className="flex flex-col gap-1">
          <label
            htmlFor="gallery-jump"
            className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]"
          >
            Jump to a copy
          </label>
          <div className="flex items-center gap-2">
            <input
              id="gallery-jump"
              inputMode="numeric"
              pattern="[0-9]*"
              value={jump}
              onChange={(e) => {
                setJump(e.target.value);
                if (jumpError) setJumpError(null);
              }}
              placeholder={`1 to ${runSize}`}
              aria-invalid={jumpError ? true : undefined}
              className={cn(
                "field-focus w-32 rounded-[var(--r-sm)] border bg-[var(--ground)] px-3 py-2",
                "font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-hi)] tabular-nums",
                jumpError ? "border-[var(--ink-coral)]" : "border-[var(--border-hairline)]",
              )}
            />
            <Button type="submit" size="sm" className="btn-ink">
              Open copy
            </Button>
          </div>
        </div>
        {jumpError && (
          <p
            id="gallery-jump-error"
            className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--ink-coral)]"
          >
            {jumpError}
          </p>
        )}
      </form>

      {/* The paged grid of live variant tiles. Reflows 2 -> 6 columns; at 375px it is
          two columns with no clipped grid. */}
      <ul
        className={cn(
          "grid list-none grid-cols-2 gap-[var(--space-md)] p-0",
          "sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6",
        )}
      >
        {shown.map((variant) => (
          <GalleryTile
            key={variant.tokenId}
            variant={variant}
            edition={editionOf(variant.tokenId)}
            runSize={runSize}
            onOpen={setSelected}
          />
        ))}
      </ul>

      {/* Load-more + a plain count of how many of the run are shown. */}
      <div className="flex flex-wrap items-center gap-[var(--space-md)]">
        {remainingToLoad > 0 ? (
          <Button variant="ghost" onClick={loadMore} className="btn-ghost">
            Load more copies
          </Button>
        ) : null}
        <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] text-[var(--text-low)] tabular-nums">
          Showing {shown.length} of {runSize} numbered copies.
        </p>
      </div>

      {/* The variant inspector: a true centered modal. Controlled by `selected`. */}
      <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        {selected && (
          // Cap the height and scroll inside, so a tall inspector never clips off the
          // bottom-sheet on a short mobile viewport (no-clipping fidelity floor).
          <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-xl">
            <DialogHeader>
              <DialogTitle>
                Pressing {pad3(selectedEdition)} of {runSize}
              </DialogTitle>
              <DialogDescription>
                {pressingTitle}, {pressingArtist}. One numbered copy from the run, with the
                traits this exact pressing carries.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-[var(--space-lg)] sm:grid-cols-[minmax(0,200px)_minmax(0,1fr)]">
              {/* The selected variant large. */}
              <div className="relative mx-auto aspect-square w-full max-w-[260px] overflow-hidden rounded-[var(--r-md)] border border-[var(--border-hairline)] bg-[var(--ground-oxblood)]">
                <CoverTile
                  seed={selected.seed}
                  variant={selected}
                  theme="dim"
                  size={300}
                  idSuffix={`inspect-${selected.tokenId}`}
                  decorative
                />
              </div>

              {/* The full trait list + the on-chain token id. */}
              <div className="flex flex-col gap-[var(--space-md)]">
                {selectedScarce && (
                  <p
                    className={cn(
                      "inline-flex w-fit items-center gap-1.5 rounded-[var(--r-xs)] border px-2 py-0.5",
                      "font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)]",
                      /teal/i.test(selectedScarce.traitValue)
                        ? "border-[var(--teal-verified)] text-[var(--teal-verified)]"
                        : "border-[var(--ink-marigold)] text-[var(--ink-marigold)]",
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "size-1.5 rounded-[var(--r-full)]",
                        /teal/i.test(selectedScarce.traitValue)
                          ? "bg-[var(--teal-verified)]"
                          : "bg-[var(--ink-marigold)]",
                      )}
                    />
                    Rare copy
                  </p>
                )}

                <dl className="flex flex-col gap-2">
                  {selected.traits.map((trait) => (
                    <div
                      key={`${trait.traitCategory}-${trait.traitValue}`}
                      className="flex items-baseline justify-between gap-3 border-b border-[var(--border-hairline)] pb-2 last:border-b-0"
                    >
                      <dt className="font-[family-name:var(--font-display)] text-[length:var(--fs-label)] font-semibold uppercase tracking-[var(--ls-label)] text-[var(--text-low)]">
                        {trait.traitCategory}
                      </dt>
                      <dd
                        className={cn(
                          "text-right font-[family-name:var(--font-body)] text-[length:var(--fs-body)]",
                          trait.isScarce ? "text-[var(--text-hi)]" : "text-[var(--text-mid)]",
                        )}
                      >
                        {trait.traitValue}
                      </dd>
                    </div>
                  ))}
                </dl>

                {/* The on-chain token id (the only mono in the inspector). */}
                <div className="flex flex-wrap gap-2 pt-1">
                  <OnChainFact
                    label="Token id"
                    value={`#${selected.tokenId}`}
                    kind="token-id"
                    truncate={false}
                    href={tokenHref}
                  />
                  <OnChainFact label="Standard" value={tokenStandard} kind="standard" />
                </div>

                {/* A plain note: where the contract lives, without re-rendering the full
                    facts block (that lives in the metadata section below). */}
                <p className="font-[family-name:var(--font-body)] text-[length:var(--fs-body)] leading-[var(--lh-body)] text-[var(--text-low)]">
                  Part of the {pressingTitle} edition on contract{" "}
                  <span className="text-[var(--text-mid)]">{contractAddress}</span>.
                </p>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}

export default CoverGallery;
