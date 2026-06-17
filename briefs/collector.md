# Shape Brief: My Pressings (`/collector`)

**Status: CONFIRMED**

<!--
Confirmed by the Client via the durable rulings in .portfolio-factory/client-decisions.md (Phase 2
interrogation, items 2,3,4,5,8,9) and BRIEF.md (Surfaces "My pressings", Must-have features, Content
requirements). Every discovery input below is answered from PRODUCT.md / DESIGN.md / BRIEF.md /
client-decisions.md; nothing was synthesized and no point was left to taste that the Client had not
decided. Image gate SKIPPED, reason: no built-in image generation (env.codexAvailable=false); visual
direction is given in words. No em dashes. Monospace ONLY on on-chain primitives (token IDs, tx
hashes, contract + wallet addresses, IPFS/Arweave URIs) through the on-chain-fact component.
-->

---

## 1. Feature Summary

The connected collector's shelf. On `/collector`, Marcus Trahan (29, serious collector and DJ in Houston, owns a turntable worth more than his car) sees the digital editions he owns laid out like records on a shelf, each with its numbered generative cover, the perks attached to it (some still to claim), the provenance and transfer history of that exact copy, and a clear path to verify a physical record, list or transfer an edition. This is where ownership pays off: the place a Substrata pressing stops being a purchase and becomes a collection with provenance, perks, and proof. Marcus lives here.

## 2. Primary User Action

**See and act on the editions you own: claim the perks attached to a pressing, and reach provenance, verification, or transfer for any copy in the collection.** The single most important understanding is *"these are mine, here is what each one is worth and what it unlocks."* Claiming an unclaimed perk and entering verification for a physical copy are the two highest-value actions on the shelf.

## 3. Design Direction

**Color strategy: Committed** (project default; no override). The two-ink riso system carries the shelf: marigold (`--ink-marigold`) is the warmth and the "perk ready to claim" affordance, coral (`--ink-coral`) is the secondary accent and the danger semantic (a transfer confirm, a validation error), teal (`--teal-verified`) appears only where a copy is verified-genuine (a verified provenance entry, a confirmed physical match), earning its rare appearance. No neon, no glow, no third hue.

**Theme: warm-dim, the canonical stock.** Scene sentence (client-decisions.md item 3): *"It is after hours and a collector scrolls his shelf at the turntable, pulling up the numbered twins of the records on the wall behind him, checking which perks he has not claimed yet."* The room is dim and warm: the espresso/oxblood ground with visible paper grain. No paper-stock light counterpart here (paper is reserved for admin data canvases); a provenance table on this surface stays warm-dim with ink hairline rules, not a paper ledger.

**Named anchor references (objects, not adjectives):** (1) a record collector's shelf of heavyweight jackets seen spine-and-face, each one individually numbered; (2) the back of a well-kept jacket where the provenance is written, the chain of hands a record has passed through; (3) a stack of claim tickets or perk stubs tucked into the sleeves, some torn (claimed), some intact (still to claim). Explicitly NOT an OpenSea profile grid, NOT a wallet-app token list, NOT a PFP gallery (client-decisions.md item 6); this is a shelf of art-directed sleeves, not a contact sheet of swapped-trait squares.

Anti-references this surface must visibly reject: a wall of identical squares, a "your NFTs" wallet dump, floor-price-ticker hype, a Discord-role "perk," generative covers that read as PFP-generator noise. The covers here are the live generative sleeves and they must read as genuine reissue jackets.

## 4. Scope

- **Fidelity:** production-ready. This ships.
- **Breadth:** one full surface, the whole shelf including its connection states, the per-pressing detail affordances (perks, provenance, transfer entry), and the entry into the phygital verification flow.
- **Interactivity:** shipped-quality interactive component. Connect, the owned-editions read, perk-claim, provenance expand, and the transfer/verify entry points all work against the mock adapter; transfer and perk-claim resolve to confirmations. No live wallet signing required for it to read as real (BRIEF.md).
- **Time intent:** polish until it ships. (Task-scoped; not persisted.)

