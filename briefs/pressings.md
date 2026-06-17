# Shape brief: Pressings (catalog), `/pressings`

**Status: CONFIRMED**

<!--
Self-answered from PRODUCT.md, DESIGN.md, BRIEF.md, and .portfolio-factory/client-decisions.md
(Phase 2 discovery interrogation). No Client round-trip needed: every shape input (purpose,
audience, content ranges, states, color strategy, scene sentence, anchor references, anti-goals,
generative-art treatment) is decided on disk. Sources cited inline.
Image gate: SKIPPED, reason "no built-in image generation". Visual direction is given in words.
Discovery rounds 1-3 (shape.md) were resolved against the four docs rather than re-asked, per the
runner spec ("answer it yourself if the answer is already on disk").
-->

## 1. Feature Summary

The browsable catalog of every Substrata pressing: limited vinyl reissues and originals, each shown as a riso-printed jacket card with its run size, how many remain, secondary-market floor, and rarity at a glance. It is Marcus the collector's hunting ground (PRODUCT.md Users; BRIEF.md Surfaces) and the curious shop owner's way in. Each card is a live generative cover tile (not a stock photo), and the list filters and sorts by the axes a crate-digger actually hunts on. The card links to the pressing detail at `/pressings/[slug]`; this list and that detail are one tightly-coupled flow.

## 2. Primary User Action

**Find the right pressing to open.** A collector scans, filters by what they care about (genre, status, run size, chain), sorts by scarcity or floor or recency, and clicks into a pressing's detail to evaluate and mint or claim. Success: the collector lands on the catalog, narrows to the handful that matter, and clicks through to a detail page with intent. The secondary action is the curious shop owner peeling off toward `/verify`.

## 3. Design Direction

**Color strategy: Committed, leaning toward Full palette on the cards.** Per DESIGN.md the two riso inks (marigold primary, coral secondary) do real work over the warm-dim espresso/oxblood ground; the generative jacket tiles are where the palette goes fullest (two inks plus the rare teal on the scarcest pressings). The page chrome stays Committed (marigold for selected filters, active affordances, the one CTA per card); the wall of jackets supplies the chromatic richness. This is not Restrained, do not collapse it to a single accent.

**Theme scene sentence (from client-decisions.md item 3, verbatim anchor):** *"It is a Saturday afternoon in a dim New Orleans record shop, dust in the warm light, and a collector pulls a heavyweight pressing off the rack and taps the sleeve."* The room is dim and warm. This is the canonical warm-dim espresso/oxblood ground (`--ground` `#2B211B`, `--ground-oxblood` `#3D2622`), never neutral or space-black. The catalog is a public surface, so it lives entirely on the dim stock (no paper stock here; paper is reserved for admin data canvases).

**Named anchor references** (objects and printed matter, not "modern/clean"):
- A **serious reissue label's release wall** (think the way Numero Group, Now-Again, or Soul Jazz present a catalog of deep-funk and soul reissues: art-directed jackets, real discographic metadata, crate-digger respect), reinterpreted as a dim warm shop wall rather than a white e-commerce grid.
- A **record-shop new-arrivals rack and the riso-printed flyer pinned beside it**: jackets stood up with obi strips, a printed list of what is in and what is gone, ink on warm stock.
- The **back of a reissue jacket / a release sheet**: where run size, matrix, and pressing facts are set in real type with a compositor's hierarchy.

Reject on sight (carried from PRODUCT.md Anti-references and client-decisions.md item 6): crypto-neon-on-black; an OpenSea-style PFP collection grid of identical squares with swapped traits (the cards must read as art-directed sleeves, never generator soup); a clinical white SaaS / Stripe-clean product grid; a Webflow agency template of identical icon-heading-blurb cards; the Cinnabar calm-light bone-paper ledger look. No em dash anywhere.

## 4. Scope

- **Fidelity:** production-ready. This is the shipped catalog, not a sketch.
- **Breadth:** one full public surface (the catalog index), including its filter/sort system and all list states. The pressing detail is a separate brief (`briefs/pressing-detail.md`).
- **Interactivity:** shipped-quality. Filters and sort are live, reflected in the URL (BRIEF.md "Catalog filtering and sort": state reflected in the URL), shareable and back-button-correct.
- **Time intent:** polish until it ships.

## 5. Layout Strategy

Editorial and music-poster, with print structure (client-decisions.md item 4 density: generous and graphic where the music lives). Not a uniform e-commerce grid.

