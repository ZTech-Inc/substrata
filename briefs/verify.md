# Shape brief: Verify (`/verify` and `/verify/[tag]`)

> Status: **CONFIRMED**
> Command: `shape verify` (impeccable, portfolio-factory mediated run, runner `shape-verify`)
> Routes: `/verify` (entry / landing) and `/verify/[tag]` (the resolved result)
> Register: brand
> Image gate: **skipped** (reason: no built-in image generation in this harness; `codexAvailable: false`). Visual direction is nailed in words below; the generative cover thumbnail and the certificate artifact are built as live SVG/CSS, not raster.
> Derivation note: every discovery input below is answered by on-disk context, so no Client round-trip was needed. Sources are cited inline as `[PRODUCT.md]`, `[DESIGN.md]`, `[BRIEF.md]`, `[client-decisions.md §N]`. Per the runner protocol, routine shape discovery answered from disk is resolved by the runner with the source quoted; nothing here was self-invented against the Client's rulings.

---

## 1. Feature Summary

Verify is the phygital authentication surface, the one an in-store customer or a shopkeeper lands on after tapping the NFC chip in a record jacket or scanning the QR on the foil-numbered obi strip. `/verify` is the entry: a plain, no-wallet, no-install, two-second-comprehension explainer with a manual code-entry fallback for when a tap does not fire. `/verify/[tag]` is the result: it resolves one tag to one of three honest states (genuine, already-claimed, or flagged / cannot-verify), plus loading and network-error states. It is the emotional center of the whole platform: the moment the record tells you, in its own ink, whether it is real `[DESIGN.md North Star]`. It is for Renata Diaz (a Marigny record-shop owner who is not a crypto person and never will be) and the walk-in buyer at her counter, who has even less patience for ceremony `[PRODUCT.md Users; BRIEF.md Users]`.

## 2. Primary User Action

**Tap the sleeve (or scan the obi QR) and, within about two seconds, read a plain genuine-or-not answer, with no wallet, no install, and no jargon, and trust it.** `[PRODUCT.md Success; BRIEF.md Success criteria; client-decisions.md §3]`

On `/verify` the primary action is the resolve itself, which usually arrives pre-addressed from the physical tag (the customer is already on `/verify/[tag]`); the landing exists for the hand-typed fallback and to make a cold visitor understand what this surface is for in one glance. On `/verify/[tag]` there is no "action" to take to get the answer; the answer is the screen. The verdict, the numbered match, and what the pressing unlocks are the payload. Any onward action (claim, transfer guidance, report) is clearly secondary and never blocks comprehension of the verdict.

## 3. Design Direction

