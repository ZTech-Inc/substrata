# Shape Brief: Collection Builder (`/admin/collections`)

**Status: CONFIRMED**

Discovery answered from on-disk context (PRODUCT.md, DESIGN.md, BRIEF.md "Surfaces" > Collections + "Must-have features" > "Admin: collection builder with marketplace load-check" + "Content requirements", and `.portfolio-factory/client-decisions.md` items 9a, 9c, 9d, 3, 8). No Client round-trip required. Visual-direction probe gate **skipped, reason "no built-in image generation"**.

**Inherits the shared admin shell defined in `briefs/admin.md` section 5a** (warm-dim sidebar + topbar, paper data canvas, the reused primitives, the mobile sheet, skip-to-content, focus ring). This brief specifies only the Collections page body. Active sidebar item: **Collections**.

---

## 1. Feature Summary

The surface where Naomi creates and manages a pressing's digital edition without a developer. For each pressing she sets the run size, builds and reviews the **rarity sheet** (the trait table whose counts must sum to the run), watches the **metadata status** (is the art and JSON pinned to IPFS/Arweave), runs the **marketplace load-check** (does the sample mint render correctly on OpenSea and Magic Eden), sets the basic **mint config** (price, allowlist window, public window), and publishes. "Loads cleanly on the marketplace" is the actual deliverable, so the load-check is first-class, not buried.

## 2. Primary User Action

**Take a pressing's digital edition from draft to published-and-marketplace-verified, and trust it is right before publishing.** The single thing Naomi must understand at a glance: "is this collection ready, and if not, exactly what is left?" (rarity sheet sums to the run, metadata pinned, both marketplaces render, mint config set). Secondary: edit the rarity sheet and re-run the load-check after a change.

## 3. Design Direction

**Color strategy: Committed.** Status is the loudest use of ink here, and it uses the platform's single semantic system so a pass anywhere always means teal: **teal = passed/pinned/renders, coral = failed, marigold-dim = building/checking** (client-decisions item 2 + 9c). The rarity table is calm warm text + ink hairlines; the two inks accent headers, the marigold drives the primary "Publish" action and the rarity bars; running numbers are Spectral, never ink-as-text.

**Theme scene sentence:** *"Naomi sits with the proof sheet for a new pressing, checking that the rarity counts add up and that the sample mint renders on the marketplace before she lets a single record ship."* This is a focused, table-heavy reconciliation task under shop light, so the **data canvas is the paper stock** (per the shell). The generative cover thumbnails are theme-aware SVG tiles that recolor for the paper ground (client-decisions item 9a + 3); a light texture stranded on a dark panel would be a defect.

**Named anchor references:** (1) a printer's proof sheet / press check, where you sign off only when registration and color are right; (2) a printed rarity insert / numbered-edition certificate of the kind serious reissue labels include in the jacket; (3) a recording session's track sheet, a tidy grid of takes and their status. Pointedly NOT a default shadcn-on-white data table, NOT a Stripe product catalog, NOT a Hashlips/Art Blocks generator console (the generative-soup reject, client-decisions item 6 + 9a). The covers read as art-directed riso sleeves, never PFP soup.

## 4. Scope

- **Fidelity:** production-ready.
- **Breadth:** the whole Collections surface: the **list/index** of collections and the **single-collection builder/detail** (the rarity editor, metadata + load-check panel, mint config, publish). Treat them as two states of one route (list, then a selected collection opens its builder; or a sub-route `/admin/collections` list + selected detail) and spec both.
- **Interactivity:** shipped-quality, form-bearing. The rarity sheet is an editable table; the marketplace load-check is a runnable async action; publish is a guarded action.
- **Time intent:** polish until it ships.

## 5. Layout Strategy

### 5a. Collections list (the index state)

A paper-canvas **DataTable** of collections (this is a primary table pattern, spec it): one row per pressing's edition, comfortable-dense (10-12px row rhythm), ink-hairline rules (no zebra grey, no heavy boxes). The page header uses the shared one-number pattern: eyebrow "COLLECTIONS", and the **one number Naomi cares about: editions ready to publish / total** (e.g. "13 of 14 editions published, 1 in draft"). A primary "New collection" button sits in the header.

**Table columns:** a small **generative cover thumbnail** (a single representative variant tile, theme-aware SVG), **Pressing** (title + artist, Spectral), **Run** (size, e.g. 300, Spectral tabular), **Minted/Remaining** (e.g. "184 / 116", Spectral), **Metadata** (StatusPill: Pinned / Building / Failed), **Marketplaces** (two small StatusPills, OpenSea + Magic Eden: Renders / Checking / Failed), **Status** (Draft / Published). Rows are sortable by status and release date; a filter chip row (Published / Draft / Minting) sits above. Clicking a row opens that collection's builder.