- **Catalog header / title block.** A hand-set Big Shoulders Display title ("Pressings" or "The catalog", poster-sized, line-height 0.92) with a one-line plainspoken subhead in Spectral that frames it as a crate-digger's hunting ground, plus a live count of pressings shown ("16 pressings, 4 minting now"). Set the count and all numbers in Spectral tabular figures, never mono (DESIGN.md Mono-Is-On-Chain-Only Rule).
- **Filter + sort bar.** Sits directly under the header, sticky on scroll at wide and mid so the collector keeps controls while browsing the wall. Filter chips (DESIGN.md `chip-filter`: transparent, hairline, Text Mid, `--r-xs` 3px; selected fills marigold with espresso label). Grouped by axis: Genre, Status, Run size, Chain. Sort is a labeled control (Release date / Floor price / Scarcity remaining), not a chip. A result count and a "Clear filters" reset live in the bar. On narrow this collapses to a "Filter and sort" button opening a centered modal sheet (bottom-sheet on mobile), per DESIGN.md (modals are true centered modals with focus trap; never an anchored popover clipping under the header).
- **The jacket wall.** The body is the grid of pressing cards. Vary it so it is not a monotonous matrix: a poster-rhythm where the current/featured drop or the freshest minting pressing can take a larger cell, the rest in a responsive multi-column flow (roughly 3-up wide, 2-up mid, 1-up narrow). Asymmetry and breathing room over a rigid identical-card grid (DESIGN.md bans identical card grids; client-decisions.md "generous and graphic").
- **The card itself (`card-jacket`, DESIGN.md):** Surface One (`#43352B`), `--r-md` (8px), 20px padding, Resting Jacket shadow at rest lifting to Raised Sleeve on hover. Top: the **live generative cover tile** (square, the jacket art), built inline as SVG/p5 (see Content Requirements), with the slight riso misregistration on its frame. Below the tile, in a compositor's hierarchy: pressing **title** (Big Shoulders Display headline) and **artist** (Spectral), a one-line genre/format eyebrow label (uppercase Label), then a tight fact row: **run size and remaining** ("044 / 300 remain" or "Sold out"), **floor** in ETH with USD companion, and a **status pill**. A single status-appropriate CTA reads as the card's affordance (the whole card is the link to detail; the explicit CTA verb changes by status, see Key States). No long prose in the card (hard rule): the card is short and scannable; the story lives on the detail page.
- **Rhythm.** Generous section padding (`--section` clamp 64-112px) around the wall; tight, deliberate internal card rhythm. Paper grain / halftone texture visible over the ground (client-decisions.md `--grain`: must be visible, not buried at 2%).

## 6. Key States

Every state designed (loading, empty, error, populated, plus the per-pressing status states):