## 5. Layout Strategy

Editorial and music-poster on the shelf itself, structured where the data lives (provenance, on-chain facts). Generosity where the music lives.

- **The shelf is the page.** The owned editions are the hero: a confident, breathing arrangement of large generative covers (the live SVG sleeves, each the exact numbered variant the collector owns), NOT a tight uniform grid of equal squares (that is the PFP-soup trap). Each item reads as a jacket: the numbered cover, the pressing title in Headline, the artist, the numbered edition ("Pressing 044 of 300"), and a quiet row of affordances (perks badge, verified mark if applicable, the action entry). Vary the rhythm so it reads as a curated shelf, not a generated wall.
- **Per-pressing affordances are inline on each item / in an inline expanded detail**, never a modal: the **perks** attached (claimed vs unclaimed, with the marigold "ready to claim" affordance on the unclaimed ones), the **provenance / transfer history** (an inline expandable panel, an ink-hairline-ruled list of the chain of hands with dates and on-chain facts), and the **entry points**: "Verify the physical copy," "Transfer this edition," "View on the marketplace."
- **A quiet collection summary at the top** in Naomi's plain register, not a fintech metric wall: how many pressings owned, how many perks still to claim, surfaced large in the Title face (the one number that matters), NOT a "big gradient number plus three stat cards" hero (a named anti-reference). Plain: "8 pressings on your shelf. 3 perks waiting to be claimed."
- **The only modal on this page is the wallet picker** (see Interaction Model). Provenance, perks, transfer details, and verification entry are all inline. The single exception within transfer: a transfer is a "do this to continue" destructive-style confirm, which uses a centered confirm modal (see Interaction Model) because moving a numbered edition out of the collection deserves focused attention; the form fields themselves are inline, the final confirm is the modal.
- Density: generous and graphic across the shelf; comfortable-structured inside the provenance panels (ink hairline rules, tabular alignment, dates and on-chain facts aligned), still warm, never clinical.

## 6. Key States

Every state is a real, designed state. The connection split and the empty/loading/error states are required; the Client's per-surface ruling on claimed/genuine privacy (item 9b) carries here too.

**Connection states** (the page is honest in both; this surface is gated on connection more than `/drop` is, because a shelf is inherently "yours")
- **Disconnected (default landing).** The shelf cannot show *your* editions without a wallet, so the default is a warm, inviting connect state, NOT a financial gate and NOT an empty void: a plain headline in voice ("Your pressings live here. Connect a wallet to see your shelf.") over a quiet, evocative treatment (a faint shelf silhouette / the obi motif), and a single primary action, "Connect a wallet." It should feel like walking up to your own shelf, not like a login wall. The page still explains, in one plain line, what lives here (your editions, your perks, your provenance) so a curious visitor understands the value before connecting.
- **Connected, populated (the main state).** The truncated wallet address in the header through the on-chain-fact component (monospace, copyable), the collection summary, and the shelf of owned editions with their covers, perks, and affordances.
- **Connected, empty (owns nothing yet).** Acknowledge + value + action, warm and un-judgmental: "Your shelf is empty for now. When you mint or claim a Substrata pressing, it lands here with its perks and its provenance." with two real paths: "Browse the catalog" (-> `/pressings`) and "Verify a record you already own" (-> `/verify`). NOT a sad empty box; an invitation. This is the realistic first-time state.

**Data states**
- **Loading.** The owned editions resolve through the adapter. A calm skeleton of the shelf (warm shimmer, <=120ms settle, no neon), the header and static labels render immediately; only the editions and counts wait.
- **Error (could not load the shelf).** Plain and recoverable: "We could not load your shelf just now. Your editions are safe, this is on our end. Try again." with a "Try again" action. What happened + why + what to do; never a raw stack.