### 5b. Single-collection builder (the detail/edit state)

A two-region layout: a **left rail of section anchors** (Overview, Rarity sheet, Metadata & marketplace, Mint config) on wide, collapsing to stacked sections on narrow; the right is the working canvas. Breadcrumb in topbar: "Collections > Bayou Telephone". The big one-number header here is the **readiness read**: "Ready to publish" (teal) or "2 things left before you can publish" (marigold-dim) with the checklist expanding below.

1. **Overview band:** the generative cover (a larger representative variant), the pressing title/artist, run size, release date, and the on-chain facts in **OnChainFact pills** (contract address, token-id range, token standard ERC-1155 on Polygon, IPFS/Arweave metadata URI), each mono, truncated, copyable with a stamp, linking to Polygonscan / the IPFS gateway / OpenSea. This is the only mono on the page. Devon (handoff engineer) is satisfied here; Naomi reads the plain title above it.
2. **Rarity sheet editor (the centerpiece table, spec it fully):** a per-pressing table of **4-6 trait categories** (Palette, Grain density, Overprint registration, Foil treatment, Label variant, and where used a Groove/waveform motif), each category a group of **trait values** with an editable **count** column and a computed **percentage** column (Spectral tabular figures, NOT mono). A **running total per category and an overall total** must equal the run size; the editor shows a live "sums to 300 of 300" affirmation in teal, or a coral "these counts add up to 305, the run is 300, adjust 5" when off. Scarce traits are visibly marked (a small marigold or teal accent, e.g. "teal overprint pass, 9 of 300, 3.0%") so rarity reads honestly and matches what the generator produces (client-decisions item 9a). Each row is an inline-editable field (idle -> editing -> saved), not a separate modal. A "trait" can be added or removed within a category. This table is also what the public Pressing-page rarity sheet renders from, so its shape is load-bearing.
3. **Metadata & marketplace panel (first-class, the actual deliverable):** a status block with three checks, each a StatusPill with an icon + word + a plain line:
   - **Metadata pinned** (teal "Pinned to IPFS" / marigold-dim "Pinning…" / coral "Pinning failed, retry") with the URI in an OnChainFact pill.
   - **OpenSea render-check** (teal "Renders correctly" / marigold-dim "Checking…" / coral "Did not render, see why") with a "Re-run check" button and, on pass, a "View the sample on OpenSea" link.
   - **Magic Eden render-check** (same three states, same affordances).
   A small inline **preview of the sample mint as it will appear on the marketplace** (the cover tile + title + a couple of traits) sits beside the checks, so "renders correctly" has an honest artifact behind it (Plain-truth principle).
4. **Mint config:** plain-language fields, set in the shell's input style (espresso-fill recessed inputs on the paper canvas, hairline border, marigold focus, no glow): **Price** (in MATIC with a plain USD echo, Spectral figures), **Allowlist window** (start/end date, "who can mint early" links to the allowlists surface), **Public window** (start date), and a plain note "what a buyer sees" mirroring the public Drop page. A guarded **Publish** primary button sits at the foot, disabled (warm-neutral, ink stripped, per client-decisions item 8) until the readiness checklist is all-teal, with a tooltip naming what is missing.

Density: the rarity table is the densest thing in the admin (comfortable-dense, strong column alignment, tabular figures); the surrounding panels breathe a little more. Still warm, ink hairlines, never clinical SaaS grid.

## 6. Key States

Specify **empty, loading, populated, error**, and the full **form lifecycle (idle / saving / saved / error)** for the rarity editor, the load-check, and publish.

- **Empty (no collections yet):** the list shows the warm first-run state, not an empty grid: "No collections yet. A collection is a pressing's digital edition: its run, its rarity sheet, its metadata. Start one." + "New collection" (acknowledge + value + action). A brand-new single collection opens with an **empty rarity sheet** prompting "Add your first trait category. Palette is a good place to start." and a metadata panel reading "Nothing pinned yet, finish the rarity sheet first."
- **Loading:** shell renders instantly; the list shows paper-toned skeleton rows; the builder shows skeleton table rows and skeleton status pills (no shimmer, a quiet settle).
- **Populated (realistic default):** 14 collections in the list, *Bayou Telephone* selected as the worked example with a full 5-category rarity sheet summing to 300, metadata pinned, both marketplaces rendering, status Published. At least one **Draft** collection (*Pulse of the Lower Nine*) with an incomplete sheet and a running marigold-dim metadata build, to exercise the not-ready states.
- **Error:**
  - **Load error** (the collections list or a collection failed to load): in-voice panel error + retry, "We could not load your collections just now. Try again."
  - **Rarity-sum error** (counts do not equal the run): a coral inline validation on the affected category and the overall total, "These counts add up to 305. The run is 300. Adjust 5 so they match." Publish stays disabled.
  - **Pin failed:** coral StatusPill "Pinning failed. The file did not reach IPFS. Try pinning again." + retry.
  - **Render-check failed:** coral StatusPill "Did not render on OpenSea. The metadata image link is broken. Re-pin and re-run." + a "see why" disclosure with the plain reason (never a raw marketplace error blob).