- **Loading.** The wall renders skeleton jacket cards: warm Surface One blocks at card dimensions with a quiet dimmed-marigold shimmer-free settle (no infinite shimmer, banned). Filter bar is present and interactive immediately. Generative tiles can paint in once their seed resolves; the skeleton holds layout so nothing shifts.
- **Empty (no pressings match the active filters).** Acknowledge + value + action (content-and-copy.md): e.g. *"No pressings match those filters yet. Loosen the genre, or browse all 16."* with a "Clear filters" button. Never a blank grid. Distinct from a true zero-catalog state (which would not occur with seeded data but is handled with the same pattern).
- **Error (the catalog failed to load).** Plain, in-voice, what + why + fix (DESIGN.md errors are plain and tell you what to do): e.g. *"We could not load the catalog just now. Refresh the page, or come back in a minute."* with a "Try again" action. Coral is the error semantic but the message carries the meaning, not the color alone.
- **Populated (the default).** The full jacket wall with the filter/sort bar reflecting URL state. Result count visible.
- **Per-pressing status states** (each card and its status pill, distinguished by an explicit word + treatment, never color alone, per the accessibility commitments):
  - **Minting now**: the live drop; marigold-forward status pill, CTA "Mint the edition". Remaining count shown ("212 of 300 remain").
  - **Claimable**: genuine physical copies exist whose digital twin can still be claimed; CTA "Claim your copy". Reads warm/marigold, not alarming.
  - **Sold out**: run fully minted; the pill reads "Sold out" plainly, the card de-emphasizes the mint CTA and instead surfaces the secondary-market floor and a "View on the secondary market" path; the card stays browsable (it is still the collector's reference). Treatment is a settled, retired feel, never a disabled-brand-color wash; if a control is disabled it follows the warm-grey-on-ground disabled treatment (DESIGN.md).
  - **Secondary** (an original/older pressing whose primary mint is closed and that trades secondhand): surfaces floor and last-sale, CTA "See provenance" into detail.
  - **Upcoming** (announced, not yet minting): a quiet "Pressing soon" pill with a release date; no countdown-to-drop theater (anti-reference). CTA "Read the pressing" into detail.

## 7. Interaction Model

- **Browse to detail.** The whole jacket card is a link to `/pressings/[slug]`. Hover lifts the card (Resting → Raised Sleeve, a weighty 220-420ms settle, transform/opacity only, no float-drift) and the generative tile may animate its riso second-pass subtly (Phase 4.5 owns the real motion; craft does a light pass). Focus shows the brand focus ring (2px marigold, ground offset).
- **Filter.** Clicking a filter chip toggles it selected (fills marigold). Multiple chips within an axis are OR; across axes are AND. The wall re-filters in place; the result count updates; the URL updates (query params, e.g. `?genre=deep-funk&status=minting&run=lte-300&sort=scarcity`). Back/forward navigates filter history correctly.
- **Sort.** The sort control reorders the wall: Release date (newest first default within a chosen sort), Floor price (high or low), Scarcity remaining (fewest remaining first, the crate-digger's "what is about to be gone"). Sort persists in the URL.
- **Reset.** "Clear filters" returns to the unfiltered, default-sorted wall and clears the query string.
- **Narrow.** The filter/sort bar collapses to one "Filter and sort" button; tapping opens a centered modal (mobile bottom-sheet) holding all chips and the sort control with an "Apply" and a "Clear"; the count of active filters shows on the button.
- **Copy-to-clipboard / on-chain facts** do not belong on the catalog cards (chain data is a detail-page concern); the catalog shows the label's numbers (floor, remaining, run) in Spectral, and at most a chain badge as a short Label (e.g. "Polygon"), never a raw address.

## 8. Content Requirements

All content reads like a careful human wrote it for this label (content-and-copy.md). Real catalog names, real numbers, no Lorem ipsum, no em dashes.

**Catalog data (drives `lib/data/mock/data.ts`; types in `lib/data/types.ts`: Pressing, DigitalEdition, RoyaltySplit).** 12 to 16 pressings (BRIEF.md Content requirements), each a plausible deep-funk / gulf-coast-soul / second-line-brass / dub reissue or original, with:
- **Title + artist + format/year**, real-sounding and specific. Seed at least these confirmed examples (named in BRIEF.md so the detail brief and Home stay consistent): *"Bayou Telephone", The Soul Brothers Inc. (1971 reissue)*; *"Second Line Sermon", Tremé Brass Collective (original pressing)*; *"Dub for the Drowned", King Hollow (dub reissue)*. Invent the remaining ~9-13 in the same register (e.g. gulf-coast soul, second-line brass, deep-funk 45 reissues, dub plates), each with a distinct artist and year across 2024-2026.
- **Genre** (deep funk, gulf-coast soul, second-line brass, dub): the Genre filter values.
- **Run size 150 to 500** and a **remaining count** (remaining never exceeds run; sold-out pressings remain 0).
- **Release date 2024-2026**, spaced out (not all one year).
- **Status** per pressing across the set: ensure at least one each of minting, claimable, sold-out, secondary, and upcoming so every Key State is populated; BRIEF.md asks for a visible mix.
- **Secondary-market floor 0.04 to 0.6 ETH** with a MATIC/USD companion, and a **last-sale**. Internally consistent.
- **Chain:** ERC-1155 on Polygon (the Chain filter; shown as a short "Polygon" badge on the card, full chain facts on detail).
- A short rarity summary surfaceable on the card ("rarest variant: teal run-out, 1 of 300") drawn from the pressing's rarity sheet (full sheet lives on detail).

**Copy:**
- **Page title + subhead** in the label's voice (crate-digger, plainspoken). Headline names the thing concretely (not "Browse our collection").
- **Filter chip labels:** the genre names; status words ("Minting", "Claimable", "Sold out", "Secondary", "Upcoming"); run-size buckets in plain terms (e.g. "Under 300", "300 to 500"); chain ("Polygon"). Sort labels: "Newest", "Floor price", "Fewest remaining".
- **Empty-state, error-state, loading** copy as specified in Key States (in-voice, what/why/fix).
- **Status pill words** and **per-status CTA verbs** (verb + object: "Mint the edition", "Claim your copy", "See provenance", "View on the secondary market", "Read the pressing").

**Imagery NEEDS (record this clearly for the Creative Director: these are NOT stock-photo slots).**
Per the Client's per-surface ruling (client-decisions.md item 9a) the collection art is **live, deterministic, seeded, in-browser generative cover tiles**, built as **`build-as-css-svg` / p5** inline by the craft runner. They are **NOT** entries in the `lib/images.ts` manifest and must **NOT** be treated as a stock-image slot (per `lib/images.ts` convention: "build-as-css-svg slots are NOT in this manifest; craft runners build those inline"). Specifically:
- **Each catalog card's jacket = a live generative cover tile**, SVG preferred (crisp, theme-recolorable), seeded by token id so it is stable and reproducible. The card shows the pressing's *representative* variant (e.g. variant 001 or a chosen hero variant); the full per-copy gallery lives on the detail page.
- **Generative-tile visual language:** risograph-overprint sleeve treatments tied to sound and grooves, art-directed, never PFP-random. The controlled trait set (matching the rarity sheet): **palette pairing** (which two riso inks, plus rare teal on the scarcest), **grain/halftone density**, **overprint registration offset** (the misregistration amount), **groove/waveform motif** (concentric record grooves, a lathe-cut spiral, or an A-side waveform derived deterministically from the seed), **label/center-disc motif**, and a **foil-accent treatment**. Motifs are musical and physical (concentric grooves, the spiral run-out, a halftone portrait-ghost, an obi band across the lower third, a center-label disc). Every tile must read as a real reissue jacket from a serious label, recognizably "a Substrata sleeve", palette-disciplined within the two-ink-plus-rare-teal system, with the 1-2px misregistration and visible grain as the through-line. Reject if it ever reads as color-soup, a swapped-hat PFP wall, or a Hashlips contact sheet.
- **Theme-aware:** the catalog is dim-only, so the tiles render for the espresso ground; they must still recolor correctly if reused on paper elsewhere (detail/admin).
- **Jacket-art treatment on the card frame:** the riso misregistration sits on the tile/frame as a signature, the obi-strip motif (coral) can band the lower third; soft-square `--r-md` corners like a stacked jacket. No glow, no glassmorphism, no neon.
- **The only `lib/images.ts` slots this page might use** are genuine warm human/shop photographs *if* an editorial header band wants one (e.g. a warm record-shop rack), and even that is optional; lead with the generative jackets, not a stock hero. If such a photo slot is wanted it is dim-surface only and needs a meaningful alt; flag to the Creative Director rather than inventing an ID.

**Motion NEEDS (light pass at craft; Phase 4.5 owns the real layer).** Card hover lift (Resting → Raised Sleeve, transform/opacity, weighty ease-out, no bounce). Filter apply settles the wall without layout-jank. The generative tile's riso second-color pass can develop subtly on first paint / hover. A restrained settle, no parallax, no float, no neon pulse. `prefers-reduced-motion` collapses all of it to instant with at most a 120ms opacity settle (client-decisions.md item 8).

## 9. Recommended References

Load during `craft pressings`:
- **`spatial-design.md`** (the poster-rhythm jacket wall, asymmetry over a uniform grid, sticky filter bar layout).
- **`typography.md`** (the hand-set compositor hierarchy: Big Shoulders Display titles, Spectral facts with tabular figures, Label chips; the Mono-Is-On-Chain-Only discipline so catalog numbers are never mono).
- **`interaction-design.md`** (filter/sort model, URL-reflected state, the narrow-screen filter modal).
- **`responsive-design.md`** (3-up / 2-up / 1-up content-driven breakpoints, the filter bar collapse, 44px touch targets).
- **`motion-design.md`** (light card-hover and filter-settle pass; defer the heavy layer to Phase 4.5).
- **`ux-writing.md`** + **`color-and-contrast.md`** (in-voice chip/empty/error copy; AA on every chip and status pill in every state including disabled, disabled as warm-grey-on-ground not pale marigold).

## 10. Open Questions

Resolve during build; none block:
- **Featured-cell treatment:** does the current minting drop get a larger hero cell at the top of the wall, or does the wall stay even? (Lean: a single larger featured cell for the live drop, to honor "the object speaks first" and the poster rhythm, without becoming a banner-ad.) Build-time taste call.
- **Run-size bucket boundaries:** confirm the exact buckets ("Under 300", "300 to 500" suggested) once the seeded run sizes are final, so every bucket has members.
- **Floor currency display:** ETH primary with USD companion is assumed (BRIEF.md allows ETH or MATIC/USD equivalent); confirm whether MATIC is also shown given the Polygon chain, or ETH-equivalent only, to keep the card fact row uncluttered.
- **Whether a warm shop photograph bands the header** or the page leads purely on generative jackets (lean: lead on jackets; treat any photo as optional and Creative-Director-supplied, dim-surface only).
