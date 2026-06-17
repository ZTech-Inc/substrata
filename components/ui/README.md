# components/ui: Substrata design toolbox

All primitives are tokenized against the CSS custom properties in `app/globals.css` (sourced from `DESIGN.md` and `.impeccable/design.json`). Styles never use magic numbers; every color, radius, spacing, motion duration, and easing references a named `--var`.

## Token sources

- **Colors:** `--ground`, `--ground-oxblood`, `--surface-1`, `--surface-2`, `--paper`, `--ink-marigold`, `--ink-coral`, `--ink-overprint`, `--teal-verified`, `--text-hi`, `--text-mid`, `--text-low`, `--text-on-paper`, `--border-hairline`, `--border-paper`.
- **Fonts:** `--font-display` (Big Shoulders Display), `--font-body` (Spectral), `--font-mono` (Spline Sans Mono).
- **Type scale:** `--fs-display` through `--fs-mono`; `--lh-*` line heights; `--ls-*` letter spacings.
- **Radius:** `--r-xs` (3px) through `--r-full` (9999px, circles only).
- **Spacing:** `--space-xs` through `--space-section` (fluid `clamp()`).
- **Motion:** `--ease-tonearm`, `--ease-platter`, `--ease-exit`, `--ease-out-quart`; `--duration-fast` (140ms), `--duration-base` (240ms), `--duration-slow` (380ms), `--duration-reveal` (1100ms).
- **Shadows:** `--shadow-resting-jacket`, `--shadow-raised-sleeve`, `--shadow-modal-lift`, `--shadow-paper-card`.
- **Focus ring:** `--focus-ring` (2px marigold; shifts to espresso on paper surfaces).

## Accessibility commitments

- Every interactive element has a visible focus ring using `--focus-ring` (2px marigold on dim, espresso on paper).
- Hit targets are at least 44px on touch surfaces.
- Color is never the sole carrier of meaning: verdict states, status pills, and error states use an explicit word, a distinct mark, and a distinct layout in addition to color.
- The `Dialog` is a true centered modal with focus trap, Escape, click-outside, and a mobile bottom-sheet, never a popover that clips under the header.
- Every form field has a visible, on-brand focus border shift (marigold, no glow).
- Disabled state strips the ink entirely (never pale marigold): Surface One background, Text Low label, low-alpha hairline.

## When to use Modal / Dialog vs an inline panel

Use `Dialog` (a true centered modal with backdrop and focus trap) for:
- Wallet / network picker (drop, collector).
- Destructive confirmations (transfer, payout, publish, airdrop send).
- Any action that demands focused attention before it is irreversible.
- Narrow-screen filter sheets on the catalog.

Use an inline panel (expanding section, accordion, or tab panel, never a Dialog) for:
- Configuration forms that benefit from seeing surrounding context (split editor, rarity editor, mint config, composer).
- Provenance / payout history disclosures.
- "How minting works" collapsibles.
- Status panels, loading states, empty states.

The rule: if closing the modal does not discard in-progress work, it should probably be inline.

## Component inventory

| File | Purpose |
|---|---|
| `button.tsx` | Primary (`.btn-ink`), secondary/destructive (`.coral`), ghost (`.btn-ghost`) |
| `card.tsx` | Jacket card (`surface-1`); paper card for admin canvases (`stock="paper"`) |
| `dialog.tsx` | Centered modal + mobile bottom-sheet |
| `section.tsx` | Semantic section with generous/tight spacing scale |
| `container.tsx` | Responsive max-width wrapper |
| `nav-bar.tsx` | Site header with skip-to-content, `.nav-underline` active mark |
| `footer.tsx` | Site footer shell |
| `themed-image.tsx` | Renders a `lib/images.ts` slot with the per-theme treatment class |
