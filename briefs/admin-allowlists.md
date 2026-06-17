# Shape Brief: Allowlists & Airdrop Composer (`/admin/allowlists`)

**Status: CONFIRMED**

Discovery answered from on-disk context (PRODUCT.md, DESIGN.md, BRIEF.md "Surfaces" > Allowlists and airdrops + "Must-have features" > "Admin: airdrop composer" + "Content requirements", and `.portfolio-factory/client-decisions.md` items 9c, 9d, 3, 8, plus principle 3 "a non-crypto person must never be made to feel financial"). No Client round-trip required. Visual-direction probe gate **skipped, reason "no built-in image generation"**.

**Inherits the shared admin shell defined in `briefs/admin.md` section 5a** (warm-dim sidebar + topbar, paper data canvas, reused primitives, mobile sheet, skip-to-content, focus ring). This brief specifies only the Allowlists page body. Active sidebar item: **Allowlists & airdrops**.

---

## 1. Feature Summary

The surface where Naomi builds allowlists and runs airdrops to past buyers and partners, all in plain human terms ("everyone who bought the Soul Brothers reissue", never a raw address list). She maintains a handful of named segments (past buyers, shop partners, presale signups), can add or import addresses into them, organize them into tiers, and then compose an airdrop: pick a segment, say what they receive and why, preview exactly who and how many, and send. It resolves to a sent-confirmation. The whole thing reads like addressing a mailing list at a label, not a finance transaction.

## 2. Primary User Action

**Compose and send an airdrop to a named segment, with full confidence about who is getting it and how many.** The single thing Naomi must understand before sending: "this goes to these 184 people, these specific past buyers, and here is what they get and why." Preview-before-send is the heart of the surface (no anxiety, no irreversible mystery). Secondary: build and maintain the allowlists themselves (add/import addresses, set tiers).

## 3. Design Direction

**Color strategy: Committed.** Marigold drives the primary compose/send action and the recipient-count emphasis; coral is the danger/validation semantic (a bad address, a confirm-to-send guard); teal confirms a sent drop (a "delivered" pass is teal, consistent with the platform's semantic). Segment counts and recipient figures are large Spectral tabular figures (the label's numbers), never ink-as-text, never mono. Wallet addresses, when shown at all, are the only mono and live inside the OnChainFact pill, deliberately de-emphasized under the human description.

**Theme scene sentence:** *"Naomi pulls up everyone who bought the Soul Brothers reissue, writes a quick note about the dub-plate they are getting, sees it is going to 184 people, and sends it, the way she used to stuff 45s into mailers."* A list-management and composition task under shop light, so the **data canvas is the paper stock** (per the shell): rosters read like a printed mailing list, the composer like a note card.

**Named anchor references:** (1) a label's mailing-list ledger / a stack of past-order index cards (who bought what, where they are); (2) a mail-merge / newsletter composer where you pick a list, write the message, and see the recipient count before you hit send; (3) a printed guest list with tiers (presale / past buyer / shop partner) the way a venue door list is organized. Pointedly NOT a raw CSV of `0x…` addresses presented as the primary view, NOT an airdrop-claim hype page with a countdown, NOT a crypto "snapshot" console (the memecoin/hype + finance-app rejects, client-decisions item 6 + principle 3). Plain language always.

## 4. Scope

- **Fidelity:** production-ready.
- **Breadth:** the whole Allowlists & airdrops surface: the **segments list/roster management** (view a segment, add/import addresses, tiers) and the **airdrop composer** (select segment, compose, preview recipients, send, confirmation). Spec both.
- **Interactivity:** shipped-quality, form-bearing. Address import is a form; the composer is a multi-step form; send is a guarded action with a preview.
- **Time intent:** polish until it ships.

## 5. Layout Strategy

A two-part surface, reachable as one route. The page header uses the shared one-number pattern: eyebrow "ALLOWLISTS & AIRDROPS", and the **one number Naomi cares about**, here the total addressable audience across segments in plain terms ("612 people across 4 lists, ready to reach"). A primary "Compose an airdrop" button sits in the header.

### 5a. Segments (allowlist rosters)