**Per-edition states**
- **Perk unclaimed (ready).** A marigold "ready to claim" affordance on the perk, with the perk named plainly (a master download, an alternate take, a presale pass, a riso print). The action is "Claim [perk name]."
- **Perk claimed.** The perk shows as claimed (a torn-stub / stamped treatment, warm-grey, with the claim date), not offered again. Reinforced by word + mark, not color alone.
- **Perk claiming (pending).** The dimmed-marigold pending treatment while it resolves, distinct from disabled, resolving to a claimed confirmation inline.
- **Verified-genuine copy.** Where a copy's physical twin has been verified genuine, a rare teal verified mark on that item (teal = genuine only), reinforced by the word and a stamped mark.
- **Listed / transfer pending.** If an edition is mid-transfer or listed, an honest inline status (dimmed-marigold pending or a plain "listed" label) so the shelf tells the truth about each copy's state.

**Provenance / privacy states**
- **Provenance populated.** The inline expandable history: the chain of hands (mint, transfers, the current owner is you), each entry dated, with the relevant on-chain facts (tx hashes, addresses) in the monospace on-chain-fact component, copyable, linking to the explorer. Verified entries carry the teal mark.
- **Provenance privacy.** Prior owners' identities are shown only as truncated addresses through the on-chain-fact component (never names, never PII), consistent with the verify already-claimed privacy ruling: honesty includes privacy.

**Transfer states**
- **Transfer idle / form.** The inline transfer fields (recipient address, the edition being moved) with validation.
- **Transfer confirm (centered modal).** A "this moves a numbered edition out of your collection" confirm in a centered modal (the destructive-confirm pattern), coral confirm button (danger semantic), plain language about what is about to happen.
- **Transfer pending / success / failed.** Pending = dimmed-marigold; success = plain confirmation that the edition has left the shelf (and the shelf updates); failed = coral, plain, recoverable ("The transfer did not go through. The edition is still on your shelf. Try again.").

**Wallet-picker modal states** (centered modal, see Interaction Model): picker open; connecting (per option, dimmed-marigold row); connect failed/rejected ("That did not connect. Try again, or pick a different wallet."), the modal stays open and the page behind is untouched.

## 7. Interaction Model

**The wallet-connect / auth / network-switch picker is a CENTERED MODAL. This is a confirmed fidelity ruling (client-decisions.md item 8; DESIGN.md sections 4 and 5; BRIEF.md "Wallet connect, mint, claim"), shared with the `/drop` surface so the pattern is consistent across the two web3 surfaces.**

- It is a true centered modal dialog, built on the scaffold's `components/ui/dialog.tsx` (base-ui Dialog: `Backdrop` plus a centered `Popup` with a built-in focus trap, Escape-to-close, and click-outside-to-close), restyled to the brand: Surface Two background, soft-square `--r-md` (8px) corners, the **Modal Lift** shadow (`0 24px 64px -20px rgba(15,9,6,0.7)`) over a warm scrim (`rgba(20,12,8,0.66)`), NO glassmorphism blur, NO glow.
- **Backdrop dims** the page behind, **focus is trapped** in the dialog, **Escape closes** it, **click-outside closes** it. On mobile (<=640px) it is a **full-screen / bottom sheet**, never an anchored popover, and it must not clip behind the header or spill off-screen.
- It is **NOT an anchored popover** hanging off the Connect button. Connecting is a focus-demanding "do this to continue" gate, exactly the case the centered-modal pattern exists for; this is the deliberate, correct use of a modal, not the banned modal-as-first-thought.
- **The transfer confirm reuses the same centered-modal shell** as a destructive-action confirm (moving a numbered edition out of the collection is consequential), with a coral confirm button.

**Everything else on this page stays INLINE, never modal** (confirmed split, client-decisions.md item 8: "Status panels, forms, and disclosures stay inline"):
- The **shelf** of owned editions is inline.
- **Perk claim** (idle -> pending -> claimed) renders inline on the item; the claimed confirmation is inline, not a modal interstitial.
- **Provenance / transfer history** is an inline expandable panel.
- The **transfer form fields** are inline (only the final destructive confirm is the centered modal).
- The **verification entry** is a link/affordance into the `/verify` flow, not a modal; verification itself is its own surface and requires no wallet.
- The **collection summary** is an inline block.