- **Form lifecycle (rarity editor, mint config):**
  - **Idle:** fields at rest, last-saved values shown, "All changes saved" low-emphasis line.
  - **Editing/dirty:** the edited field shows the marigold focus border; a "Save changes" primary button activates (it was disabled-warm-neutral while pristine).
  - **Saving:** the button enters the **marigold-dim pending** state (distinct from disabled), label "Saving…", fields locked.
  - **Saved:** a small mechanical "stamp" confirmation + "Saved" with a relative timestamp; button returns to disabled-pristine.
  - **Error:** coral inline message naming the field and the fix; the entered values are preserved, never silently dropped.
- **Load-check lifecycle (async action):** idle ("Run the marketplace check") -> running (marigold-dim "Checking OpenSea and Magic Eden…", the two pills spin to marigold-dim) -> resolved (each pill settles to teal pass or coral fail, with the stamp on a pass) -> error (a check could not run at all, distinct from a fail: "We could not reach Magic Eden to check. Try again.").
- **Publish lifecycle:** disabled-warm-neutral until ready -> enabled marigold -> a **centered confirm modal** (the `dialog.tsx` primitive: backdrop, focus trap, Escape, click-outside, mobile sheet) "Publish the *Bayou Telephone* edition? Buyers will be able to mint and claim once the window opens." with a coral-secondary confirm and a ghost cancel -> publishing (marigold-dim) -> published (stamp + status flips to Published, success line "Live. 300 numbered twins are ready to claim.").

## 7. Interaction Model

- **List -> builder:** clicking a row routes to that collection's builder (breadcrumb updates); the back path is the breadcrumb or sidebar.
- **Edit a trait count:** click the count cell, it becomes an inline number input (idle -> editing); the percentage column recomputes live; the category total and overall total update live with the teal/coral sum affirmation; blur or Enter commits to dirty, "Save changes" activates. Editing is inline in the table, NOT a modal (an inline panel belongs here; the modal-as-first-thought ban applies).
- **Run the load-check:** clicking "Run the marketplace check" fires the async lifecycle above; the pills animate from idle to marigold-dim to teal/coral with the weighted mechanical settle; a pass fires the stamp.
- **Copy an on-chain fact:** clicking an OnChainFact pill copies the full value and fires the mechanical stamp confirmation; the pill links out to the correct explorer/gateway/marketplace.
- **Publish:** opens the centered confirm modal (not an anchored popover); confirming runs the publish lifecycle; on success the status flips and a success line appears.
- **Feedback & motion:** all transitions 220-420ms ease-out, weighted, no bounce; status pills settle like a tonearm, they do not flash. Reduced motion collapses to instant state + <=120ms opacity settle; status meaning never depends on the animation (word + icon + color, client-decisions item 8).
- **Keyboard:** the rarity table is fully keyboard-navigable (tab between cells, Enter to edit, Escape to cancel an edit); the modal traps focus; the focus ring is the 2px marigold outline.

## 8. Content Requirements

Real, internally consistent, plainspoken, no em dashes, no Lorem ipsum. Numbers in Spectral tabular figures; **mono ONLY for the OnChainFact primitives** (contract address, token-id range, token standard, IPFS/Arweave URI).

- **Collections list (14 rows, from the 12-16 catalog pressings):** examples, each with run size, minted/remaining, statuses:
  - *Bayou Telephone* (the Soul Brothers Inc., 1971 reissue), run 300, 184 minted / 116 remaining, Metadata: Pinned, OpenSea: Renders, Magic Eden: Renders, status **Published**
  - *Second Line Sermon* (Tremé Brass Collective, original pressing), run 250, 92 / 158, Pinned, both Render, **Published**
  - *Dub for the Drowned* (King Hollow, dub reissue), run 200, 200 / 0 (sold out), Pinned, both Render, **Published**
  - *Pulse of the Lower Nine* (Cleotha Reed), run 150, 0 / 150, Metadata: **Building**, checks: **Checking**, status **Draft**
  - plus 10 more (deep-funk, gulf-coast soul, second-line brass, dub) with run sizes 150-500 and varied remaining, dates spread across 2024-2026.
