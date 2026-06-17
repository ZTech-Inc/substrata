<!-- SEED: derived from BRIEF.md + .portfolio-factory/client-decisions.md (Phase 2 interrogation). The token system is fully committed by the Client; re-run impeccable document (scan mode) once app/globals.css exists to reconcile against the real CSS variables and component code. -->
---
name: Substrata Sound Works
description: A warm-dim risograph two-color overprint record-label system, marigold and coral printed on espresso-oxblood stock, where the object speaks and every genuine claim has an honest artifact behind it.
colors:
  ground: "#2B211B"
  ground-oxblood: "#3D2622"
  surface-1: "#43352B"
  surface-2: "#4D3D31"
  paper: "#EDE3CF"
  ink-marigold: "#F0A52B"
  ink-marigold-dim: "#D99A3E"
  ink-coral: "#E5563D"
  ink-overprint: "#C7592A"
  teal-verified: "#5FA39A"
  text-hi: "#F2E9D8"
  text-mid: "#C8BBA6"
  text-low: "#9A8E7C"
  text-on-paper: "#2B211B"
  text-on-paper-mid: "#5A4A3A"
  border-hairline: "#5E4C3D"
  border-paper: "#C9BBA0"
typography:
  display:
    fontFamily: "'Big Shoulders Display', 'Arial Narrow', sans-serif"
    fontSize: "clamp(2.75rem, 7vw, 6.5rem)"
    fontWeight: 800
    lineHeight: 0.92
    letterSpacing: "0.01em"
  headline:
    fontFamily: "'Big Shoulders Display', 'Arial Narrow', sans-serif"
    fontSize: "clamp(1.85rem, 3.4vw, 3rem)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "0.012em"
  title:
    fontFamily: "Spectral, Georgia, 'Times New Roman', serif"
    fontSize: "clamp(1.2rem, 1.8vw, 1.5rem)"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "normal"
  body:
    fontFamily: "Spectral, Georgia, 'Times New Roman', serif"
    fontSize: "clamp(1rem, 1.05vw, 1.0625rem)"
    fontWeight: 400
    lineHeight: 1.62
    letterSpacing: "normal"
  label:
    fontFamily: "'Big Shoulders Display', 'Arial Narrow', sans-serif"
    fontSize: "0.78rem"
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: "0.14em"
  mono:
    fontFamily: "'Spline Sans Mono', ui-monospace, 'SFMono-Regular', monospace"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "normal"
rounded:
  xs: "3px"
  sm: "5px"
  md: "8px"
  lg: "12px"
  full: "9999px"
spacing:
  base: "4px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "40px"
  section: "clamp(64px, 9vw, 112px)"
  row: "10px"
components:
  button-primary:
    backgroundColor: "{colors.ink-marigold}"
    textColor: "{colors.ground}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "13px 24px"
  button-primary-hover:
    backgroundColor: "{colors.ink-overprint}"
    textColor: "{colors.text-hi}"
  button-secondary:
    backgroundColor: "{colors.ink-coral}"
    textColor: "{colors.ground}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "13px 24px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.text-hi}"
    rounded: "{rounded.sm}"
    padding: "12px 23px"
  button-disabled:
    backgroundColor: "{colors.surface-1}"
    textColor: "{colors.text-low}"
    rounded: "{rounded.sm}"
    padding: "13px 24px"
  card-jacket:
    backgroundColor: "{colors.surface-1}"
    textColor: "{colors.text-hi}"
    rounded: "{rounded.md}"
    padding: "20px"
  chip-filter:
    backgroundColor: "transparent"
    textColor: "{colors.text-mid}"
    typography: "{typography.label}"
    rounded: "{rounded.xs}"
    padding: "5px 10px"
  chip-filter-selected:
    backgroundColor: "{colors.ink-marigold}"
    textColor: "{colors.ground}"
  input-field:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.text-hi}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "11px 14px"
  onchain-fact:
    backgroundColor: "{colors.surface-2}"
    textColor: "{colors.text-mid}"
    typography: "{typography.mono}"
    rounded: "{rounded.xs}"
    padding: "4px 8px"
  verdict-mark-genuine:
    backgroundColor: "{colors.teal-verified}"
    textColor: "{colors.ground}"
    rounded: "{rounded.full}"
    size: "56px"
  verdict-mark-flagged:
    backgroundColor: "{colors.ink-coral}"
    textColor: "{colors.ground}"
    rounded: "{rounded.full}"
    size: "56px"