**Flow from entry to completion:** land disconnected -> "Connect a wallet" -> centered modal opens -> pick a wallet -> modal closes, the shelf resolves to your owned editions (or the connected-empty state) -> scan the shelf, see which perks are unclaimed -> claim a perk inline (pending -> claimed) -> expand an edition's provenance inline to read its chain of hands -> from an item, either enter verification of the physical copy (-> `/verify`), or start a transfer (inline fields -> centered confirm modal -> pending -> the edition leaves the shelf). At every point the shelf and the object stay on screen; status is inline.

**Feedback and motion (light pass; Phase 4.5 owns the real layer):** the register is mechanical and warm; perk-claim and transfer settles are weighted (220 to 420ms ease-out exponential), no bounce, no float, no neon; the verified teal mark settles like the verification reveal's final pass; on-chain-fact copy fires the small mechanical "stamp." Under `prefers-reduced-motion`, all transforms collapse to instant state with at most a 120ms opacity settle; the shelf and every state are fully readable with zero motion. A continuous slow rotation is allowed only on a literal record/label-disc motif if one appears, nowhere else.

**Keyboard / focus:** fully keyboard-operable in a sensible order; the centered modal traps focus and returns it to its trigger on close; the brand focus ring (2px marigold, ground offset) is visible on every control; touch targets >=44px; a skip-to-content link leads the page.

## 8. Content Requirements

All copy in the Substrata voice (crate-digger, analog-warm, plainspoken, proud, specific). Real names and numbers, no Lorem ipsum, no em dashes. The owned editions are internally consistent with the catalog (the same pressings, the same runs, the same contracts), and provenance is plausible (dates spaced realistically, prior owners as truncated addresses only).

**The collector's owned shelf (the craft runner seeds these through the adapter; cross-references resolve to real catalog pressings):** seed roughly **6 to 9 owned editions** so the shelf reads as a real collection (BRIEF.md content ranges, this is the populated state; the connected-empty state is also seeded as a reachable variant). Each owned edition carries:
- **Pressing title + artist + numbered edition**, drawn from the real catalog, for example:
  - *Bayou Telephone*, The Soul Brothers Inc. (1971 reissue), **Pressing 044 of 300**.
  - *Second Line Sermon*, Tremé Brass Collective (original pressing), **Pressing 012 of 250**.
  - *Dub for the Drowned*, King Hollow (dub reissue), **Pressing 099 of 400**.
- **The numbered generative cover** (the live SVG sleeve, the exact variant for that token id, theme-aware on the dim ground), NOT a stock image and NOT a colored box.
- **Perks (2 to 4 per pressing), some claimed and some unclaimed**, concrete and music-real, NO Discord filler, for example: "24-bit master download (claimed March 2026)," "unreleased alternate take, ready to claim," "presale pass for the next King Hollow dub, ready to claim," "numbered riso print (claimed)."
- **Provenance / transfer history** for each: mint date, any transfers (prior owners as truncated addresses only), and "now owned by you," each entry with its on-chain fact.

**Collection summary copy (plain, the one number that matters):** "8 pressings on your shelf. 3 perks waiting to be claimed." NOT a metric wall, NOT a floor-price ticker.

**On-chain facts (monospace, on-chain-fact component ONLY, truncated middle-ellipsis, copyable with the stamp confirmation, linking to the correct Polygon explorer / marketplace):**
- **Connected wallet address:** truncated in the header, for example `0x6B17...A0c2`, copyable.
- **Token id per owned edition:** the specific numbered token, for example `#1044` (Bayou Telephone, pressing 044), shown on the item detail.
- **Contract address per pressing:** the realistic Polygon contract, for example `0x7A3b...F19c`, linking to PolygonScan.
- **Transaction hashes in provenance:** the mint and any transfer tx, for example `0x9f42...8ad1`, copyable, linking to the explorer.
- **Prior-owner addresses in provenance:** truncated addresses only (privacy), for example `0x3C9d...7B2e`, never names.
- **IPFS / Arweave metadata URI:** the edition's metadata URI in the item detail, for example `ipfs://bafybe...q4ar`.
- **Token standard:** `ERC-1155` where shown as a data identifier.