A column of **segment cards** (NOT a long scroll of addresses): each card names the segment in human terms, shows its **member count large** (Spectral), a one-line description of who they are and how the list is built, and a small tier breakdown. Cards are calm paper cards with ink hairlines. Selecting a segment opens its **roster DataTable** (a primary table pattern, spec it): a comfortable-dense paper-stock table, one row per member, columns: a **plain label** (how this person is known, e.g. "Bought *Bayou Telephone*, Apr 2025" or "Marigny Records, shop partner"), **Tier** (a chip: Past buyer / Shop partner / Presale signup), **Added** (date, Spectral), and a **wallet address in an OnChainFact pill** (mono, truncated, copyable, linking to Polygonscan), deliberately the least-emphasized column. The human label leads; the address trails. This embodies "plain language, not raw address lists" (client-decisions item 9c) while keeping the on-chain fact correct for Devon.

Roster actions: **Add an address** (a small inline form, not a modal: a wallet address or ENS + an optional plain label + a tier), and **Import addresses** (paste a list or upload a CSV, resolved into a preview with valid/invalid counts before commit). Tiers are assignable per member and filterable via a chip row.

### 5b. Airdrop composer (the heart, spec the form fully)

An **inline composer panel** (a panel on the canvas, not a modal, because composition is a focused-but-non-blocking task; the modal is reserved for the final send confirm). A clear left-to-right or top-to-bottom **three-step flow**, visible as a small stepper but all on one surface:

1. **Choose who.** Pick a segment (and optionally a tier within it) from a plain dropdown/radio of the named lists; as soon as one is chosen, the **recipient count updates live and large** ("This goes to 184 people"). Optionally narrow by tier ("just the 40 presale signups").
2. **Say what and why.** A short plain-language composer: a **title** ("The dub-plate cut"), a one or two line **note** ("Because you bought *Bayou Telephone*, here is the 24-bit dub-plate transfer of the A-side. Yours to download."), and **what they receive** (pick the perk/edition: a token, a download, a presale pass). This is the "what they receive and why" the brief requires. Keep prose short, it is a note card, not an essay (no long prose in a card).
3. **Preview & send.** A **recipient preview**: the count restated large, a scrollable sample of who (the plain labels, e.g. "Marcus Trahan and 183 others who bought *Bayou Telephone*"), what each gets, and a plain cost/gas note in human terms if relevant ("Sending is on us, no cost to recipients"). A primary **Send the airdrop** button opens the centered confirm modal.

Below or beside the composer: a **history of past airdrops** (a small DataTable: drop title, segment, recipient count, date sent, status pill Sent/Sending/Failed), so Naomi can see what has gone out. Density: the rosters and history are comfortable-dense tables; the composer breathes a little more (it is a writing task).

## 6. Key States

Specify **empty, loading, populated, error**, and the full **form lifecycle (idle / saving / saved / error)** for the add/import forms and the airdrop send.

- **Empty (no allowlist / no segments yet):** the segments area shows the warm first-run state, not an empty grid: "No lists yet. A list is a group of people you can reach, like everyone who bought a pressing, or your shop partners. Build your first one." + "New list" (acknowledge + value + action). The composer is disabled (warm-neutral) with a quiet "Build a list first, then you can send to it." A segment with zero members reads "No one on this list yet. Add a past buyer or import a group."
- **Loading:** shell renders instantly; segment cards and the roster/history tables show paper-toned skeletons (quiet settle, no shimmer).
- **Populated (realistic default):** 4 segments (BRIEF.md "3 to 5 allowlists / segments"), each with a real member count and tier mix; a worked roster open; a short history of 2-3 past airdrops including one with a Sent (teal) status.
- **Error:**
  - **Load error:** in-voice panel error + retry, "We could not load your lists just now. Try again."
  - **Invalid address (add/import):** coral inline validation, "That does not look like a wallet address. Check it and try again." On import, a plain summary "182 addresses look good. 2 could not be read, here they are." with the bad ones listed so Naomi can fix or skip, never a silent drop.
  - **Empty composer fields:** coral inline, "Pick who this goes to before you send." / "Add a short note so people know what they are getting."
  - **Send failed:** coral, "The airdrop did not send. No one received it, so nothing is duplicated if you try again. Try again." (reassuring about idempotency, plain).