---

# Design System: Substrata Sound Works

## 1. Overview

**Creative North Star: "An after-hours New Orleans record shop where a riso-printed reissue jacket tells you, in its own ink, that it is genuine."**

This is a record label that happens to have solved counterfeiting, never a crypto product wearing a record-label costume. The whole system is built so that if you cropped the logo, nobody would guess web3. The ground is warm and deep, the black-brown of worn jacket cardboard and vinyl (espresso shading into oxblood), carrying visible paper grain. On it, a disciplined two-color risograph palette does real work: a hot marigold and a warm coral-red, printed with the slight misregistration and halftone of an actual riso pass, their overlap a deepened oxblood-orange that is the brand's signature. A muted teal is the rare third color and it is semantic only: teal means genuine. The mood is saturated, warm, and a little loud, the opposite of a calm monochrome and the opposite of a cold terminal.

The system runs on three strategic principles. The object speaks first: every surface leads with the record as a physical, owned thing (the sleeve, the foil-numbered obi, the numbered variant), and the technology is plumbing behind it. Plain truth over crypto theater: nothing claims more than it can prove, so every "genuine" has an honest artifact behind it (a numbered match, a rarity table whose counts sum to the run, a copyable on-chain fact), never a badge without a referent. And a non-crypto person is never made to feel financial: a shop owner taps a sleeve and gets a plain answer in about two seconds with no wallet and no jargon, and the label owner operates the whole machine with no code. Where a choice exists, the system favors the surface that makes the artist's royalty cut legible, because routing resale value back to musicians is the reason this exists.

Two stocks, one brand. The canonical default is the warm-dim espresso/oxblood ground (Home, Catalog, Pressing, Drop, Verify, Collector, About). A warm-paper light counterpart, unbleached newsprint with the same two inks and the same teal printed onto it, appears only where legibility under shop-light demands it: the data canvas inside the admin (royalty ledgers, the verification log, allowlist rosters) and any inverted printed-insert block. The shift between dim and paper is a shift of stock, not a different brand, and it is decided by legibility, never by novelty. There is no global theme toggle. Because two stocks exist, imagery (the generative covers, grain, halftone, foil and obi motifs) must read correctly on both; a light texture stranded on a dark panel, or the reverse, is a defect.

This system explicitly rejects: crypto-neon-on-black (no glowing cyan or magenta, no iridescent gradient, no particle or grid background, no glowing-grid floor, no faint-purple aura, no 3D rendered coin); the Linear, Vercel, and Stripe dark startup look (no charcoal-to-violet, no frosted glassmorphism, no big-gradient-number-plus-three-stat-cards hero); clinical white SaaS and fintech dashboards (no Stripe Dashboard, Mercury, Ramp, Notion-blank-white, or default-shadcn-on-white admin); memecoin and NFT-hype energy (no countdown-to-drop theater, no "gm" or "wen," no rocket emojis or mascots, no Discord-invite-as-utility); generative-art-generator soup (no Hashlips grid, no 10k-PFP contact sheet, no swapped-hat squares); a Webflow agency template (no icon-heading-blurb cards marching down the page, no studio fist-bump stock); a calm-light document or ledger or certificate site (this brand is chromatic and poster-loud, not a quiet monochrome); a music-streaming UI (no Spotify green-on-black, no SoundCloud waveform chrome); and Y2K maximalist-brutalist riso pastiche (the riso here is a grown-up reissue jacket, not a clashing-neon zine).

