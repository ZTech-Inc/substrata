# Shape Brief: Mint and Claim dApp (`/drop/[slug]`)

**Status: CONFIRMED**

<!--
Confirmed by the Client via the durable rulings in .portfolio-factory/client-decisions.md (Phase 2
interrogation, items 2,3,4,5,8,9) and BRIEF.md (Surfaces, Must-have features, Content requirements).
Every discovery input below is answered from PRODUCT.md / DESIGN.md / BRIEF.md / client-decisions.md;
no input was synthesized and no point was left to the craft runner's taste that the Client had not
already decided. Image gate SKIPPED, reason: no built-in image generation (env.codexAvailable=false);
visual direction is given in words. No em dashes anywhere. Monospace ONLY on on-chain primitives
(token IDs/ranges, tx hashes, contract + wallet addresses, IPFS/Arweave URIs, the ERC-1155 identifier)
through the on-chain-fact component.
-->

---

## 1. Feature Summary

The dApp where a collector turns a record into the thing it unlocks. On `/drop/[slug]` Marcus Trahan (29, serious collector and DJ in Houston) connects a wallet, sees instantly whether he is on the allowlist, reads total supply, remaining, and price in plain numbers before he touches anything, and then either **mints** the next available numbered edition of a pressing or **claims** the specific numbered twin tied to the NFC chip or obi QR on a physical record he already owns. The flow resolves to a confirmation that shows the exact token he now holds. It is the one surface here that signs a transaction, so it is also the surface that must feel the least like a finance app and the most like a record changing hands: plain, weighty, honest, no countdown theater.

## 2. Primary User Action

