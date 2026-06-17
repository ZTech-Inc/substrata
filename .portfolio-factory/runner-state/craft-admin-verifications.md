# Runner state: craft /admin/verifications

**Command:** craft. **Target:** `app/admin/verifications/page.tsx` (body only; AdminShell + paper canvas inherited from `app/admin/layout.tsx`).
**Mode:** mediated. **Shape gate:** SATISFIED (briefs/admin-verifications.md CONFIRMED). **Image gate:** SKIPPED (no photo slots; data surface, generative/marks only).

## Status: BUILT, type-clean + lint-clean (no Client round-trip required)

Files: app/admin/verifications/page.tsx (server: adapter reads, cluster detector, aggregates, AdminPageHeader) + app/admin/verifications/VerificationLog.tsx (client: callout, inline filter bar + mobile sheet, URL sync, feed, row disclosure, CSV export). Live browser pass deferred to Phase 8 (task forbade starting a dev server); fidelity floors checked by static audit.

All discovery answered from on-disk context. The one Open Question (cluster threshold, brief §10) is resolved by the runner per the brief's explicit license:
**Threshold rule (defensible):** a location trips the flagged-cluster callout when, within the last 7 days, it has >= 5 flagged taps AND its flagged share of taps there is >= 50%. Houston: 9 flagged / 11 taps = 82% -> trips. Every scattered location has 1-2 flagged -> does not trip. The seed clearly crosses for Houston only.

## Real aggregates computed from seed (do NOT hardcode brief's illustrative 388/31/23):
- This week (>= 2026-06-07, today = 2026-06-14): 39 taps -> 21 genuine, 6 already-claimed, 12 flagged.
- Prior week: 17 taps, 2 flagged -> trend "Up from 2 the week before."
- Houston cluster: 9 flagged of 11 Houston taps this week = 82% (matches FlaggedCluster.shareOfTaps 0.82); flagged-row span Jun 9 -> Jun 14 (6 calendar days). Pressing: Bayou Telephone (The Soul Brothers Inc.), contract 0x6B17D22...A0c2.

## Adapter (READ-ONLY): getAdapter().listVerifications(filters?), listFlaggedClusters(), getPressing(slug) for the cluster pressing contract/numbered-copy + the Verification-contract pill.
## Foundation reuse (read-only): AdminPageHeader, DataTable (scopePaper=false since canvas already paper), StatusPill (genuine=teal, already-claimed=pending/marigold-dim, flagged=coral; icon+word), PaperCard (alert tone for callout), OnChainFact (tags/hashes only), Dialog (mobile filter sheet), Button.

## Fidelity floors (static audit; live 375/834/1440 pass deferred to Phase 8 since task forbade a dev server):
1. data surface: all via getAdapter() (listVerifications/listFlaggedClusters/listPressings); client gets props. PASS.
2. no collisions/overflow; feed = DataTable real table at md+, labelled card-per-row below md, no overflow-x. PASS (static).
3. AA incl. disabled=warm-neutral: warm text tokens on paper; disabled Export = text-low + faded hairline + opacity. PASS.
4. filters inline (chips+selects), mobile -> centered Dialog sheet (trap/Escape/click-outside/bottom-sheet), no clipping popover. PASS.
5. StatusPill icon+word, 3 results distinct WITHOUT color: Genuine+CheckCircle2 / Already claimed+Disc3 / Could not verify+OctagonX, flagged rows also weighted. PASS.
6. mono only via OnChainFact (tags/token-ids/contract); counts/dates/percent = Spectral tabular; prose measure-capped, no long-prose cards. PASS.

## Motion hooks laid (light pass): data-motion="count-roll" + data-value on the header number; .row-tint on feed rows; flagged-row alert tone (static coral hairline+tint via DataTable rowTone); .chip-press on filter chips; .field-focus on selects; .press-weight on controls; OnChainFact carries .stamp-press. The marigold-over-coral overprint misregistration appears once on the cluster callout corner (signature flourish, not on body text).

## typecheck: clean (full project exit 0). lint: 0/0. em-dash scan: clean.
## Delegation request: NONE (all discovery on-disk; cluster threshold resolved by runner per brief §10 license).