**Key Characteristics:**
- Warm-dim espresso/oxblood ground with visible paper grain, never neutral black, never space-black.
- A disciplined two-color riso overprint (marigold primary, coral secondary) whose overlap and slight misregistration are the signature, used sparingly at signature moments.
- Teal is semantic and rare: teal anywhere means authenticated/genuine.
- Softly squared album-jacket corners (3px to 12px), full-round reserved for literally circular objects only.
- Characterful poster display, sturdy editorial body, monospace scoped strictly to on-chain data.
- Two densities by surface: generous and graphic where the music lives, packed and tabular where the data lives.
- Weighty, mechanical, turntable-physics motion; the verification reveal is the signature gesture.

## 2. Colors: The Riso Two-Color Overprint

A saturated, warm, two-ink risograph system printed over an espresso-oxblood ground, with a single semantic teal held in reserve. Color is committed and chromatic; it carries the brand, and it never hedges toward a neutral or tips toward neon.

The mapping rule every surface honors: marigold is primary and brand warmth; coral is secondary and danger; teal is verified only; espresso/oxblood is ground; paper is the warm light surface. No blues, no greens other than the one teal, no purple, ever.

### Primary
- **Marigold Ink** (`#F0A52B`, `oklch(0.78 0.165 78)`): the primary ink and the dominant brand warmth. Primary buttons and CTAs, the key headline's overprint pass, the Home wordmark, selected filter chips, active and focused affordances, and the warm/calm read of the already-claimed verify state. As a large display fill on the dim ground it clears AA (7.58:1); as running text it is forbidden (it fails AA at body size), so marigold is for fills, large display, and accents, never paragraph text.
- **Marigold Dim** (`#D99A3E`, `oklch(0.70 0.09 80)`): the pending/in-progress state. An airdrop sending, metadata building, or a marketplace render-check running all read as dimmed marigold, then resolve to teal (pass) or coral (fail). Visually distinct from the disabled treatment, which loses the ink entirely.

### Secondary
- **Coral Ink** (`#E5563D`, `oklch(0.64 0.19 32)`): the secondary ink (the obi-strip red and the second color in the overprint) and, by deliberate double duty, the danger semantic. It carries flagged/cannot-verify verdicts, destructive confirmations, and validation errors. A bootleg is the enemy, so the label's own red is the alarm; context disambiguates. As a large fill it works on the dim ground (4.29:1, AA for large/bold); as running text it is forbidden.

### Tertiary
- **Verified Teal** (`#5FA39A`, `oklch(0.68 0.085 190)`): semantic only and the single exception to the no-other-greens rule. Teal anywhere on the platform means authenticated/genuine. The stamped verdict mark on a genuine verify result, the pass state on metadata status and the OpenSea/Magic Eden render-check, the scarce teal overprint pass on the rarest generative covers. It is rare and earns every appearance; it is never decorative.
- **Overprint Orange** (`#C7592A`, `oklch(0.55 0.16 45)`): the overlap color where marigold prints over coral, the riso signature. Rendered as an actual multiply/overprint blend where the two inks cross, with a 1px to 2px misregistration offset used intentionally and sparingly at signature moments (the verification reveal, the Home wordmark, pressing-cover frames), and as the primary-button hover. Never applied globally to body text.

### Neutral
- **Espresso Ground** (`#2B211B`, `oklch(0.21 0.035 42)`): the page background, the deepest jacket-cardboard/vinyl black-brown. Also the dark label color set on marigold and coral fills (espresso-on-marigold is 7.58:1).
- **Oxblood Ground** (`#3D2622`, `oklch(0.27 0.06 30)`): a warmer deep red-brown for large feature panels and the Home hero ground, so "dark" reads as worn red cardboard, not space-black.
- **Surface One** (`#43352B`, `oklch(0.30 0.045 45)`): raised cards and jacket frames.
- **Surface Two** (`#4D3D31`, `oklch(0.345 0.045 48)`): raised-higher elements (modals, popovers, admin rows, the on-chain-fact pill).
- **Paper Stock** (`#EDE3CF`, `oklch(0.92 0.025 78)`): the warm unbleached newsprint/manila that riso prints onto, the light counterpart for admin data canvases and printed-insert blocks. Never `#FFFFFF`.
- **Text High** (`#F2E9D8`, `oklch(0.94 0.02 80)`): primary text and every verdict word on the dim ground (8.6:1 to 13:1, clears AAA on all dim surfaces).
- **Text Mid** (`#C8BBA6`, `oklch(0.78 0.02 75)`): secondary text and labels on the dim ground (5.5:1 to 8.3:1, AA throughout).
- **Text Low** (`#9A8E7C`, `oklch(0.62 0.018 70)`): tertiary captions and metadata labels. Clears AA on ground and oxblood; on the raised surfaces it is only safe at large or label sizes, otherwise step up to Text Mid.
- **Text On Paper** (`#2B211B`): body text on the paper stock (the espresso ground color, 12.3:1), never pure black. **Text On Paper Mid** (`#5A4A3A`) for secondary text on paper.
- **Hairline** (`#5E4C3D` on dim, `#C9BBA0` on paper): the only border weight in the data surfaces, an ink rule rather than a heavy box or zebra grey.