- **Form lifecycle (add address, import, composer):**
  - **Idle:** fields at rest; "Send the airdrop" disabled-warm-neutral until who + what are set.
  - **Editing/dirty:** marigold focus border; the recipient count updates live as the segment changes.
  - **Saving/Sending:** the action button enters the **marigold-dim pending** state (distinct from disabled), label "Sending to 184 people…", a calm progress read, fields locked.
  - **Saved/Sent:** a mechanical "stamp" confirmation; the **sent-confirmation state** (see Interaction Model) with a teal "Sent" pill; the drop appears at the top of the history table.
  - **Error:** coral inline message + the entered composition preserved (a half-written note is never lost).
- **Send confirmation (the resolved success state):** a calm, settled panel (or the modal resolving in place): "Sent. 184 people just got the dub-plate cut." with the segment, the count, and a teal Sent mark, plus a plain "what happens now" line. It is warm and a little proud (the label reached its people), never hype-y, no confetti, no rocket.

## 7. Interaction Model

- **Manage a roster:** clicking a segment card opens its roster table; "Add an address" reveals an inline form row (idle -> editing -> saved with a stamp); "Import addresses" opens an inline import panel (paste/upload -> a parsed preview with valid/invalid counts -> commit), NOT a modal (an inline panel belongs here).
- **Compose:** the three-step composer is on one surface; choosing a segment updates the recipient count live and large; narrowing by tier recomputes it; writing the note and picking the perk fills steps 2-3; the "Send" button activates only when who + what are set (otherwise disabled-warm-neutral with a tooltip naming what is missing).
- **Send:** "Send the airdrop" opens the **centered confirm modal** (the `dialog.tsx` primitive: backdrop, focus trap, Escape, click-outside, mobile sheet, never an anchored popover): "Send the dub-plate cut to 184 people? They will all receive it at once." with a marigold confirm and a ghost cancel. Confirming runs the send lifecycle (marigold-dim -> teal Sent + stamp) and resolves to the sent-confirmation; the drop lands atop the history table.
- **Copy / inspect an address:** clicking the OnChainFact pill copies the full address and fires the stamp; it links to Polygonscan. Addresses are present and correct (Devon) but never the headline (Naomi).
- **Feedback & motion:** 220-420ms ease-out weighted settles; the recipient count animates with a quick mechanical roll when it changes (not a slot-machine spin); status pills settle, do not flash; reduced motion collapses to instant + <=120ms opacity settle; the count and the sent verdict are fully readable with zero motion (no meaning in animation alone, client-decisions item 8).
- **Keyboard:** the composer is a sensible tab order (segment -> tier -> title -> note -> perk -> send); the modal traps focus; the import preview is keyboard-dismissable; the focus ring is the 2px marigold outline.

## 8. Content Requirements

