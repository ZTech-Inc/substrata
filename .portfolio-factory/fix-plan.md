# Fix plan (Phase 6 -> Phase 7)

Merged from code-review.md (P0:0 P1:2), critique.md (36/40, no P0/P1, all fidelity-floor PASS), audit.md (20/20, P1:1). The app is Excellent; these are polish. Order: correctness/hydration first, then a11y, then design polish, then cleanup.

## P1 (must fix)

1. **Date hydration risk (UTC).** Date-only strings formatted without a fixed timezone render a different day server vs client (hydration mismatch). VerifyResult.tsx:45 already does it right (`${iso}T00:00:00Z` + `timeZone:"UTC"`). Consolidate a `formatDate`/`formatDateShort` into `lib/format.ts` (UTC-pinned) and migrate: `app/pressings/[slug]/_components/format.ts:46,57`, `components/admin/CollectorShell.tsx:90,95`, `components/admin/AllowlistsClient.tsx:109`, `app/admin/royalties/types.ts:67`, `app/admin/collections/collection-view.ts:260`.
2. **Collector error state unreachable + no-op retry.** `components/admin/CollectorShell.tsx:999`: retry sets `"loading"` then back to `"error"`; no path ever sets the error state. Either make it genuinely reachable with a working retry, or remove the dead error branch (prefer removing dead code if truly unreachable in the mock flow).
3. **Verify ships 2 empty aria-live regions** (noise; the verdict word is already announced). `components/verify/VerifyResult.tsx`: keep the one live region that announces the verdict; remove the empty extras.

## P2 (should fix; cheap, high value)

4. **Touch targets < 44px at 375** (audit): CoverGallery prev/next arrows (~36px), the OnChainFact copy pill (~18px), footer + verify back-links, nav items. Give each a >=44x44 tap area (padding/min-size) without changing the visual mark size much.
5. **Dialog missing explicit `aria-modal`** (`components/ui/dialog.tsx`): add `aria-modal="true"` on the modal content (focus-trap + Escape already work).
6. **Form errors not associated to fields** (`aria-describedby`): `app/admin/royalties/SplitEditor.tsx:212`, `components/admin/AllowlistsClient.tsx:615,1082,1162`.
7. **Heading order skips h1 -> h3** in card grids: `components/JacketCard.tsx:197`, `components/admin/CollectorShell.tsx:518`. Make card titles not jump a level (use h2/h3 appropriately under the page h1, or a visually-styled heading at the right level).
8. **`--text-low` 3.67:1 on raised surfaces** (critique): ensure `--text-low` is only used at large/label sizes (AA-large 3:1) or bump it to meet AA-normal 4.5:1 on raised surfaces.
9. **"11pressings" missing space** (audit): `app/admin/royalties/RoyaltiesSurface.tsx`.

## P3 (cheap cleanup)

10. Remove unused `PUBLIC_NAV` export; remove `void allDrops` dead code; dedupe the remaining ETH/USD `pad3` formatters into `lib/format.ts` while you are there (the date consolidation already touches it).

## Deferred / accept (minor, subjective; app scores Excellent without)

- Vertical voids/dead-space at wide on Home + Collector-empty + Drop-terminal (critique P2): minor layout breathing-room; leave unless a quick `max-width`/spacing tweak is obviously right.
- Font payload ~168KB (audit P2): Phase 8 performance-optimizer call (subset/weights), not a refine blocker; CLS is already 0.
- Big Shoulders font-fallback-metrics build warning: cosmetic.

## Acceptance
After fixes: `pnpm run typecheck` + `pnpm run lint` + `node scripts/find-em-dashes.mjs .` clean; browser-verify (own dev server) that the date fix removed the hydration warnings, touch targets are >=44px at 375, and no route regressed (still scrollable, 0 console errors). No em dashes / en dashes / "--"-as-dash anywhere.