### Named Rules
**The Teal-Means-Genuine Rule.** Teal appears for exactly one reason: authenticated/genuine. A pass anywhere on the platform (a verify verdict, a metadata check, a marketplace render-check) is teal; nothing else is ever teal. If teal is being used because it "looks nice," remove it.

**The Inks-Are-Not-Text Rule.** Marigold, coral, and overprint are for fills, large display, and accents. Running text and UI body copy use the warm Text tokens. A paragraph set in marigold or a verdict sentence set in coral is a defect: those inks fail AA at body size on the dim ground, and color is never the sole carrier of meaning.

**The Misregistration Rule.** The 1px to 2px overprint offset is a signature, not a texture. It appears at named moments (the verification reveal, the Home wordmark, cover frames) and never on body text, never globally, never as decoration that would make a number or a word harder to read.

## 3. Typography

**Display Font:** Big Shoulders Display (with Arial Narrow, sans-serif fallback)
**Body Font:** Spectral (with Georgia, Times New Roman, serif fallback)
**Label/Mono Font:** Spline Sans Mono (with ui-monospace, SFMono-Regular, monospace fallback), scoped strictly to on-chain data

**Character:** The three brand-voice words were letterpressed, inked, and hand-set. Big Shoulders Display is the letterpressed face: a tall, condensed, high-ink-presence poster grotesque built for industrial signage, it reads like a gig-poster or reissue-jacket headline that was physically pressed into stock, with the weight and authority that demands. It is not a thin geometric and not a high-contrast didone. Spectral is the inked face: a sturdy screen-first editorial serif with real personality in the letterforms and the stamina for long reading, it reads like ink printed on warm paper, warm rather than clinical. Spline Sans Mono is the data instrument: a warm humanist monospace with rounded terminals, it carries the hand-set precision of a compositor's tray applied only to the chain's strings, never to the label's voice. (None of the three is on the reflex-reject list: the reflex picks for this brief were Playfair Display, Fraunces, and Cormorant for display, Lora and Newsreader for body, and IBM Plex Mono or Space Mono for the data face, and every one of those was rejected as a training-data default.)

### Hierarchy
- **Display** (Big Shoulders Display, 800, `clamp(2.75rem, 7vw, 6.5rem)`, line-height 0.92): the poster voice. Home hero, pressing titles, verify verdict headlines. Hand-set means it is allowed to be genuinely large; do not be timid with it.
- **Headline** (Big Shoulders Display, 700, `clamp(1.85rem, 3.4vw, 3rem)`, line-height 1.02): section heads and pressing-card titles.
- **Title** (Spectral, 600, `clamp(1.2rem, 1.8vw, 1.5rem)`, line-height 1.25): sub-section titles, card headers, the one big number Naomi cares about at the top of each admin surface (set in Spectral, not mono).
- **Body** (Spectral, 400, `clamp(1rem, 1.05vw, 1.0625rem)`, line-height 1.62): all running text, 62ch to 72ch max measure. On the dim ground use Text High or Text Mid; on paper use Text On Paper. Light type on the dim ground takes the slightly looser line-height it already carries.
- **Label** (Big Shoulders Display, 600, `0.78rem`, letter-spacing 0.14em, uppercase): eyebrow labels, filter chips, table column heads, metadata captions. Short strings only.
- **Mono** (Spline Sans Mono, 500, `0.875rem`): on-chain data only, inside the on-chain-fact component.