**Color strategy: Committed (per-surface, consistent with the project default).** The warm-dim espresso/oxblood ground carries the surface, the two riso inks (marigold primary, coral secondary) do real work, and the rare semantic teal earns its single appearance on the genuine verdict mark `[DESIGN.md §2; client-decisions.md §2]`. This surface does not go Drenched (it must stay calm and legible for a non-technical reader under shop light) and does not go Restrained (the verdict is the product's soul and is allowed real chromatic weight). **The teal-verified semantic is earned, never decorative:** teal appears only on a genuine pass and nowhere else on these two routes `[DESIGN.md "The Teal-Means-Genuine Rule"; client-decisions.md §2]`.

**Theme: warm-dim only, no paper counterpart here.** Scene sentence, run honestly: *"It is a Saturday afternoon in a dim New Orleans record shop, dust in the warm light, and a walk-in pulls a heavyweight pressing with a foil-numbered obi off the rack, taps their phone to the sleeve at the counter, and the screen warms up to tell them it is real."* `[client-decisions.md §3; BRIEF.md Visual vision]` The room is dim and warm, so both routes live entirely on the espresso/oxblood ground. The paper stock is reserved for the admin data canvas and printed-insert blocks; it does not appear on Verify `[client-decisions.md §3]`.

**Named anchor references** (objects and a scene, not adjectives):
1. **A foil-numbered obi strip wrapping a heavyweight reissue jacket** (the physical object the result is about; the numbered match is the obi number made digital) `[BRIEF.md The client; PRODUCT.md]`.
2. **A risograph second-color pass laying down over a base print, with 1 to 2px intentional misregistration** (the literal mechanism of the reveal and the brand signature) `[DESIGN.md "The Misregistration Rule"; client-decisions.md §2, §5]`.
3. **A hand-pressed authentication stamp / the after-hours record-shop counter** (the verdict mark reads as an inked stamp pressed onto stock, not a glowing checkmark; the scene is the counter, not a finance app) `[DESIGN.md North Star §1; client-decisions.md §6]`.

**Per-surface overrides from the project default:** none that conflict. The one emphasis specific to this surface: the verdict word and any safety-critical guidance must clear **AAA (7:1)**, not just AA, because a person is trusting money and authenticity on that word `[DESIGN.md Accessibility; client-decisions.md §8]`.

**Honest provenance over hype.** Every "genuine" is backed by an honest artifact on screen: the numbered match (pressing N of M), the specific cover variant that belongs to this exact copy, the licensed artist and who the resale royalty pays, and a copyable on-chain fact (token id) in the scoped mono treatment. No verified badge without a referent; no claim the tag cannot support `[PRODUCT.md Design Principles 2; client-decisions.md §7.2; BRIEF.md Reject on sight]`.

**Color is never the only signal.** Each state is carried by an explicit word, a distinct mark/icon, a distinct layout, AND the riso second-pass motion (which completes on genuine and withholds on flagged), so a red-green or blue color-blind shopkeeper reads the result instantly with color removed `[DESIGN.md "Verdict never relies on color alone"; client-decisions.md §8]`.

*Probe note:* the Phase 1.5 visual-direction probe was skipped (no built-in image generation). Direction is taken from DESIGN.md and the Client's pinned vision rather than from generated lanes.

## 4. Scope

- **Fidelity: production-ready.** This is a delivered engagement surface, not a sketch; it is the most emotionally important screen and must ship at the platform's highest craft `[BRIEF.md The product / engagement; client-decisions.md preamble]`.
- **Breadth: a flow, two routes, five states.** `/verify` (entry + manual fallback) and `/verify/[tag]` resolving to genuine, already-claimed, or flagged, plus the loading (scanning / looking up) and network-error states that wrap the resolve.
- **Interactivity: shipped-quality.** Real manual code entry with validation, a real resolve with loading and error handling, the copyable on-chain fact, the signature reveal motion (owned by Phase 4.5 motion-designer; flagged below), all keyboard-operable and reduced-motion-safe.
- **Time intent: polish until it ships.** No "quick exploration" framing; this surface is judged on trust and the two-second read.

(Scope is task-scoped and does not persist to PRODUCT.md or DESIGN.md.)

## 5. Layout Strategy

Two distinct spatial moods, one for the entry and one for the result, both generous and poster-like (public-surface density, not admin density) `[client-decisions.md §4]`.

**`/verify` (entry / landing).** A single calm, centered column on the warm-dim ground, comprehensible in one glance with no scrolling required on a phone held at a counter. Top to bottom: a short brand-voice headline that states what this surface does (the object speaks first, the tech is plumbing); a plain one-line explainer; the **primary affordance is the physical tap** (a large, friendly "Tap the sleeve" illustration/instruction with the obi-tap motif, since most arrivals come pre-addressed from a real tag); then a clearly secondary **manual code-entry fallback** ("No tap? Enter the code on the obi strip.") as a single input plus a verify button. Nothing financial, no wallet language, no connect button anywhere on this surface. A skip-to-content link leads the page; the manual input is the first focus stop after the heading. The composition is asymmetric-but-settled, with real whitespace and one piece of the riso/obi imagery, never a row of marching cards.

**`/verify/[tag]` (result).** The verdict leads, unmissable, above the fold on a phone. The hierarchy is the same skeleton across all three states so they are instantly comparable, but each state has a **distinct layout signature** so genuine and already-claimed never blur and flagged is unmistakable `[client-decisions.md §9b; DESIGN.md §5]`:

1. **Verdict zone (top):** the stamped circular mark (56px, teal for genuine, coral for flagged, marigold-dimmed for already-claimed) sitting next to or above the verdict headline set in Display at Text High (AAA). This is the two-second read.
2. **The object zone:** the generative cover variant that belongs to *this* numbered copy, rendered as a live SVG tile (developed in via the riso second pass on genuine), with the pressing title, artist, and "Pressing N of M" beside it. This is the honest artifact that makes the verdict concrete.
3. **The provenance + perks zone:** for genuine, the licensed artist and the resale-royalty split (pay-the-artist made visible), the perks attached to this pressing, the mint date, and the on-chain fact (token id) in the scoped mono pill. For already-claimed, the same public provenance but the owner's identity is withheld and the perks are shown as already-spoken-for with a transfer next step. For flagged, this zone is replaced by plain guidance (what to try, how to report).
4. **Onward actions (bottom, secondary):** never competing with the verdict. Genuine-unclaimed offers "Claim the digital edition" (routes to `/drop/[slug]`); already-claimed offers transfer guidance; flagged offers "How to report this."

Loading and error states occupy the same centered frame so the transition into a verdict feels like one continuous settle, not a page swap.

## 6. Key States

Every state lives on the warm-dim ground, resolves fast, requires no wallet, and uses plain language with no financial framing `[client-decisions.md §9b]`.

**A. Loading (scanning / looking up).** What the user sees and feels: a calm, brief "Reading the tag..." with the tonearm-lowering motion cue, never a crypto spinner or a progress-bar theater. Acknowledge that a real physical thing is being read. Target resolve is about two seconds; if it runs long, the copy stays reassuring, never alarming. Marigold-dimmed is the in-progress color, distinct from both the teal pass and the coral alarm `[DESIGN.md §2 pending; client-decisions.md §5]`.

**B. Genuine** (tag matched; unclaimed, or owned by the viewer). Warm, affirming, settled, "the record confirming itself." `[client-decisions.md §9b]`
- Reads honestly because: the **teal stamped mark prints last** (teal = genuine, its single earned appearance), the verdict word is explicit ("Genuine. Pressing 044 of 300."), and the honest artifacts are all present, the exact numbered cover variant, the artist and royalty split, the perks, and the copyable token id. The teal is reinforcement; the word and the numbered match are the message. The riso second-pass reveal completes here.

**C. Already-claimed** (genuine, but the digital twin is owned by someone else). Calm and neutral: good news (it is real) with a caveat (the digital edition is spoken for). Never alarming, never celebratory. `[client-decisions.md §9b]`
- Reads honestly because: it leans **marigold-dimmed and warm, never coral** (this is not a problem), the verdict word still affirms genuineness ("Genuine. Pressing 044 of 300. The digital edition is already claimed."), the cover and **public** provenance are shown, but the owner's private data (wallet address, PII) is **withheld by design**, honesty includes privacy. A plain next step is offered ("Bought this record secondhand? Here is how the digital edition transfers to you."). Its layout is visibly distinct from genuine-unclaimed (the claim CTA is replaced by the claimed-status line and transfer guidance) so the two never blur.

**D. Flagged / tampered-or-unknown** (no matching tag, or a tag that does not resolve to a genuine pressing). Honest, plain, unambiguous, and un-frightening. `[client-decisions.md §9b; BRIEF.md must-have features]`
- Reads honestly because: the verdict word is exactly *"We cannot verify this as a genuine Substrata pressing."*, never "FAKE", never an accusation of the holder (they may have been duped), and never false certainty, it says cannot-verify, not counterfeit-confirmed. **Coral** carries it (the label's own red is the alarm, never a crypto red-alert glow), reinforced by a **distinct broken/halted mark** and a distinct layout. **The riso second pass withholds: the platter pointedly does not spin up, and the absence of the completing motion is itself the signal.** Then concrete, calm guidance: try tapping the chip in the jacket, or scan the QR on the obi; if it still will not verify, here is how to report it. No fear-mongering, no red-alarm theater.

**E. Error (network / lookup failed).** Distinct from flagged: this is "we could not reach the verification service," not "this tag did not check out." Plain in-voice copy with what-happened plus how-to-fix, and a retry affordance. It must never be mistaken for a flagged verdict (different copy, different mark, no coral alarm semantics), because telling a holder their genuine record "cannot be verified" when the network simply blipped would be a trust failure.

(Empty state, in the impeccable sense, is effectively the `/verify` landing itself: the surface before any tag is resolved, with the manual-entry affordance as the acknowledge-value-action path.)

## 7. Interaction Model

- **Arrival.** Most real arrivals are an NFC tap or an obi-QR scan that lands the user directly on `/verify/[tag]` with the tag pre-addressed; the resolve begins immediately (loading state), no action required. A cold visitor or a failed tap lands on `/verify` and uses the manual code-entry fallback.
- **Manual code entry (`/verify`).** A single text input ("Enter the code on the obi strip") plus a verb-object button ("Verify this pressing"). On submit: validate the code shape in-voice (if malformed, a plain coral field error telling the person what a valid code looks like, never Solidity), then route to `/verify/[tag]` and resolve. The input is keyboard-first and the first focus stop after the heading; the button is never the only way (Enter submits).
- **The resolve and the reveal.** On `/verify/[tag]`, loading settles into the verdict with weighty, mechanical, turntable-physics motion: a tonearm-lowering cue, then the verdict and cover settle, then the **signature riso second-pass reveal** lays the second ink color down in a single measured pass. **On genuine, the second pass completes and the teal mark prints last and settles** (the record confirming itself). **On flagged, the second pass withholds / halts and the platter does not spin up** (the withheld motion is the signal). On already-claimed, the reveal completes but stays in the calm marigold-dimmed register, no teal. The verdict is fully readable and correct with motion entirely disabled, so meaning never depends on animation `[client-decisions.md §5, §8; DESIGN.md §5]`.
- **On-chain fact.** The token id (and any on-chain string shown) renders through the single reusable on-chain-fact component: monospace, middle-ellipsis truncation, copyable with a small mechanical "stamp" confirmation, linking to the correct explorer. Mono appears nowhere else on these routes, not on the pressing number, not on the date, not on counts `[DESIGN.md "The Mono-Is-On-Chain-Only Rule"; client-decisions.md §9d]`.
- **Onward actions.** Genuine-unclaimed: "Claim the digital edition" routes to `/drop/[slug]` (the dApp owns wallet connect; Verify never shows a connect button). Already-claimed: transfer guidance. Flagged: "How to report this." All secondary to the verdict.
- **Accessibility of interaction.** Everything operable by keyboard in a sensible order; the on-brand 2px marigold focus ring with a ground-colored offset; touch targets at least 44px; a skip-to-content link on both routes; the verdict announced to assistive tech (a live region so a screen-reader user hears the result, not just sighted users) `[client-decisions.md §8]`. No modal is used on either route (there is no focus-demanding wallet/auth/destructive moment here; the verdict and the manual input are inline by nature) `[DESIGN.md Navigation; impeccable "modal as first thought" ban]`.

## 8. Content Requirements

Voice: crate-digger, analog-warm, plainspoken about the tech, proud and a little defiant, specific. Headlines about the record and its people, never about technology. No em dashes anywhere `[PRODUCT.md Brand Personality; BRIEF.md voice]`. All numbers below are internally consistent (remaining never exceeds run; the named pressing is one coherent record across all three states).

**The named example pressing (used across the genuine and already-claimed states):**
- Tag id (the value `[tag]` resolves): `STX-BT300-044` (the genuine, unclaimed example).
- Pressing title + artist: **"Bayou Telephone," the Soul Brothers Inc.** (1971 deep-funk reissue) `[BRIEF.md Content requirements example]`.
- Edition / numbered match: **Pressing 044 of 300** (run size 300; this copy is number 044).
- Mint date: **minted March 2, 2026** (set in the body face, not mono).
- Token standard + token id: **ERC-1155 on Polygon**, token id `#044` within the range `#001` to `#300` (token id is the only mono datum shown, via the on-chain-fact pill; the standard is shown as data).
- Contract (shown only inside the on-chain-fact treatment if surfaced): `0x6B17...A0c2` style middle-ellipsis truncation.
- Verification count: **verified 3 times** (this is the third tap of this specific copy; plain language, body face, not mono). For the already-claimed copy, a higher plausible count is fine (for example verified 11 times).
- Claim status: genuine state = **unclaimed** ("the digital edition is yours to claim"); already-claimed state = **claimed**.
- Owner handle / wallet (already-claimed only, and shown ONLY as withheld): the owner is **not** named; the surface shows "Claimed" with the private owner data deliberately withheld. If a representation is needed, show a withheld treatment ("Owner kept private") rather than the address; any wallet string that ever appears elsewhere uses the mono on-chain-fact truncation (for example `0x9F2b...77Ad`) `[client-decisions.md §9b: withholds owner's private data by design]`.
- Perks (2 to 4, concrete and music-real, never Discord-filler) `[BRIEF.md Content requirements]`: the **dub-plate cut of the A-side**, the **24-bit master download**, **early access to the next Soul Brothers Inc. pressing**, a **numbered riso print** of the sleeve.
- Licensed artist + royalty split (pay-the-artist made visible): resale royalty **7.5%**, split **Substrata 40 / the Soul Brothers Inc. estate 60** `[BRIEF.md Content requirements example; PRODUCT.md Design Principles 4]`.

**The flagged example:**
- Tag id: `STX-UNK-9F3K1` (or a tap that returns no match). Resolves to the flagged state. No pressing, no cover, no perks, only the verdict and guidance.

**Copy (exact strings, in voice):**
- `/verify` headline: *"Every pressing is numbered, chipped, and provable. Tap the sleeve."* `[BRIEF.md in-voice headline]`
- `/verify` explainer (one line): *"Hold your phone to the chip in the jacket, and we will tell you whether this record is the real thing. No app, no account."*
- `/verify` manual-fallback label: *"No tap? Enter the code printed on the obi strip."* with placeholder `STX-...` and button *"Verify this pressing."*
- `/verify` manual-fallback field error (malformed code): *"That does not look like a Substrata code. It starts with STX and is printed on the foil obi strip."*
- Loading: *"Reading the tag..."*
- Genuine verdict: *"Genuine. Pressing 044 of 300."* and a settling line: *"The dub-plate cut is yours to claim."* `[BRIEF.md in-voice microcopy]`
- Genuine artifact line: *"This is the digital twin of your copy: a Substrata reissue of the Soul Brothers Inc., pressed in 2026."*
- Genuine royalty line (pay-the-artist visible): *"Resells route 7.5% back to the music: 60% to the Soul Brothers Inc. estate, 40% to Substrata."*
- Genuine onward action: *"Claim the digital edition"* (to `/drop/bayou-telephone`).
- Already-claimed verdict: *"Genuine. Pressing 044 of 300. The digital edition is already claimed."*
- Already-claimed body: *"This is a real Substrata pressing. Its digital edition is owned by someone already, and we keep the owner private."*
- Already-claimed next step: *"Bought this record secondhand? Here is how the digital edition transfers to the new owner."*
- Flagged verdict: *"We cannot verify this as a genuine Substrata pressing."* `[BRIEF.md must-have; client-decisions.md §9b]`
- Flagged guidance: *"Try tapping the chip seated in the jacket, or scan the QR on the obi strip. If it still will not verify, here is how to report it."* `[BRIEF.md in-voice error]`
- Flagged reassurance (non-accusatory): *"This does not mean you did anything wrong. It means this tag did not match a record we pressed."*
- Network error: *"We could not reach the verification service just now. Check your connection and try again."* with a *"Try again"* button. (Distinct from flagged: a blip, not a verdict.)
- Alt text examples: the genuine cover variant alt describes the art and the number ("Generative riso cover for Bayou Telephone, pressing 044 of 300, marigold and coral over espresso with concentric-groove motif"), not "image."

Dynamic ranges to design against: pressing number is 1 to the run size (run 150 to 500); verification count 1 to a few dozen; perks 2 to 4 per pressing; the verdict word is one of exactly three; tag ids follow the `STX-...` shape.

## 9. Recommended References

For the Phase 4 craft runner of this surface, load (in addition to the always-on `spatial-design.md` + `typography.md`):
- **`motion-design.md`**: the signature riso second-pass reveal and the tonearm-drop / platter-spin-up are the soul of this surface; the craft runner does the light pass, and Phase 4.5's motion-designer owns the full reveal (see flag below).
- **`color-and-contrast.md`**: the AAA verdict requirement, the teal-means-genuine semantic, coral-as-danger-not-alarm, and "color is never the only signal" all live here.
- **`ux-writing.md`**: the verdict words and the flagged/error copy must be plain, honest, and non-accusatory; this is where the what-happened/how-to-fix discipline lives.
- **`interaction-design.md`**: the manual code-entry validation, the resolve flow, the live-region announcement, the keyboard order.
- **`responsive-design.md`**: the verdict must read above the fold on a phone at a counter (the real device for this surface); narrow is the primary viewport, not an afterthought.

## 10. Open Questions

Resolved by on-disk context (no Client round-trip needed), recorded here for the implementer:
- **Paper stock on Verify?** No. Both routes are warm-dim only; paper is the admin/insert stock `[client-decisions.md §3]`.
- **Wallet/connect on Verify?** No. Verify is no-wallet by definition; the claim action hands off to `/drop/[slug]`, which owns wallet connect `[BRIEF.md Surfaces; PRODUCT.md Design Principles 3]`.
- **Mono on the pressing number / date / counts?** No. Mono is on-chain-data-only (token id, contract, hash, URI, wallet, standard). The pressing number, mint date, verification count, and royalty percentages are the label's numbers, set in the body/display face with tabular figures `[client-decisions.md §9d]`.

Left for the implementer to resolve during build (genuinely open, not load-bearing on the Client's rulings):
- The exact illustrative treatment of the "tap the sleeve" affordance on `/verify` (an SVG obi-tap motif vs. a phone-to-jacket line illustration), to be drawn from the Phase 3.5 imagery plan once it exists; build it as CSS/SVG, never a placeholder box.
- Whether the network-error and flagged states share one shell component with swapped copy/mark, or two components, an implementation factoring call, as long as the two never read alike to a user.
- The precise timing curve and duration of the riso second-pass reveal within the DESIGN.md motion-token range (220 to 420ms for components, a longer orchestrated beat for the reveal); this is finalized in the Phase 3.6 motion plan.

---

## FLAGGED: candidate signature element (for the Phase 3.6 motion plan + Phase 4.5 motion-designer)

**The "riso second-pass reveal" is this surface's signature motion and should be the platform's signature animated element.** On `/verify/[tag]` resolving, after a tonearm-lowering settle, a second ink color lays down over the base in a single measured pass with the brand's intentional 1 to 2px misregistration. **It completes on genuine (the teal verified mark prints last and the platter spins up to speed) and withholds / halts on flagged (the second pass stops short and the platter does not spin up, the absence being the signal).** Already-claimed completes the pass but in the calm marigold-dimmed register with no teal. The whole gesture is weighty, mechanical, turntable-physics, no bounce, no float, no neon pulse, and it animates only `transform`/`opacity`. It must be fully optional: with `prefers-reduced-motion: reduce`, all of it collapses to an instant, correct verdict with at most a 120ms opacity settle, because the meaning lives in the words and marks, never in the motion `[client-decisions.md §5, §8; DESIGN.md §5]`. The motion-designer owns the full implementation; the craft runner lays down the structural markup (refs, named SVG ids, the verdict-mark element, the cover-tile layers) and a light motion pass.