**Mint or claim a numbered digital edition of this pressing, from a connected wallet, and land on a confirmation that shows the exact token acquired.** Everything else (connect, allowlist read, supply and price, quantity, network) is in service of that single completion. The runner-up is the honest read: *before any action*, see supply, remaining, price, and allowlist status plainly, so the decision is informed (this directly answers Marcus's stated frustration with "mint flows that hide total supply and price").

## 3. Design Direction

**Color strategy: Committed** (the project default; this surface does not override it). The disciplined two-ink riso system carries the page: marigold (`--ink-marigold`) is the primary action and the live-supply warmth, coral (`--ink-coral`) is the secondary accent and the danger/insufficient/failed semantic, teal (`--teal-verified`) appears only at the moment of a confirmed success because a successful claim is, semantically, a genuine pressing proving itself. No third hue, no neon, no glow.

**Theme: warm-dim, the canonical stock.** Scene sentence (client-decisions.md item 3): *"It is late, the shop is closed, and a collector at his turntable connects a wallet and mints the digital twin of the pressing he just pulled from the mailer, the screen warming up as the transaction settles."* The room is dim and warm, so the surface is the espresso/oxblood ground with visible paper grain. There is no light counterpart here (paper stock is reserved for admin data canvases); the modal and the panels are raised warm surfaces, not paper.

**Named anchor references (objects and feelings, not adjectives):** (1) a numbered foil obi strip sliding onto a heavyweight jacket, the act of a record being individually numbered; (2) a mechanical postage meter or a press operator's counter clicking the run count down by one; (3) the deliberate, weighted drop of a tonearm onto a record, which is the motion register for the whole transaction lifecycle. Explicitly NOT a Solana or "degen" mint page, NOT a countdown-to-drop hype banner, NOT OpenSea's chrome (client-decisions.md item 6).

Anti-references this surface must visibly reject: a glowing cyan/magenta mint button, a particle or grid background, a "MINT NOW" adrenaline countdown, rocket emojis, "gm/wen," a 3D rendered coin spinning over the CTA, "utility = Discord invite." The price and supply are stated plainly and warmly, never as hype theater.

## 4. Scope

- **Fidelity:** production-ready. This ships.
- **Breadth:** one full surface, the entire mint-and-claim flow including its sub-states (the two modes, mint and claim, share the page).
- **Interactivity:** shipped-quality interactive component. The whole transaction lifecycle is present and behaves correctly against the mock adapter; no live wallet signing or RPC is required for it to read as real (BRIEF.md "The product / engagement"), but connect, allowlist read, quantity, mint, claim, pending, and confirmation all work.
- **Time intent:** polish until it ships. (Scope is task-scoped and not persisted to PRODUCT.md / DESIGN.md.)

## 5. Layout Strategy

Editorial and music-poster, structure where the data lives and generosity where the music lives (the layout rule that follows from design principles 1 and 3). A confident asymmetric two-column composition on wide, single-column stacked on narrow.

- **The object leads (left / top, the generous side).** A large frame of the pressing's generative cover (the live SVG sleeve treatment, the actual next-numbered variant when minting, or the exact tag-bound variant when claiming), with the foil-numbered obi motif, the pressing title in Display, the artist, and the one-line "what this is" in Title/Body. The record is the hero; the chain is plumbing behind it. This column does not move during the transaction lifecycle; it is the steady object you are acquiring.
- **The transaction console (right / bottom, the structured side).** A single inline panel (a jacket card on Surface One, never a modal) that holds, in reading order: a clear **Mint / Claim** mode selector; the **live supply readout** (minted of total, remaining, price in the label's numbers); the **allowlist / eligibility** strip; the **quantity** stepper (mint mode) or the **tag reference** (claim mode); the **primary action button**; and a fine-print line with the on-chain facts (contract address, token-id range, standard, network) in the monospace on-chain-fact component. The transaction status renders inline within this same console as the lifecycle advances; the panel is the steady place a collector watches the press count tick down, not a popup that appears and vanishes.
- **The only modal on this page is the wallet picker** (see Interaction Model). Everything else, the eligibility read, the supply, the quantity, the status, the confirmation summary, is inline in the console so the object and the numbers stay on screen together the whole time.
- **Below the fold:** a short, plain "How minting works" disclosure (inline, collapsible, not a modal) in Naomi's register ("a vending machine that pays the band"), the perks this pressing unlocks (named, music-real), and the artist royalty split line (because paying the artist is visible, design principle 4). Perks are short scannable items, never paragraphs in cards.
- Density is generous on the object side, comfortable-structured on the console side. Section breaks use the generous public spacing scale; the console rows use the tighter component rhythm.

## 6. Key States

Every state below is a real, designed state, not a toast. The Client requires all of these explicitly (client-decisions.md item 8 and BRIEF.md "Wallet connect, mint, claim"). They divide into **page/data states** and the **transaction lifecycle** (idle -> connect -> eligibility -> approve -> pending -> success/error), plus the **wallet-picker modal states**.

**Page / data states**
- **Loading (page).** The pressing's supply, price, and allowlist data resolve through the adapter. Show a calm skeleton of the object frame and the console rows (warm shimmer at <=120ms settle, no neon pulse), not a spinner over a blank page. The object frame and the static labels can render immediately; only the live numbers wait.
- **Drop not found / bad slug.** If `[slug]` resolves to no pressing, a plain in-voice empty state: acknowledge + value + action, for example "We could not find that pressing. It may have sold out and been retired, or the link is off. Browse the catalog to find it." with a link to `/pressings`. Never a raw 404 stack.

**Connection states** (the page works and is honest in BOTH)
- **Disconnected (default landing).** The whole page is fully readable with no wallet: the cover, the title, the artist, supply, remaining, price, the perks, and the royalty split are all visible. The console shows an honest, un-gated read of the drop and a single primary action, "Connect a wallet to mint" (mint mode) or "Connect a wallet to claim your copy" (claim mode). Nothing important is hidden behind connection; connecting is to *act*, not to *see*. This is the "object speaks first / never made to feel financial" principle in a state.
- **Connected.** The truncated wallet address shows in the console header through the on-chain-fact component (monospace, copyable). The eligibility strip resolves to one of the eligibility states below, and the primary action updates to the real verb ("Mint 1 edition", "Claim pressing 044").

**Eligibility states** (inline strip, never a modal; reinforced by word + icon + layout, never color alone)
- **Eligible / on the allowlist.** A calm marigold-warm strip: "You are on the allowlist for this pressing. Presale price applies." with the allowlist name in plain terms ("Soul Brothers reissue buyers"). The action is enabled.
- **Eligible / public mint open.** "Public mint is open. Anyone can mint while copies remain." Enabled. (Used when the drop is past presale.)
- **Not on the allowlist (presale still gated).** Honest and un-frightening, NOT an error red wall: "This pressing is in presale, open to past buyers and shop partners right now. Public mint opens [date]. We will hold your spot if you join the list." Action disabled (warm-grey disabled treatment, not pale marigold), with a plain secondary path (join the list / set a reminder). This is the "eligible vs not-on-allowlist" state the Client named.
- **Already owns / already claimed (claim mode).** If the connected wallet already holds the twin for this tag, or the tag's twin is claimed: "Pressing 044 of 300 is already in your collection." with a link to `/collector`, or, if owned by someone else, the honest "This edition has already been claimed" without exposing the owner's private data (privacy is part of honesty, mirrors the verify already-claimed state). No second claim is offered.

**Funds / network states**
- **Sufficient funds.** Default enabled action; the price line is plain.
- **Insufficient funds.** Coral (danger semantic) but plain and instructive, inline under the action: "This wallet does not have enough to cover 0.08 ETH plus network fees. Add funds, or switch to a wallet that has them." Action disabled (warm-grey). What happened + why + how to fix (the error pattern), never "Error."
- **Wrong network.** The connected wallet is on the wrong chain (this edition is ERC-1155 on Polygon). An inline coral notice with a single fix action that OPENS THE CENTERED NETWORK-SWITCH MODAL: "This edition lives on Polygon. Switch your wallet's network to continue." The network switch itself happens in the modal (see Interaction Model), then the page returns to the eligibility read.
- **Sold out.** The drop's remaining is 0. The supply readout reads "Sold out, 300 of 300 pressed" plainly (not a sad-face, not hype), the mint action is replaced by an honest secondary path: "Every copy of this pressing is minted. You can still verify a physical copy, or find one on the secondary market." with the floor and last-sale shown and a link out to the marketplace through the on-chain-fact treatment. Claim mode remains available (you can still claim a physical twin even when minting is closed).

**Transaction lifecycle** (all inline in the console; the modal is only for connect/network)
- **idle.** Connected, eligible, funded, on the right network. The primary action is enabled and reads the real verb. The supply and price are steady.
- **approve (wallet prompt).** The action is pressed; the inline status reads "Confirm in your wallet" with a calm dimmed-marigold pending treatment (the marigold-dim token, distinct from disabled), the button enters its pending state (not its disabled state), and the rest of the console locks gently so nothing else can be pressed. (No real signing required; this state is simulated and timed to feel mechanical.)
- **pending (tx submitted).** "Pressing your edition" / "Claiming pressing 044" with the dimmed-marigold pending treatment and the tx hash shown the instant it exists, in the monospace on-chain-fact component, copyable, linking to the Polygon explorer. The motion register is the tonearm settling, weighty, no spinner-jitter, no neon. The object frame stays put.
- **tx-success.** The signature moment. The confirmation resolves inline in the console (it does not navigate away from the object): the **teal-verified** mark settles in (success is genuineness, the one place teal earns its appearance on this page), the verdict-style line "Pressing 044 of 300 is yours." in Display at AAA contrast, the acquired token shown (the exact numbered cover variant, the token id in the on-chain-fact component, the tx hash, the contract), the perks now unlocked, and two clear next steps: "See it in My Pressings" (-> `/collector`) and "View on the marketplace" (-> explorer/marketplace through the on-chain-fact link). The supply readout ticks down by the minted quantity. Plainspoken celebration, warm not loud.
- **tx-failed.** Honest, plain, recoverable, NOT alarming theater. Coral reinforcement with an explicit word and a distinct layout (not color alone): "The transaction did not go through. Nothing was charged and no edition was minted. Try again, or check your wallet." with a single "Try again" action that returns to idle, the tx hash (if one exists) in the on-chain-fact component so it is traceable, and the supply unchanged. What happened + why + what to do.

**Wallet-picker modal states** (centered modal, see Interaction Model)
- **Picker open.** The list of connect options.
- **Connecting (per option).** The chosen option shows a dimmed-marigold pending row while it connects.
- **Connect failed / rejected.** An in-voice line inside the modal: "That did not connect. Try again, or pick a different wallet." The modal stays open; the page behind is untouched.
- **Network-switch prompt (modal).** When triggered from the wrong-network inline notice, the same centered-modal shell shows the single "Switch to Polygon" action and its pending/failed states.

## 7. Interaction Model

**The wallet-connect / auth / network-switch picker is a CENTERED MODAL. This is a confirmed fidelity ruling (client-decisions.md item 8; DESIGN.md sections 4 and 5; BRIEF.md "Wallet connect, mint, claim"), and it is the single most important interaction decision on this page.**

- It is a true centered modal dialog, built on the scaffold's `components/ui/dialog.tsx` (base-ui Dialog: a `Backdrop` plus a centered `Popup` that already provides a focus trap, Escape-to-close, and click-outside-to-close), restyled to the brand: Surface Two background, soft-square `--r-md` (8px) corners, the **Modal Lift** shadow (`0 24px 64px -20px rgba(15,9,6,0.7)`) over a warm scrim (`rgba(20,12,8,0.66)`), NO glassmorphism blur and NO glow.
- **Backdrop dims** the page behind. **Focus is trapped** inside the dialog. **Escape closes** it. **Click-outside closes** it. On mobile (<=640px) it is a **full-screen / bottom sheet**, never an anchored popover.
- It is **NOT an anchored popover hanging off the Connect button**, and it must not clip behind the header or spill off-screen. The reason it is a modal and not an inline panel: connecting (and switching network) is a focus-demanding "do this to continue" gate where the choice deserves the whole screen's attention, exactly the case the modal pattern is for. This is the deliberate, correct use of a modal; it is not the banned "modal-as-first-thought."
- The **network-switch** prompt reuses this same centered-modal shell (triggered from the wrong-network inline notice), with a single clear action.

**Everything else on this page stays INLINE, never modal** (this split is also a confirmed ruling, client-decisions.md item 8: "Status panels, forms, and disclosures stay inline"):
- The **eligibility / allowlist** read is an inline strip in the console.
- The **supply / price / quantity** controls are inline.
- The **transaction status** (approve -> pending -> success/error) renders inline in the console; it does not pop a modal and does not navigate away, so the collector watches the count tick down on the same object he is acquiring.
- The **confirmation** is inline (the success state in the console), with explicit next-step links, not a modal interstitial.
- The **"how minting works" disclosure** and the **perks** are inline collapsibles/blocks.

**Flow from entry to completion (mint mode):** land disconnected and fully readable -> press "Connect a wallet" -> centered modal opens -> pick a wallet -> modal closes, console shows connected address + resolves eligibility inline -> (if wrong network, the inline notice opens the centered network-switch modal, then returns) -> set quantity inline -> press the real-verb action -> inline "Confirm in your wallet" (approve) -> inline "Pressing your edition" (pending, tx hash shown) -> inline success (teal mark, token shown, supply ticks down, next steps). **Claim mode** is the same spine, but the object frame and the action are bound to the specific tag-numbered twin (arrived via NFC tap or obi QR from the verify flow, carrying the tag), the quantity is fixed at exactly that one numbered copy, and success reads "Pressing 044 of 300 is yours."

**Feedback and motion (light pass here; Phase 4.5 owns the real motion layer):** the transaction register is the turntable, weighty mechanical settles (220 to 420ms ease-out exponential), no bounce, no float, no neon pulse; the success teal mark prints last like the verification reveal's final pass; copy actions on on-chain facts fire the small mechanical "stamp" confirmation. All transforms collapse to instant state changes (<=120ms opacity settle) under `prefers-reduced-motion`; the entire lifecycle is fully readable with zero motion (meaning lives in the words and marks).

**Keyboard / focus:** everything operable by keyboard in a sensible order; the centered modal traps focus and returns it to the Connect trigger on close; the brand focus ring (2px marigold, ground offset) is visible on every control; touch targets >=44px; a skip-to-content link leads the page.

## 8. Content Requirements

All copy is in the Substrata voice: crate-digger, analog-warm, plainspoken about the tech ("a vending machine that pays the band" register), proud and a little defiant, specific. Real names, real numbers, no Lorem ipsum, no em dashes. The numbers below are internally consistent (remaining never exceeds run; price in ETH with a USD companion; the royalty split sums to the resale royalty).

**The anchor featured drop (the craft runner seeds this through the adapter, replacing scaffold placeholders):**
- **Pressing title:** *Bayou Telephone*
- **Artist:** The Soul Brothers Inc.
- **Release line:** 1971 reissue, gulf-coast soul. Lacquer cut from the original master.
- **Run size (total supply):** 300
- **Minted / remaining:** for the live readout, seed a mid-drop state, for example **187 of 300 minted, 113 remaining** (so the supply readout, the "ticks down on success," and the sold-out edge are all demonstrable from realistic data).
- **Mint price:** **0.08 ETH** with a plain USD companion (for example "about $210"); the MATIC equivalent may be shown since the edition is on Polygon. Prices are the label's numbers, set in the body/display face with tabular figures, NEVER monospace.
- **Allowlist status copy:** allowlist named in human terms, "Soul Brothers reissue buyers and shop partners"; presale vs public-open phrasing as in the eligibility states.
- **Royalty split (visible on the page, principle 4):** total resale royalty **7.5%**, split **Substrata 40 / the Soul Brothers estate 60**. Phrased plainly: "When this resells, 7.5% of the sale routes as a royalty, and 60% of that goes to the band's estate."
- **Perks unlocked (2 to 4, concrete and music-real, NO Discord filler):** for example "24-bit master download of the A-side," "the unreleased alternate take of 'Telephone Line Blues'," "early access to the next Soul Brothers reissue," "a numbered riso print of the sleeve." Short scannable items.

**On-chain facts (monospace, on-chain-fact component ONLY, truncated middle-ellipsis, copyable with the stamp confirmation, linking to the correct Polygon explorer / marketplace):**
- **Token standard:** `ERC-1155` (shown as a data identifier).
- **Network:** Polygon (named plainly in prose; the chain id / explorer link routes through the on-chain-fact treatment).
- **Contract address:** a realistic Polygon address, for example `0x7A3b...F19c` (full value copyable, links to PolygonScan).
- **Token-id range for the run:** for example `#1001 to #1300` (the numbered editions of this pressing), and the **specific token id** acquired on success, for example `#1187`.
- **Transaction hash:** shown the moment it exists during pending and on success, for example `0x9f42...8 ad1`, copyable, linking to the explorer.
- **Wallet address (connected):** the truncated connected address in the console header, for example `0x6B17...A0c2`, copyable.
- **IPFS / Arweave metadata URI:** the edition's metadata URI, for example `ipfs://bafybe...q4ar`, available in the fine print / "what is this" detail.

**Microcopy (verb + object, in-voice, following the ux-writing patterns):**
- Buttons: "Connect a wallet to mint", "Connect a wallet to claim your copy", "Mint 1 edition", "Claim pressing 044", "Switch to Polygon", "Try again", "See it in My Pressings", "View on the marketplace". Never "OK", "Submit", "Connect" alone, "Mint now" hype.
- Supply readout: "187 of 300 pressed, 113 left at 0.08 ETH." Sold out: "Sold out, 300 of 300 pressed."
- Eligibility (on list): "You are on the allowlist for this pressing. Presale price applies."
- Eligibility (not on list, gated): "This pressing is in presale, open to past buyers and shop partners right now. Public mint opens June 28. We will hold your spot if you join the list."
- Pending: "Confirm in your wallet." then "Pressing your edition." (mint) / "Claiming pressing 044." (claim).
- Success: "Pressing 044 of 300 is yours. The dub-plate cut and the alternate take are yours to claim." (echoes the brand reference microcopy).
- Insufficient funds: "This wallet does not have enough to cover 0.08 ETH plus network fees. Add funds, or switch to a wallet that has them."
- Wrong network: "This edition lives on Polygon. Switch your wallet's network to continue."
- tx-failed: "The transaction did not go through. Nothing was charged and no edition was minted. Try again, or check your wallet."
- Wallet picker (modal) failure: "That did not connect. Try again, or pick a different wallet."
- Empty / not-found: "We could not find that pressing. It may have sold out and been retired, or the link is off. Browse the catalog to find it."
- "How minting works" disclosure (Naomi's register, plain): a two to three sentence plain explainer that the digital edition is the record's numbered twin, that minting it is like getting your copy individually numbered, and that the blockchain is just the ledger that keeps the number honest and pays the band when it resells. No Solidity, no jargon.

**Dynamic content and ranges (the craft runner seeds realistic records across these):** the catalog holds 12 to 16 pressings (BRIEF.md), each reachable at `/drop/[slug]`; run sizes 150 to 500; remaining 0 to run; prices roughly 0.04 to 0.6 ETH with USD companions; allowlist names in human terms; at least one pressing seeded sold-out and at least one in active presale so every Key State is reachable from real data.

## 9. Recommended References

Load these impeccable reference files during craft (the brief names them so the craft runner pulls the right ones):
- **spatial-design.md** (required): the asymmetric object-plus-console composition, the responsive collapse, the inline-panel hierarchy.
- **typography.md** (required): the Display/Title/Body hierarchy, tabular figures for prices and supply, and the strict mono-on-chain-only scoping.
- **interaction-design.md** (required): the centered-modal wallet/network picker (focus trap, Escape, click-outside, mobile sheet) versus the inline status/eligibility/quantity split, and the full transaction lifecycle.
- **motion-design.md** (required): the turntable register for the lifecycle and the success teal-mark settle, reduced-motion fallbacks (the heavy layer is Phase 4.5; craft does the light pass).
- **color-and-contrast.md** (required): marigold/coral/teal semantics, the AAA verdict-style success line, the warm-grey disabled treatment versus the dimmed-marigold pending treatment, insufficient/failed coral.
- **ux-writing.md** (required): every line of the in-voice microcopy, the error pattern (what happened + why + how to fix), the empty-state pattern.
- **responsive-design.md** (recommended): the wide two-column to narrow single-column flow and the modal-to-bottom-sheet behavior at <=640px.

## 10. Open Questions

These are genuinely deferred to the craft runner's build judgment; none reopens a Client decision.

- **Mint vs claim entry default.** When `/drop/[slug]` is reached with no tag, default to **mint** mode with a clearly offered switch to claim. When reached carrying a tag (from the verify flow's NFC tap or obi QR), default to **claim** mode bound to that tag. The craft runner wires how the tag arrives (query param vs path) consistently with the verify surface; the visual treatment of the mode selector is the runner's call within the console layout.
- **Quantity ceiling in mint mode.** Whether to cap quantity per wallet (for example a presale cap of 2) is a data/config detail; pick a plausible cap and show it in-voice ("up to 2 per wallet during presale"). Not a design-direction question.
- **Exact wallet options listed in the picker.** Which named wallet options appear in the modal is cosmetic mock detail; list a small plausible set without leaning on any single brand's chrome (no OpenSea-style lockup). Keep it plain.
- **MATIC vs ETH display.** The edition is on Polygon, so a MATIC-denominated price is defensible; the brief shows ETH with a USD companion per the Content requirements. The runner may show the MATIC equivalent alongside if it stays plain and the USD companion remains the anchor. Not a reopened decision, just a display nicety.