### Named Rules
**The Mono-Is-On-Chain-Only Rule.** Monospace is permitted on, and only on, the on-chain primitives: token IDs and ranges, transaction hashes, contract addresses, wallet addresses, IPFS/Arweave URIs (CIDs), and token-standard identifiers (for example ERC-1155) shown as data. These all render through the single on-chain-fact component (monospace, middle-ellipsis truncation, copyable with a mechanical stamp confirmation, linking to the correct explorer or marketplace). Monospace is forbidden everywhere else: not for prices, not for supply or remaining counts, not for dates, not for run sizes, not for rarity percentages, not for body copy, headings, labels, or any UI number. Prices, supply, rarity counts and percentages, and dates are the label's numbers and are set in Spectral with lining/tabular figures for aligned columns. Mono used for body copy is an instant reject.

**The Hand-Set Rule.** The scale is a compositor's tray, not a default ramp: deliberate sizes, a real ratio (about 1.25 and steeper between display steps), and optical spacing. Headlines earn their size; the gap between Display and Body is large on purpose.

**The Caps-Are-Labels Rule.** All-caps is reserved for the Label role (short eyebrows, chips, column heads). Body copy and headlines are never set in all-caps.

## 4. Elevation

Depth is conveyed primarily by tonal layering (espresso ground to oxblood to Surface One to Surface Two), the way stacked record jackets read as depth, reinforced by warm low-spread shadows and an ink hairline rather than heavy boxes. The light is warm and low-key, the glow of a lamp in a dim shop, never a neon bloom and never a cold drop shadow. On the paper stock, elevation is almost flat: a printed insert sits on the page with an ink hairline and at most a faint warm shadow, the way a card sits on a counter. Shadows here are warm-tinted (brown-black, not pure black) and diffuse; a hard small-blur dark shadow would read as a 2014 app and is wrong.

### Shadow Vocabulary
- **Resting Jacket** (`box-shadow: 0 1px 0 rgba(20,14,10,0.4)`): the default seat for cards and rows on the dim ground, a single warm hairline-shadow, barely lifted.
- **Raised Sleeve** (`box-shadow: 0 8px 28px -12px rgba(20,12,8,0.6)`): hover and pulled-forward cards, a warm diffuse lift, no hard edge.
- **Modal Lift** (`box-shadow: 0 24px 64px -20px rgba(15,9,6,0.7)`): centered modals (wallet/auth/network picker, destructive confirms) over a warm scrim of `rgba(20,12,8,0.66)`.
- **Paper Card** (`box-shadow: 0 1px 2px rgba(90,74,58,0.22)`): printed-insert and admin paper cards, a near-flat warm shadow plus the paper hairline border.

### Named Rules
**The Warm-Shadow Rule.** Every shadow is warm-tinted brown-black and diffuse, never pure-black and never small-blur-high-opacity. Depth is mostly tonal layering; shadow is a quiet reinforcement of pulled-forward state, not the primary depth cue.

**The No-Glow Rule.** There is no neon glow, no colored aura, no glassmorphism blur anywhere. A glowing border or a frosted translucent panel is an instant reject (it tips toward the crypto-neon and Linear-startup traps the brand exists to refuse).

## 5. Components

Components feel tactile and structured, like well-made printed objects: soft-square corners, ink fills, hairline rules, weighty mechanical motion. Nothing is glossy, frosted, or floating.

### Buttons
- **Shape:** soft-square, `--r-sm` (5px). Never pill, never knife-sharp.
- **Primary:** marigold fill (`#F0A52B`) with espresso label (`#2B211B`), Label type (uppercase Big Shoulders Display, 0.14em tracking), padding 13px 24px. The espresso-on-marigold pairing is 7.58:1.
- **Secondary:** coral fill (`#E5563D`) with espresso label, same metrics. Used for the obi-red accent action, and reused as the destructive-confirm button (coral is the danger semantic).
- **Ghost:** transparent with a hairline border (`#5E4C3D`) and Text High label; hairline goes marigold on hover.
- **Hover / Focus:** primary deepens to overprint orange (`#C7592A`) with Text High label and a weighty 240ms settle, no upward float and no scale bounce. Focus shows the brand focus ring (below).
- **Disabled:** loses the ink entirely. Surface One background, Text Low label at reduced weight, a low-alpha hairline, opacity no lower than 0.55, `cursor: not-allowed`, `aria-disabled`. A disabled primary must never look like pale marigold (which still reads as a clickable brand color); it becomes warm-grey-on-ground. Pending/loading is the separate dimmed-marigold state.

