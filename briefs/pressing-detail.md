# Shape brief: Pressing detail, `/pressings/[slug]`

**Status: CONFIRMED**

<!--
Self-answered from PRODUCT.md, DESIGN.md, BRIEF.md, and .portfolio-factory/client-decisions.md
(Phase 2 discovery interrogation). No Client round-trip needed: every shape input (purpose,
audience, content ranges, states, color strategy, scene sentence, anchor references, anti-goals,
generative-art treatment, rarity-sheet honesty rule, on-chain-fact scope) is decided on disk.
Sources cited inline.
Image gate: SKIPPED, reason "no built-in image generation". Visual direction is given in words.
This brief is the detail half of the catalog flow; see briefs/pressings.md for the list half.
Discovery rounds 1-3 (shape.md) were resolved against the four docs rather than re-asked, per the
runner spec.
-->

## 1. Feature Summary

One pressing, fully opened (BRIEF.md Surfaces): the live generative-art gallery of the actual numbered variants in the run (the digital twins tied to grooves and sound, never stock photos), the rarity sheet whose counts sum to the run, the edition metadata and on-chain facts, provenance and secondary-market stats, the licensed artist and the royalty split that pays them, and the entry into mint or claim. It is the detail under the catalog (`/pressings`), the page where Marcus the collector decides whether a pressing is worth minting, claiming, or buying secondhand, and where "the object speaks first" and "pay the artist, and show it" are made concrete.

## 2. Primary User Action

**Understand this pressing well enough to act, then enter mint or claim.** A collector reads exactly how rare a variant is (rarity sheet), what it costs and what it unlocks (price, supply, perks), and who gets paid (royalty split, provenance), then clicks into the mint-and-claim flow (`/drop/[slug]`) to mint the digital edition or claim the specific numbered twin tied to a record they bought. Success: the collector trusts the art as real art, can read the rarity and price plainly, sees the artist's cut, and proceeds to mint/claim with confidence (PRODUCT.md success criteria). The secondary action is verifying provenance before a secondhand purchase.

## 3. Design Direction

**Color strategy: Committed, going Full palette inside the generative gallery and the rarity-sheet data-viz.** The hero jacket and the variant gallery are where the two riso inks plus the rare teal go fullest (the scarcest variants literally carry a teal overprint pass, DESIGN.md). Page chrome stays Committed (marigold for the primary mint CTA and active affordances, coral for the obi accent, teal strictly for any genuine/verified mark). The rarity sheet's bars/figures use the ink palette and grain, never default chart-library blues (client-decisions.md item 9c data-viz rule, applied here).

**Theme scene sentence (anchor):** *"It is a Saturday afternoon in a dim New Orleans record shop; a collector has a specific heavyweight pressing in hand, turns it over to read the run and the matrix, and studies the jacket art under the warm light before deciding to claim the copy."* Dim and warm: the canonical espresso/oxblood ground. The detail page is public, so it lives on the dim stock, with **one deliberate paper-stock exception**: the rarity sheet (and any "printed insert" / certificate-style block) may render as a **paper-stock printed insert** (`--paper` `#EDE3CF`, espresso text, same inks and teal printed on, ink-hairline rules) because it is a dense data object that reads like a release sheet / rarity card slipped into the jacket. This is a shift of stock, not a different brand (client-decisions.md item 3), and is decided by legibility of dense numbers, exactly as the docs allow. Generative tiles and any texture must read correctly on both stocks.

**Named anchor references** (objects and printed matter):
- The **back of a reissue jacket and its rarity / pressing-info insert**: a serious reissue label's release sheet where run size, matrix, trait counts, and credits are set in real type with a compositor's hierarchy (the rarity sheet is exactly this, made honest and tabular).
- A **museum / archive object label beside a pressed record**: provenance and credits presented with the calm authority of a catalogued artifact, not a marketplace listing.
- The **gatefold spread**: a big hero jacket on one side, the gallery of numbered variants and the facts on the other, an asymmetric editorial spread, not a product-page template.