**Microcopy (verb + object, in-voice, ux-writing patterns):**
- Buttons: "Connect a wallet", "Claim the alternate take", "Claim your presale pass", "Verify the physical copy", "Transfer this edition", "View on the marketplace", "Browse the catalog", "Try again". Never "OK", "Submit", "Connect" alone, "Learn more" with no object.
- Disconnected: "Your pressings live here. Connect a wallet to see your shelf."
- Connected-empty: "Your shelf is empty for now. When you mint or claim a Substrata pressing, it lands here with its perks and its provenance." with "Browse the catalog" and "Verify a record you already own."
- Perk ready: "The alternate take of 'Telephone Line Blues' is yours to claim."
- Perk claimed confirmation: "Claimed. The 24-bit master is in your downloads."
- Provenance heading (plain): "Where this copy has been."
- Transfer confirm (modal): "Move pressing 044 out of your collection? This sends the edition to the address you entered. You can always verify the physical record, but the digital edition will no longer be on your shelf."
- Transfer failed: "The transfer did not go through. The edition is still on your shelf. Try again."
- Error (load): "We could not load your shelf just now. Your editions are safe, this is on our end. Try again."
- Wallet picker (modal) failure: "That did not connect. Try again, or pick a different wallet."

**Dynamic content and ranges (the craft runner seeds realistic records):** owned editions 6 to 9 in the populated state (plus the connected-empty variant reachable); perks 2 to 4 per pressing with a realistic mix of claimed and unclaimed; provenance entries spaced across recent dates (2024 to 2026), prior owners as truncated addresses only; counts in the summary derived from the seeded data so they are internally consistent.

## 9. Recommended References

- **spatial-design.md** (required): the curated-shelf arrangement (not a uniform PFP grid), the inline expandable provenance panels, the responsive collapse.
- **typography.md** (required): the Headline/Title/Body hierarchy for shelf items, tabular figures for the summary counts and provenance dates, the strict mono-on-chain-only scoping.
- **interaction-design.md** (required): the centered-modal wallet picker and the centered transfer-confirm versus the inline perks/provenance/transfer-form split.
- **color-and-contrast.md** (required): marigold "ready to claim" and pending-vs-disabled, the rare teal verified mark, coral for the transfer confirm and errors, AA/AAA floors.
- **motion-design.md** (required): the weighted perk-claim and transfer settles, the verified teal-mark settle, reduced-motion fallbacks (light pass; Phase 4.5 owns the heavy layer).
- **ux-writing.md** (required): the in-voice microcopy, the empty-state and error patterns, the privacy-preserving provenance language.
- **responsive-design.md** (recommended): the shelf reflow from wide to narrow and the modal-to-bottom-sheet behavior at <=640px.

## 10. Open Questions

Genuinely deferred to the craft runner's build judgment; none reopens a Client decision.

- **Shelf arrangement form.** Whether the shelf reads as faced jackets, a spine-and-face mix, or a generous staggered arrangement is the runner's compositional call, as long as it does NOT collapse into a uniform grid of equal squares (the PFP-soup trap). The Client's only ruling is "art-directed shelf, not contact sheet."
- **Provenance depth shown by default.** How many provenance entries to show before a "see full history" expand is a density call; keep the default scannable and the full chain reachable inline.
- **Transfer vs list.** BRIEF.md mentions "list or transfer." Transfer (send to an address) is fully specified here; whether a "list on the marketplace" affordance is a real inline action or simply a link out to the marketplace is the runner's call (a link out through the on-chain-fact treatment is the safe default and keeps the surface honest, since the build does not run a live marketplace).
- **Verification entry binding.** When entering `/verify` from an owned item, whether to pre-bind the tag/edition so the verify flow lands pre-resolved, or to start verify clean, is a cross-surface wiring detail to settle with the verify craft runner; either is acceptable as long as it is consistent.