### Chips
- **Style:** filter chips are transparent with a hairline border and Text Mid Label type, `--r-xs` (3px), padding 5px 10px.
- **State:** selected chips fill marigold with an espresso label. On-chain-fact pills also use `--r-xs` but route through the on-chain-fact component, not the chip style.

### Cards / Containers
- **Corner Style:** `--r-md` (8px), the default sleeve corner. Large feature panels and the Home hero jacket use `--r-lg` (12px).
- **Background:** Surface One (`#43352B`) on the dim ground; Paper Stock (`#EDE3CF`) for printed-insert and admin paper cards.
- **Shadow Strategy:** Resting Jacket at rest, Raised Sleeve on hover (see Elevation). Paper cards use Paper Card.
- **Border:** an ink hairline (`#5E4C3D` on dim, `#C9BBA0` on paper) where a rule is needed; never a heavy box, never zebra grey.
- **Internal Padding:** 20px on public cards (generous); 10px to 12px row rhythm in admin tables (packed-but-comfortable).

### Inputs / Fields
- **Style:** espresso-ground fill (recessed below the card surface), Text High value, hairline border, `--r-sm` (5px), padding 11px 14px, Spectral body type.
- **Focus:** the border shifts to marigold and the brand focus ring appears; no glow.
- **Error / Disabled:** error border and message in coral (the danger semantic), with an explicit in-voice message ("a vending machine that pays the band" register, never Solidity). Disabled follows the button-disabled treatment (warm-grey, ink removed).

### Navigation
- Big Shoulders Display Label type, uppercase, 0.14em tracking, Text Mid at rest and Text High on hover/active, with a 2px marigold underline rule on the active item (the overprint registration mark, not a pill background). The admin shell stays warm-dim for continuity even where its data canvas is paper. Mobile collapses to a sheet, never a clipped popover. A skip-to-content link leads every page.

### On-Chain Fact (signature component)
The single reusable treatment for on-chain data. Surface Two pill, Spline Sans Mono at Text Mid, `--r-xs` (3px), the value truncated with a middle ellipsis (for example `0x6B17...A0c2`), a copy affordance that fires a small mechanical stamp confirmation, and a link to the correct explorer or marketplace. This is the only place monospace appears. It must read as a precise data instrument, never as the brand's voice.

### Verify Verdict (signature component)
The three honest states, each distinguished by an explicit word, a distinct mark, and a distinct layout, so color is reinforcement and never the sole signal. Genuine: warm and settled, the verdict word ("Genuine. Pressing 044 of 300.") in Text High Display (AAA), a teal stamped circular mark printing last, the cover developing in via the riso second pass and the tonearm-drop plus platter-spin-up motion. Already-claimed: calm and neutral, leaning dimmed-marigold and never coral, the same Display verdict word, the cover and public provenance shown but the owner's private data withheld, a distinct layout so it never blurs with genuine-unclaimed. Flagged: honest and unambiguous but un-frightening, the verdict word "We cannot verify this as a genuine Substrata pressing." in Text High Display (AAA) with a distinct broken/halted mark and coral reinforcement, and the platter pointedly does not spin up (the withheld motion is the signal). It says "cannot verify," never "FAKE," and never accuses the holder.

## 6. Do's and Don'ts