- **Worked rarity sheet (*Bayou Telephone*, run 300, must sum to 300 per category):** 5 categories with honest counts and percentages, e.g.:
  - **Palette:** Marigold/Coral standard 210 (70.0%); Coral-dominant 60 (20.0%); **Teal overprint pass** 30 (10.0%, the scarce one, marked).
  - **Grain density:** Fine 120 (40.0%); Medium 135 (45.0%); Heavy 45 (15.0%).
  - **Overprint registration:** Tight (0.5px) 165 (55.0%); Loose (1.5px) 105 (35.0%); Wide (2px misregister) 30 (10.0%).
  - **Foil treatment:** None 240 (80.0%); Obi foil number 48 (16.0%); **Run-out foil spiral** 12 (4.0%, scarce, marked).
  - **Label variant:** House label 246 (82.0%); Estate stamp 42 (14.0%); **Hand-numbered acetate** 12 (4.0%, scarce, marked).
  - Each category total reads "300 of 300" in teal; the overall affirmation "Counts sum to the run, 300 of 300."
- **Metadata & marketplace panel copy:** "Pinned to IPFS" + URI in OnChainFact; "Renders correctly on OpenSea" / "Renders correctly on Magic Eden"; for the draft, "Pinning…" and "Checking OpenSea and Magic Eden…". Failure copy: "Did not render on OpenSea. The metadata image link is broken. Re-pin and re-run."
- **On-chain facts (mono):** contract `0x6B17…A0c2` (Polygon), token-id range `1…300`, standard `ERC-1155`, metadata URI `ipfs://bafy…q4ka` (or `ar://…`). All copyable with a stamp, linking out (Polygonscan, IPFS gateway, OpenSea collection).
- **Mint config copy:** Price "0.06 MATIC" with a plain "(about $0.05)" echo where helpful, but the catalog also uses ETH-equivalent floors elsewhere; keep this surface's mint price in MATIC and plain. Allowlist window "Opens to past buyers June 20, 6:00 PM CT"; public window "Opens to everyone June 24". "What a buyer sees" mirrors the Drop page.
- **Buttons:** "New collection", "Add a trait category", "Save changes", "Run the marketplace check", "Re-run check", "Re-pin", "Publish the edition", and in the modal "Publish" / "Not yet".
- **Empty copy:** list "No collections yet. A collection is a pressing's digital edition: its run, its rarity sheet, its metadata. Start one." + "New collection"; empty rarity sheet "Add your first trait category. Palette is a good place to start."
- **Error copy:** rarity sum "These counts add up to 305. The run is 300. Adjust 5 so they match."; pin "Pinning failed. The file did not reach IPFS. Try pinning again."; load "We could not load your collections just now. Try again."
- **Success copy:** save "Saved"; publish "Live. 300 numbered twins are ready to claim."

## 9. Recommended References

- `spatial-design.md` (the list table + the two-region builder; section-anchor rail).
- `typography.md` (rarity counts/percentages in Spectral tabular figures; Mono-Is-On-Chain-Only for the OnChainFact pills; Label-type column heads).
- `interaction-design.md` (inline-editable table cells; the async load-check lifecycle; the publish confirm modal vs inline panels; form idle/saving/saved/error).
- `color-and-contrast.md` (teal/coral/marigold-dim status semantics on the paper stock; AA on paper; disabled-as-warm-neutral; scarce-trait accents).
- `motion-design.md` (status pills settling not flashing; the stamp confirmation; reduced-motion).
- `responsive-design.md` (the rarity table at 375px reads cell by cell without overflow; the two-region builder stacks; the list table reflows to stacked cards on narrow).
- `ux-writing.md` (plain-language trait names and status copy; verb+object buttons; honest failure messages).

## 10. Open Questions

- **Rarity table at 375px:** whether the dense trait table becomes horizontally scrollable within its paper card or reflows to per-category stacked cards on narrow is left to the craft runner, with the hard requirement that no cell collides or overflows and every count/percentage stays legible (fidelity floor).
- **Generative thumbnail in table rows:** the exact tile size in the list (one representative variant per collection) is a craft call; it must render the theme-aware SVG cover, never a colored placeholder div.
- **Adding vs editing a collection's identity** (title, artist, art base): whether a brand-new collection's identity fields are a short first step before the rarity sheet, or pulled from an existing catalog pressing, is an adapter-shape decision for Phase 3.7; the builder sections themselves are fixed here.
