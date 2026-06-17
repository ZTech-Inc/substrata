# Runner state: shape-dapp (impeccable `shape`)

**Command:** shape (brief-writing, no code)
**Targets:** TWO surfaces
1. `drop` (`/drop/[slug]`) -> `briefs/drop.md`
2. `collector` (`/collector`) -> `briefs/collector.md`
**Coordination:** mediated
**Image gate:** SKIPPED, reason "no built-in image generation" (env.codexAvailable=false). Visual direction given in words.

## Status: BOTH BRIEFS WRITTEN AND MARKED CONFIRMED. No delegation needed.

## Discovery answered fully from on-disk context (audit trail)

impeccable `shape` Phase-1 discovery questions, each answered from disk so NO Client round-trip was needed:

- **Purpose / audience / context / success** -> PRODUCT.md "Users" (Marcus Trahan, collector/DJ Houston; Renata for verify-adjacency) + BRIEF.md "Surfaces" (drop = the dApp; collector = "My pressings, Marcus lives here") + "Success criteria".
- **Content / data / realistic ranges / edge cases** -> BRIEF.md "Content requirements" (12-16 pressings, run 150-500, remaining<=run, floor 0.04-0.6 ETH, royalty split e.g. Substrata 40/estate 60 total 7.5%, ERC-1155 on Polygon, contract+token-id range, IPFS/Arweave URI, rarity sheet 4-6 trait categories summing to run, perks 2-4 per featured pressing) + "Must-have features" (wallet connect/mint/claim; on-chain fact component).
- **Design direction (color / theme / anchors)** -> DESIGN.md (committed token system) + client-decisions.md items 2,3,4,5,8,9 (warm-dim espresso/oxblood ground PRIMARY for both these surfaces; marigold primary, coral secondary+danger, teal=verified-only; soft-square jacket corners; turntable motion). Color strategy = Committed (two-ink riso). Scene sentence = the dim record shop / a collector's shelf at night.
- **Scope / fidelity** -> production-ready, full build, shipped-quality components (state.json mode=full, pipeline builds all 12 surfaces). Carried in brief, not persisted.
- **Constraints / a11y beyond AA** -> client-decisions.md item 8: AAA for verify verdict + safety-critical words; reduced-motion full honor; keyboard+focus ring; disabled = warm-grey-not-ink; the CENTERED-MODAL ruling for wallet/auth/network picker + the inline-vs-modal split.
- **Anti-goals** -> BRIEF.md "Reject on sight" + client-decisions.md item 6 (no crypto-neon, no countdown-drop theater, no Discord-as-utility, no PFP soup, mono on-chain-only).

## Key fidelity ruling carried into BOTH briefs (verbatim intent)
Wallet-connect / network-switch / auth picker = CENTERED MODAL (backdrop dim rgba(20,12,8,0.66), focus trap, Escape + click-outside, full-screen sheet on mobile), NOT an anchored popover that clips behind header. Uses the scaffold's `components/ui/dialog.tsx` (base-ui Dialog: Backdrop + centered Popup, focus trap, Escape, click-outside already built in; restyle to Modal Lift shadow + Surface Two). Transaction-status, eligibility/allowlist panels, quantity, and all forms stay INLINE (never modal). Recorded explicitly in each brief's Interaction Model + Key States.

## If re-spawned: nothing to resume. Both briefs are CONFIRMED on disk.