### Do:
- **Do** lead every surface with the record as a physical, owned object (the sleeve, the foil-numbered obi, the numbered variant); keep the blockchain as quiet plumbing behind it. If a decision makes the chain louder than the music, it is wrong.
- **Do** back every "genuine" with an honest artifact: a numbered match, a rarity table whose counts sum to the run, a copyable on-chain fact. No score without a breakdown, no badge without a referent.
- **Do** keep the ground warm: espresso (`#2B211B`) and oxblood (`#3D2622`) with visible paper grain, so dark reads as worn jacket cardboard and vinyl.
- **Do** use teal (`#5FA39A`) for one meaning only: authenticated/genuine. A pass anywhere on the platform is teal.
- **Do** set verdict words and any safety-critical text in Text High (`#F2E9D8`) to clear AAA (7:1), and reinforce the verdict with an explicit word, a distinct mark, and a distinct layout, never color alone.
- **Do** confine monospace (Spline Sans Mono) to on-chain data inside the on-chain-fact component; set prices, supply, rarity percentages, and dates in Spectral with tabular figures.
- **Do** keep the admin warm: a paper-stock data canvas with ink hairline rules, comfortable-dense rows, and the one number Naomi cares about surfaced large in Spectral at the top of each surface, in plain language ("everyone who bought the Soul Brothers reissue," not raw address lists).
- **Do** make motion weighty and mechanical (turntable physics): ease-out exponential durations and easings, a deliberate settle, roughly 220ms to 420ms for component transitions and a longer orchestrated beat for the Home load and the verification reveal. Honor `prefers-reduced-motion` fully (instant state with at most a 120ms opacity settle).
- **Do** render generative covers as art-directed riso sleeve treatments (concentric grooves, run-out spiral, halftone ghost, obi band, center-label disc), palette-disciplined within the two-ink-plus-rare-teal system, theme-aware on both stocks.

### Don't:
- **Don't** make any crypto-neon move: no glowing cyan or magenta, no iridescent or holographic gradient, no particle field, no grid background, no glowing-grid floor, no faint-purple aura, no 3D rendered coin. This is the primary trap and an instant send-back.
- **Don't** reach for the Linear/Vercel/Stripe dark startup look: no charcoal-to-violet, no frosted glassmorphism panel, no faint-purple aura, no big-gradient-number-plus-three-stat-cards hero.
- **Don't** build a clinical white SaaS or fintech dashboard: no Stripe Dashboard, Mercury, Ramp, Notion-blank-white, Material/Carbon, or default-shadcn-on-white admin. Warmth and grain over clinical white, even in the admin. Never `#FFFFFF`.
- **Don't** ship memecoin or hype energy: no countdown-to-drop adrenaline, no "gm" or "wen," no rocket emojis, no mascots, no Discord-invite-as-utility.
- **Don't** let the generative covers become PFP-generator soup: no wall of identical squares with swapped traits, no random-color soup, no Hashlips-grid contact sheet.
- **Don't** use a reflex-list face as the workhorse (no Inter, DM Sans, Space Grotesk, Plus Jakarta Sans, Fraunces, Playfair Display, Cormorant, Syne, IBM Plex anything, Outfit, Instrument, Newsreader, Lora), and never set body copy in monospace.
- **Don't** drift to the calm-light document/ledger/certificate look (bone/oatmeal paper, single-vermilion-ink monochrome, sharp corners, serif-only, ledger hairlines as the whole voice): this brand is chromatic, warm-dim, and poster-loud.
- **Don't** borrow music-streaming chrome (Spotify green-on-black, Apple Music, SoundCloud waveform) or Y2K maximalist-brutalist riso pastiche (clashing-neon zine chaos, sticker-bomb, ransom-note overload). The riso here is a disciplined, grown-up reissue jacket.
- **Don't** set a "verified/genuine" claim with no honest artifact behind it: a checkmark that resolves to nothing, a rarity "score" with no breakdown table, or addresses and token IDs that are not monospace and copyable.
- **Don't** put a colored block or a broken image where a real cover or photograph belongs, march identical icon-heading-blurb cards down a page, or stuff a paragraph of prose into a card.
- **Don't** communicate disabled with a faded brand ink (pale marigold still reads as clickable); strip the ink to a warm-grey-on-ground treatment instead.
- **Don't** use full-round corners (`9999px`) on anything that is not literally circular (the record/label disc, avatars, the spinning platter); buttons and pills are soft-square.
- **Don't** use an em dash anywhere.