Reject on sight (PRODUCT.md / client-decisions.md item 6): crypto-neon-on-black; a generator-soup variant wall (the gallery must read as a run of art-directed sleeves, never identical squares with swapped traits or a Hashlips contact sheet); an OpenSea/Bored-Ape item-page chrome; a "verified/genuine" claim or rarity "score" with no breakdown behind it (the rarity sheet's counts MUST sum to the run, DESIGN.md Plain-truth principle); a clinical fintech listing; a paragraph of prose stuffed into a card. No em dash anywhere.

## 4. Scope

- **Fidelity:** production-ready. The centerpiece of the whole engagement (the live generative gallery + rarity sheet) ships here.
- **Breadth:** one full public surface (the pressing detail), including the variant gallery, rarity sheet, metadata/on-chain block, provenance + secondary stats, artist + royalty, and the mint/claim entry points. The mint/claim *flow itself* is a separate surface (`/drop/[slug]`); this page owns the entry into it and shows supply/price/remaining plainly before the user leaves.
- **Interactivity:** shipped-quality. The generative gallery is live and inspectable (browse and open individual numbered variants, see each variant's traits); on-chain facts are copyable; rarity rows are legible and honest.
- **Time intent:** polish until it ships.

## 5. Layout Strategy

An asymmetric editorial gatefold (client-decisions.md item 4: generous and graphic where the music lives; structured and tabular where the data lives). Top to bottom:

- **Hero / object block.** Leads with the record as a physical owned thing (DESIGN.md "the object speaks first"). A large hero generative jacket (`--r-lg` 12px, the big cover frame) with the riso misregistration on its frame, set against the oxblood ground; alongside it, the pressing **title** (Big Shoulders Display, poster-sized) and **artist** (Spectral title), the format/year eyebrow (Label), and a tight headline fact strip: **run size and remaining** ("212 of 300 remain"), **floor** and **last-sale**, **status**, all in Spectral tabular figures (never mono). The primary CTA ("Mint the edition" / "Claim your copy", status-dependent) sits here, with supply/price shown plainly beside it before any action (BRIEF.md: mint/claim show supply, remaining, price plainly before any action).
- **The generative cover gallery (centerpiece, BRIEF.md Must-have).** A browsable gallery of the *actual numbered variants* in the run, rendered live (SVG/p5), not stock images. A run of 300 has 300 distinct deterministic variants; the gallery lets a collector browse and inspect individual numbered copies and see which traits each carries. Layout: a generous grid/strip of variant tiles (each labeled with its number, e.g. "044 / 300") with a way to open a single variant into a larger inspector showing that variant's full trait list and its on-chain token id. This is art-directed and palette-disciplined, never a contact sheet of identical squares. Give it room; it is the reason the page exists.
- **The rarity sheet (Must-have, the honest artifact).** A precise, legible per-pressing table, rendered as a **paper-stock printed insert** for dense legibility (see Design Direction): each trait category (palette pairing, grain/halftone density, overprint registration, foil treatment, label variant, groove/waveform motif) as a section, each value with its **real occurrence count and percentage across the run**, the counts summing to the run size (shown explicitly, e.g. a total row that equals 300). Tabular alignment, ink-hairline rules (not heavy boxes, not zebra grey), Spectral tabular figures for the counts and percentages (never mono). Scarce traits are visibly special (the teal-overprint or foil run-out row is marked as rare). Never a decorative "rarity score" with no breakdown (instant reject).
- **Edition metadata + on-chain facts.** The digital edition's facts via the single **on-chain-fact component** (DESIGN.md signature component): **contract address**, **token standard (ERC-1155)**, **token-id range**, **IPFS/Arweave metadata URI (CID)**, all monospace (Spline Sans Mono), middle-ellipsis truncated, copyable with a mechanical "stamp" confirmation, linking to the correct explorer (Polygonscan) / marketplace (OpenSea, Magic Eden). Monospace appears here and nowhere else on the page (DESIGN.md Mono-Is-On-Chain-Only). Supply/remaining/price and dates around these facts are the label's numbers, set in Spectral.
- **Provenance + secondary-market stats.** Provenance presented with archive-label calm: where the pressing came from, the licensed source, ownership/transfer history at the level appropriate (without exposing private PII, honoring the privacy rule from client-decisions.md item 9b), and secondary-market floor / last-sale. This is the "check provenance before buying secondhand" surface for Marcus.
- **Artist + royalty split (mission surface, "pay the artist, and show it").** The licensed artist/estate named, with a short specific credit, and the **resale royalty split** made legible: the percentage split between Substrata and the artist/estate and the total resale royalty (e.g. Substrata 40 / estate 60, total resale royalty 7.5%). Favor the layout that makes the artist's cut unmistakable (DESIGN.md principle 4). Set splits/percentages in Spectral, not mono.
- **Perks block.** The 2-4 concrete music-real perks attached to this pressing (unreleased stems, a dub-plate or 24-bit master download, early access to the next pressing, a numbered riso print). Short and scannable; no "exclusive Discord role" filler (BRIEF.md). Whether a perk is locked/claimable depends on ownership state.
- **Mint/claim entry (repeated at the foot).** A clear path into `/drop/[slug]` with supply/price/remaining restated, so a collector who scrolled the whole page can act without scrolling back.

Rhythm: generous section breaks where the music lives (hero, gallery, perks); tight tabular density on the rarity sheet insert and the metadata block. Grain/halftone visible on the dim stock; the paper insert carries its own paper grain.

## 6. Key States

Every state designed, including loading / empty / error / populated / sold-out and the ownership/verify states:

- **Loading.** The hero jacket and gallery paint in as their seeds resolve; skeletons hold the hero frame, the gallery grid, the rarity-sheet rows, and the metadata block so nothing shifts. On-chain facts show a quiet dimmed-marigold pending state until resolved, then settle. No infinite shimmer.
- **Empty / not-found (`slug` does not resolve to a pressing).** A plain in-voice 404-within-catalog: *"We could not find that pressing. It may have been a different cut. Browse all 16 pressings."* with a link back to `/pressings`. Not a raw Next.js 404.
- **Empty gallery (a pressing with no minted variants yet, e.g. upcoming).** Acknowledge + value + action: *"No copies have been minted yet. This pressing opens [date]."* with the mint entry disabled per the warm-grey disabled treatment (not pale marigold). Distinct from a populated gallery.
- **Error (the pressing or its on-chain facts failed to load).** Plain, what/why/fix: *"We could not load this pressing just now. Refresh, or come back in a minute."* with "Try again". If only the on-chain facts fail, the rest of the page still reads and the facts block shows its own coral-reinforced "could not load the chain data" inline message with a retry, without taking down the page.
- **Populated (default).** The full gatefold: hero, live gallery, rarity sheet, metadata, provenance, artist/royalty, perks, mint/claim entry.
- **Status states (drive the hero CTA + perks lock):**
  - **Minting now**: marigold primary CTA "Mint the edition"; supply/remaining/price shown; perks shown as what you will unlock.
  - **Claimable**: CTA "Claim your copy" (claim the numbered twin tied to a tag); warm/marigold, not alarming.
  - **Sold out**: the mint CTA retires to a plain "Sold out" state (warm-grey disabled treatment, never a washed-out brand color), and the page surfaces the secondary-market floor/last-sale and a "View on the secondary market" path; the gallery, rarity sheet, provenance, and artist/royalty stay fully readable (the page is still the collector's reference and provenance check).
  - **Owned by the viewer** (if a connected collector already owns a variant of this pressing): the page acknowledges it warmly ("You own pressing 044 of 300") and the perks show as claimable; teal may mark the owned/verified variant (teal = genuine/owned, the only use of teal). Links to `/collector`.
  - **Upcoming**: "Pressing soon" with a release date, gallery empty-state, mint entry disabled (warm-grey); no countdown-to-drop theater.

## 7. Interaction Model

- **Browse and inspect variants.** The gallery is the signature interaction: scanning the run of numbered variants, then opening a single variant. Opening a variant uses a **centered modal inspector** (true modal: backdrop dim with a warm scrim, focus trap, Escape, click-outside, mobile bottom-sheet, DESIGN.md) showing the variant large with its full trait list and its on-chain token id, OR an inline expand if it reads better at build time; the variant inspector is a focus-demanding "look closely at this one" moment, which suits a modal, but it must never be an anchored popover that clips under the header. (Build-time call noted in Open Questions; default to the centered modal.)
- **Read rarity.** The rarity sheet is static-readable (no interaction required to understand it); rows may highlight on hover to aid scanning. Each trait value's count and percentage is plainly legible; a total reconciles to the run size. Hovering a trait can cross-highlight which gallery variants carry it (nice-to-have; Phase 4.5 / build call).
- **Copy on-chain facts.** Each on-chain-fact pill copies its full value to the clipboard with a small mechanical "stamp" confirmation (DESIGN.md) and links out to the correct explorer/marketplace in a new tab. Middle-ellipsis truncation; the full value is what is copied.
- **Enter mint/claim.** The primary CTA routes to `/drop/[slug]`. Supply/remaining/price are shown on this page before the user leaves, so the decision is informed. Wallet connect itself is the drop surface's concern (a proper centered modal there); this page does not pop a wallet picker, it routes.
- **Verify-adjacent.** Provenance gives the "is this real before I buy secondhand" read; a clear path to `/verify` is available for someone holding a physical copy.
- **Hover / focus / motion.** Card and tile hovers lift weightily (Resting → Raised Sleeve, transform/opacity, ease-out, no bounce). The hero jacket's riso second-color pass can develop on load (light craft pass; Phase 4.5 owns the real reveal). Brand focus ring throughout (2px marigold, ground offset; shifts to espresso/coral on the paper insert to hold contrast). `prefers-reduced-motion` collapses all motion to instant with at most a 120ms opacity settle, including the variant-inspector open and any tile develop.

## 8. Content Requirements

All content reads like a careful human wrote it for this label. Real names, real numbers, internally consistent, no Lorem ipsum, no em dashes (content-and-copy.md).

**Per-pressing data (drives `lib/data/mock/data.ts`; types: Pressing, DigitalEdition, PressingTrait, PressingRaritySheet, Perk, RoyaltySplit, all named in `lib/data/types.ts`).** For each of the 12-16 pressings, and fully fleshed for at least the 3-4 featured pressings:
- **Title, artist, format/year, genre** (consistent with `briefs/pressings.md`; the three confirmed anchors are *"Bayou Telephone", The Soul Brothers Inc. (1971 reissue)*, *"Second Line Sermon", Tremé Brass Collective (original pressing)*, *"Dub for the Drowned", King Hollow (dub reissue)*).
- **Run size 150-500**, **remaining count** (never exceeds run), **release date 2024-2026**, **status**.
- **Rarity sheet: 4 to 6 trait categories**, each with its values and **real per-value occurrence counts and percentages that sum to the run size** (BRIEF.md: numbers add up). Trait categories align to the generative trait set: **palette pairing**, **grain/halftone density**, **overprint registration offset**, **foil treatment**, **label variant**, and **groove/waveform motif**. Scarce values (e.g. a teal-overprint pass at 1 of 300, a gold foil run-out at 6 of 300) are marked rare and match what the generator actually produces.
- **Edition / on-chain facts:** **ERC-1155 on Polygon**, a plausible **contract address** (`0x...`), a **token-id range** for the run, and an **IPFS or Arweave metadata URI (CID)**. All render through the on-chain-fact component, monospace, copyable, linking to Polygonscan / OpenSea / Magic Eden.
- **Secondary-market floor 0.04-0.6 ETH** (with MATIC/USD companion) and a **last-sale**; provenance facts (licensed source, the estate/label the reissue was licensed from).
- **Royalty split:** the per-pressing split between Substrata and the named licensed artist/estate, and the **total resale royalty percent** (e.g. Substrata 40 / estate 60, total resale royalty 7.5%), with an artist/estate name and a short specific credit.
- **Perks: 2 to 4 concrete music-real perks** per featured pressing (e.g. "Unreleased alternate take of the A-side", "24-bit master download", "Early access to the next King Hollow dub plate", "A numbered riso print of the sleeve"). No Discord-role filler.

**Copy:**
- **Section headings** in the label's voice (crate-digger, plainspoken, specific): the gallery, the rarity sheet, the edition facts, provenance, the artist and what they earn, the perks. Headings name the thing, never "Details" / "Info".
- **The rarity-sheet framing line** that states the honesty plainly (e.g. "Every count below adds up to the 300 copies in this run.").
- **Mint/claim CTA + supply/price line** (verb + object; "Mint the edition", "Claim your copy"; price and remaining stated plainly).
- **All Key States copy** (not-found, empty gallery, error, sold-out) in-voice, what/why/fix.
- **On-chain-fact labels** (Contract, Token standard, Token IDs, Metadata) and the copy/stamp confirmation microcopy ("Copied").

**Imagery NEEDS (record this clearly for the Creative Director: these are NOT stock-photo slots).**
Per the Client's per-surface ruling (client-decisions.md item 9a), the entire collection art on this page is **live, deterministic, seeded, in-browser generative tiles**, built as **`build-as-css-svg` / p5** inline by the craft runner. They are **NOT** entries in `lib/images.ts` and must **NOT** be treated as stock slots (per `lib/images.ts`: "build-as-css-svg slots are NOT in this manifest; craft runners build those inline"). The Creative Director should treat the generative gallery and hero jacket as build-as-code, not as image slots to fill. Specifically:
- **Hero jacket = a large live generative cover tile** (the pressing's hero/representative variant), SVG preferred, seeded; riso misregistration on its frame; `--r-lg` corner.
- **The gallery = the live run of numbered variants**, each its own deterministic SVG/p5 tile seeded by token id, stable and reproducible; one unique variant per numbered copy. The variant inspector renders the selected variant large.
- **Generative-tile visual language (the same controlled trait set as the rarity sheet):** risograph-overprint sleeve treatments tied to sound and grooves, art-directed, never PFP-random. Traits: **palette pairing** (which two riso inks, plus rare teal on the scarcest), **grain/halftone density**, **overprint registration offset** (misregistration amount), **groove/waveform motif** (concentric grooves, lathe-cut spiral, or A-side waveform derived deterministically from the seed), **label/center-disc motif**, **foil-accent treatment**. Motifs are musical and physical (concentric grooves, the spiral run-out, a halftone portrait-ghost, an obi band across the lower third, a center-label disc). Every variant reads as a real reissue jacket from a serious label, recognizably "a Substrata sleeve", disciplined within the two-ink-plus-rare-teal system, with the 1-2px misregistration and visible grain as the through-line tying the run together. Rarity reads honestly: scarce traits are visibly special (a teal overprint pass, a gold foil run-out) and match the rarity sheet's counts. Reject if it ever reads as color-soup, a swapped-hat PFP wall, or a Hashlips contact sheet.
- **Theme-aware (critical here):** tiles must recolor correctly for **both** the espresso ground (hero, gallery) **and** the paper stock (if a variant is shown inside the paper rarity insert). A light texture stranded on dark, or dark on the paper, is a defect (fidelity floor).
- **Jacket-art treatment:** soft-square jacket corners, the obi-strip motif (coral) banding the lower third where used, the foil accent as a metallic-reading treatment built in SVG (not a literal gradient-text or glow), the center-label disc as the only full-round element (it is literally circular). No glow, no glassmorphism, no neon, no 3D coin.
- **The only `lib/images.ts` slots this page might use** are genuine warm human/object photographs *if* an editorial moment wants one (e.g. a warm vinyl-as-object detail, the licensed artist where a real archival-style portrait fits, a record-shop counter for the verify-adjacent path). These are optional and dim-surface unless they have a dark variant; lead on the generative art. Any such slot needs a real resolvable ID and meaningful alt; if a needed slot is missing or lacks a dark variant for a dark surface, flag the Creative Director rather than papering over it.

**Motion NEEDS (light pass at craft; Phase 4.5 owns the real layer, including the signature verification reveal which lives on `/verify` not here).** Hero jacket riso second-color pass on load; variant tile hover lift; variant-inspector modal open (weighty ease-out settle, scrim fade, transform/opacity only); on-chain-fact copy "stamp" confirmation; the center-label disc may carry a subtle continuous slow rotation (the only continuous motion, and only on the literal disc). No parallax, no float, no neon pulse, no bounce. `prefers-reduced-motion` collapses everything to instant with at most a 120ms opacity settle, and the disc stops rotating.

## 9. Recommended References

Load during `craft pressing-detail`:
- **`spatial-design.md`** (the asymmetric gatefold, the gallery layout, the paper-insert rarity block within a dim page, generous-vs-dense rhythm).
- **`typography.md`** (compositor hierarchy; Spectral tabular figures for rarity counts / prices / splits; the Mono-Is-On-Chain-Only discipline so only the on-chain-fact component is mono).
- **`interaction-design.md`** (the variant-inspector modal, copyable on-chain facts, the mint/claim routing, ownership/verify states).
- **`motion-design.md`** (light hero-develop and tile-hover pass; the disc rotation; defer the heavy reveal layer to Phase 4.5).
- **`color-and-contrast.md`** (Full-palette gallery discipline; teal = genuine/owned only; AA everywhere and the disabled = warm-grey-on-ground rule for the sold-out CTA; the paper-insert contrast).
- **`responsive-design.md`** (the gatefold reflow to a single column at narrow, the gallery grid density, the rarity table becoming readable at 375px without horizontal scroll, 44px touch targets).
- **`ux-writing.md`** (in-voice headings, the rarity honesty line, state copy, on-chain-fact labels).

## 10. Open Questions

Resolve during build; none block:
- **Variant inspector: centered modal vs inline expand.** Default to a centered modal (a focus-demanding "look at this one" moment), but a build-time read of the gallery layout may favor an inline expanded panel; if inline, it still must not clip or behave like an anchored popover. Decide in craft.
- **How many variants the gallery renders at once.** A run of 300 should not paint 300 live SVGs eagerly (performance); decide a sensible initial set (e.g. a representative page of variants plus "load more" / jump-to-number), with the full run conceptually addressable. Build-time perf call; note for `optimize` if needed.
- **Rarity sheet on paper vs dim.** Default to the paper-stock printed insert for dense legibility; if at build the paper block fights the dim page rhythm, the alternative is a dim-stock table with strong ink hairlines. Either way counts must visibly sum to the run. Decide in craft.
- **Cross-highlight (hovering a rarity trait highlights matching gallery variants).** Nice-to-have; include if it does not complicate the gallery's performance budget.
- **Floor currency display** consistency with the catalog (ETH primary + USD companion vs also MATIC), to match `briefs/pressings.md`.