Real, internally consistent, plainspoken (Naomi's register), no em dashes, no Lorem ipsum. Counts and dates in Spectral tabular figures; **mono ONLY for wallet addresses** inside the OnChainFact pill (client-decisions item 9d). No "exclusive Discord role" filler perks; perks are concrete and music-real.

- **Segments (4, with human names, descriptions, counts, tiers):**
  - **Everyone who bought the Soul Brothers reissue:** past buyers of *Bayou Telephone*, **184 people**, tier: Past buyer.
  - **Shop partners:** record shops that stock Substrata, **22 shops**, tier: Shop partner (e.g. Marigny Records, Euclid Records NOLA, a Houston crate shop).
  - **Presale signups, next pressing:** people who asked to be told about *Pulse of the Lower Nine*, **150 people**, tier: Presale signup.
  - **Second Line Sermon buyers:** past buyers of the Tremé Brass Collective pressing, **256 people**, tier: Past buyer.
  - Header one-number: "612 people across 4 lists, ready to reach" (note: counts overlap-aware in the seed; the figure is the plain addressable read).
- **Roster rows (worked example, *Bayou Telephone* buyers):** each row a plain label + tier + added date + address pill. Examples:
  - "Marcus Trahan, Houston, TX, bought Apr 2025", tier Past buyer, Added Apr 18, 2025, address `0x9F2c…7B41`
  - "Marigny Records, shop partner", tier Shop partner, Added Jan 2025, address `0x4eA1…0c9D`
  - "Renata Diaz, the Marigny", tier Shop partner, Added Feb 2025, address `0x7c30…Ee52`
  - (plus more, varied cities across the gulf south, realistic dates 2024-2026).
- **Composer worked example:** title "The dub-plate cut"; note "Because you bought *Bayou Telephone*, here is the 24-bit dub-plate transfer of the A-side. Yours to download."; what they receive "24-bit dub-plate master download" (a real perk; others available: unreleased stems, early access to the next pressing, a numbered riso print). Recipient line "Marcus Trahan and 183 others who bought *Bayou Telephone*." Cost note "Sending is on us. No cost to anyone receiving it."
- **Airdrop history (2-3 rows):** "The Tremé stems" -> Second Line Sermon buyers -> 256 people -> sent May 2, 2026 -> **Sent** (teal); "Presale pass, Lower Nine" -> Presale signups -> 150 people -> sent May 28, 2026 -> Sent; (optionally one mid-send marigold-dim if showing the running state).
- **Tier chips:** "Past buyer", "Shop partner", "Presale signup".
- **Buttons:** "Compose an airdrop", "New list", "Add an address", "Import addresses", "Send the airdrop", and in the modal "Send" / "Not yet".
- **Empty copy:** "No lists yet. A list is a group of people you can reach, like everyone who bought a pressing, or your shop partners. Build your first one." + "New list"; empty roster "No one on this list yet. Add a past buyer or import a group."; composer-disabled "Build a list first, then you can send to it."
- **Error copy:** invalid address "That does not look like a wallet address. Check it and try again."; import summary "182 addresses look good. 2 could not be read, here they are."; empty composer "Pick who this goes to before you send."; send failed "The airdrop did not send. No one received it, so nothing is duplicated if you try again. Try again."
- **Success copy:** "Sent. 184 people just got the dub-plate cut."

## 9. Recommended References

- `spatial-design.md` (segment cards + roster table; the three-step composer on one surface; history table).
- `typography.md` (recipient/member counts large in Spectral tabular figures; Mono-Is-On-Chain-Only for the address pill; Label-type column heads and tier chips).
- `interaction-design.md` (the multi-step composer; inline add/import vs the send confirm modal; preview-before-send; form idle/saving/sending/sent/error; live recipient count).
- `color-and-contrast.md` (marigold/coral/teal semantics on paper; AA on paper; disabled-as-warm-neutral; the de-emphasized address column still meeting contrast).
- `motion-design.md` (the count's mechanical roll, status settle, the sent stamp; reduced-motion).
- `responsive-design.md` (segment cards stack; roster table reflows at 375px without the address column overflowing; composer stacks; modal becomes a mobile sheet).
- `ux-writing.md` (the plain mailing-list register; "who and how many" preview copy; honest, reassuring error and idempotency messages; verb+object buttons).

## 10. Open Questions

- **Overlapping membership / dedupe:** when a person is on two lists, whether the addressable header figure dedupes is a craft+adapter call; the per-segment counts are fixed, and the composer's recipient count is always the plain truth for the chosen segment(s).
- **Import format:** paste-a-list vs CSV-upload (or both) and the exact parsed-preview layout is a craft call; the requirement is a valid/invalid summary before commit, with bad entries shown, never silently dropped.
- **Roster table at 375px:** whether it reflows to stacked per-person cards or scrolls horizontally is a craft call, with the hard requirement that the human label stays primary and the address pill never overflows (fidelity floor).
- **Scheduling vs send-now:** the brief's must-have is select/compose/preview/send; an optional "schedule for later" is mentioned in the assignment. Treat **send-now as the committed path** and a scheduled-send (a date/time picker + a "Scheduled" status in history) as a craft-optional addition if it fits cleanly; if added, it reuses the same confirm modal and the marigold-dim/teal status semantics, and a scheduled drop shows in history as "Scheduled for June 24" until it sends.
