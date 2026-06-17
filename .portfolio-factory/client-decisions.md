# Client decisions log

This file is the Client agent's memory across spawns. Read it first, append rulings before returning, stay consistent.

---

## 2026-06-14 — invent: Substrata (web3, NFT-utility / phygital)

**Project:** Substrata. An independent New Orleans vinyl pressing house and reissue label whose limited pressings are being counterfeited; the agency built their operable phygital-NFT platform: a generative cover-art collection (one numbered digital twin per physical copy), NFC/QR phygital authentication, and a non-technical admin panel for collections, allowlists/airdrops, royalty splits (resale value routed back to licensed artists/estates), and a verification log.

**One-line concept:** Tap a record sleeve to prove it is genuine and unlock its digital certificate and perks, while the label runs the whole thing without code and pays resale royalties back to the artists.

**Slug suggestion:** `substrata`

**Routes (the surface list that drives the pipeline):**
- `/` Home
- `/pressings` Catalog (collection index)
- `/pressings/[slug]` Pressing (detail: generative cover gallery, rarity sheet, metadata, mint/claim entry, provenance)
- `/drop/[slug]` Mint and claim (the dApp: connect, allowlist, supply/price, mint or claim)
- `/verify` + `/verify/[tag]` Phygital verification (no wallet; three states: genuine / already-claimed / flagged)
- `/collector` My pressings (owned editions, perks, transfer/list)
- `/admin` Admin hub, plus `/admin/collections`, `/admin/allowlists`, `/admin/royalties`, `/admin/verifications`
- `/about` Label story + how authentication works

### Aesthetic combination chosen (so a future sibling deliberately differs)
Warm-dim, chromatic, **risograph two-color overprint** over an espresso/oxblood warm-dark ground with paper grain. Primary marigold/amber + secondary warm coral-red, rare muted teal for verification-positive. Softly squared album-jacket corners (not sharp, not pill). Characterful display/poster face leading + sturdy editorial body + mono scoped strictly to on-chain data. Editorial/music-poster asymmetric layout on public surfaces, warm tabular structure (never clinical SaaS) in admin. Mechanical/analog "turntable" motion, signature = the verification reveal (tonearm-drop + riso second-color pass). Imagery = the live generative covers (SVG/canvas), riso grain, halftone, foil/obi motifs; stock only for genuine warm human/shop moments.

**One-line:** warm-dim riso-overprint record-label, marigold + coral on oxblood, soft-square corners, poster display + mono-for-data, analog/mechanical motion. NOT neon-on-black, NOT glassmorphism, NOT a calm-light ledger/certificate.

### Differ-from notes for future siblings
- A prior/parallel brief named **Cinnabar** (smart-contract studio) used: calm LIGHT theme, warm bone/oatmeal paper, near-monochrome with a single vermilion ink accent, SHARP corners, serif workhorse, ledger hairlines. Substrata was deliberately built as its opposite (warm-DARK, chromatic two-color, soft-square, poster display). A future web3 sibling must differ from BOTH: do not reach for warm-dark-riso (Substrata) and do not reach for light-bone-paper-vermilion-ledger (Cinnabar). Find a third committed direction via the scene test.

---

### Visual vision (seeded from BRIEF.md, the anchor)

I want this to feel like a beloved independent record label that happens to have solved counterfeiting, an after-hours record shop and a riso-printed sleeve, not a crypto product. Chosen on each axis to be hard to guess "web3" from a cropped screenshot, and deliberately different from anything ledger-like or certificate-like:

- **Corner radius: softly squared, album-jacket corners.** Small consistent radii, the gentle corner of a record sleeve and an obi strip. Not pill, not knife-sharp.
- **Color: warm, dim, chromatic, riso-overprint.** Ground is warm and deep, worn jacket cardboard and the black of vinyl, an espresso-oxblood-brown rather than true neutral black, with paper grain. On it a disciplined two-color risograph palette doing real work: hot marigold/amber primary + warm coral-red secondary, with slight misregistration and halftone where it earns it. Muted teal/sea-green allowed as a rare third for verification-positive. Saturated, warm, a little loud. Not neon, not iridescent, not green-on-black terminal.
- **Theme: warm-dim by the scene, not by reflex.** The scene is a dim record shop and a turntable at night; warm low-key surface with glowing-warm (not glowing-neon) accents. Committed warm-dark justified by object and room, must never tip into crypto-space-black. If anywhere goes lighter it is the admin's dense tables for shop-light legibility, decided by legibility alone.
- **Type: a characterful display face leading, doing real poster-sized work** (reissue-sleeve / gig-poster lettering, warm, a little vintage, condensed or high-contrast as the design decides); a sturdy editorial body with personality; monospace scoped strictly to on-chain data (addresses, token ids, hashes, URIs). Mono is the data instrument, never the brand's voice. Design process picks faces off a real catalog, avoiding the reflex list (no Inter, DM Sans, Space Grotesk, Plus Jakarta, Syne, IBM Plex anything, Outfit, Instrument, and friends).
- **Layout: editorial and music-poster, with print structure.** Asymmetric confident compositions on public surfaces, big sleeve imagery, overprinted type, the sense of a printed object. Admin and rarity/verification surfaces get real structure and tabular alignment but stay warm, never clinical SaaS. Density high where data lives, generous and graphic where the music lives.
- **Imagery: the sleeve art and the generative covers are the imagery.** Lead on the live generative cover system (SVG/canvas), riso-grain textures, halftone, foil and obi motifs in SVG, big record-as-object compositions. Real stock photography only for genuine human or shop moments (crew, a record-shop counter for verify, vinyl-as-object detail), warm and real, never stock-studio-fist-bump. No iridescent renders, no 3D crypto coins.
- **Motion: mechanical and analog, like a turntable.** Signature gesture is the verification reveal, the tap resolves and the result settles with the measured mechanical feel of a tonearm dropping and a label spinning up, the cover variant developing in like a riso pass laying down a second color. Restrained orchestrated page-load on Home. No parallax drift, no float, no neon pulse.

I care most about: generative covers reading as genuine art-directed sleeves (not PFP noise); the verification flow feeling instant, plain, and trustworthy for a non-crypto person; the warm riso palette staying disciplined and never tipping neon; the whole thing reading as a record label rather than a crypto app. Open on: exact display/body faces, the precise marigold and coral, whether admin goes lighter, the specific generative trait set and data-viz forms, and the exact grain/halftone treatment, as long as none of it drifts toward any anti-reference.

### Reject on sight (the hard floor)

- **Any crypto-neon move:** glowing cyan/magenta or iridescent gradient, particle or grid background, glassmorphism panel, glowing-grid floor, faint-purple aura, or a 3D rendered coin. Instant send-back, this is the trap.
- **Generative covers that look like PFP-generator noise:** a wall of identical squares with swapped traits, random-color soup, or clearly Hashlips-grid output rather than an art-directed sleeve treatment.
- **A "verified / genuine" claim with no honest artifact behind it:** a checkmark that resolves to nothing, a rarity "score" with no breakdown table, or addresses/token ids that are not monospace and copyable.
- **Memecoin or hype energy:** countdown-to-drop adrenaline, "gm"/"wen," rocket emojis, mascots, or "utility" that turns out to be a Discord invite.
- **Inter, DM Sans, Space Grotesk, or any reflex-list face as the workhorse**, mono used for body copy, or a clinical Stripe-clean white SaaS admin with no warmth.
- **A colored block or broken image where a real cover or photograph belongs**, identical icon-heading-blurb cards marching down a page, or a paragraph of prose stuffed into a card.
- **An em dash anywhere.**

---

## Discovery interrogation (Phase 2) — 2026-06-14

These are durable rulings. Discovery facilitators and shape-runners: treat every answer below as decided. Do not re-ask. Do not soften toward the web3 category reflex. If something here under-specifies an edge case, resolve it in the direction of "a beloved independent record label that solved counterfeiting," never toward "a crypto app."

### 1. Brand-voice: the 3 physical/tactile words (literal input to font selection)

**letterpressed, inked, hand-set.**

These are tactile, not marketing adjectives, and they map straight to type:
- **letterpressed** — the display face should feel impressed into stock: high ink presence, a little weight, the authority of a gig-poster or reissue-jacket headline that was physically pressed, not rendered. Reach for a characterful display/poster face with real ink on the page (a warm grotesque-display or a condensed wood-type-adjacent poster face), not a thin geometric.
- **inked** — the body face should read like it was printed with ink on warm paper: sturdy, slightly ink-trapped or humanist, comfortable at long lengths, with personality in the letterforms (a workhorse with character, not a neutral UI sans). Warm, not clinical.
- **hand-set** — the whole type system should feel composed by a person who cares: deliberate sizes, real hierarchy, optical spacing, the sense of a compositor's tray rather than a default scale. This governs rhythm and the willingness to let headlines be genuinely large.

Hard constraint reaffirmed: the chosen faces must avoid the reflex-reject list (no Inter, DM Sans, Space Grotesk, Plus Jakarta Sans, Fraunces, Playfair, Cormorant, Syne, IBM Plex anything, Outfit, Instrument Sans/Serif, Newsreader, or near-clones). impeccable picks the actual faces off a real catalog from these three words. Display does real poster-sized work; body has warmth and stamina; mono is a separate instrument scoped per item 9d.

### 2. Color strategy + palette commitments (the riso two-color overprint system, pinned)

Strategy: a disciplined **two-color risograph overprint** laid over a **warm-dim espresso/oxblood ground with paper grain**. Two inks do the real work (a marigold/amber primary and a warm coral-red secondary); their overlap and slight misregistration is the signature, not decoration. A muted teal is the rare third and it is **semantic only**. This is saturated, warm, and a little loud. It is explicitly not neon, not iridescent, not green-on-black.

Pin these as the committed token starting points. Values are OKLCH with a hex companion; impeccable may nudge lightness/chroma by small amounts to hit the contrast floor in item 8, but must hold the hue and the warmth. Do not substitute hues.

**Ground / surface (warm-dim, espresso-oxblood, never neutral black):**
- `--ground` espresso base: `oklch(0.21 0.035 42)` ~ `#2B211B` — the deepest jacket-cardboard/vinyl black-brown. Page background.
- `--ground-oxblood` oxblood raise: `oklch(0.27 0.06 30)` ~ `#3D2622` — warmer deep red-brown for large feature panels and the Home hero ground, so "dark" reads as worn red cardboard, not space-black.
- `--surface-1` raised card/jacket: `oklch(0.30 0.045 45)` ~ `#43352B`.
- `--surface-2` raised-higher (modals, popovers, admin rows): `oklch(0.345 0.045 48)` ~ `#4D3D31`.
- `--paper` the stock that riso prints ON for inverted/light blocks and many admin data surfaces: a warm unbleached newsprint/manila, `oklch(0.92 0.025 78)` ~ `#EDE3CF`. This is the warm light counterpart (see item 3). Never `#FFFFFF`.
- `--grain` paper-grain/halftone texture overlay: low-opacity warm noise + halftone, applied as texture over ground and paper; must be *visible*, not buried at 2% (fidelity floor).

**The two overprint inks (the system):**
- `--ink-marigold` PRIMARY ink (marigold/amber): `oklch(0.78 0.165 78)` ~ `#F0A52B`. Primary actions, key headlines' overprint pass, the dominant brand warmth.
- `--ink-coral` SECONDARY ink (warm coral-red): `oklch(0.64 0.19 32)` ~ `#E5563D`. Secondary accent, the second color in the overprint, the obi-strip red.
- `--ink-overprint` the OVERLAP color where marigold prints over coral (the riso signature): a deepened oxblood-orange `oklch(0.55 0.16 45)` ~ `#C7592A`-ish; render it as actual multiply/overprint blend where the two inks cross, with a 1–2px misregistration offset used *intentionally and sparingly* (signature moments: the verification reveal, the Home wordmark, pressing-cover frames), NOT globally on body text.

**Semantic colors (these carry meaning — state it plainly):**
- **verified / genuine = `--teal-verified`**, the muted teal/sea-green, the ONLY place teal appears: `oklch(0.68 0.085 190)` ~ `#5FA39A`. Teal anywhere on the site means "authenticated/genuine." It is rare and earns its appearance. Do not use teal decoratively.
- **flagged / cannot-verify / destructive = `--ink-coral`** (the coral-red above), reused as the warning/negative semantic. Counterfeit-flagged states, destructive confirms, validation errors. Coral does double duty as brand-secondary AND danger; context disambiguates, and that is intentional (a bootleg is the enemy, the label's own red is the alarm).
- **already-claimed / neutral-info = `--ink-marigold` at lower emphasis** plus muted text; claimed is genuine-but-owned, so it leans warm/amber and calm, NOT red. See item 9b.
- **pending / in-progress (admin: airdrop sending, metadata building, marketplace check running) = a dimmed marigold** `oklch(0.7 0.09 80)`; resolves to teal (pass) or coral (fail).

**Text tokens (on the warm-dim ground):**
- `--text-hi` primary text on ground: warm near-paper `oklch(0.94 0.02 80)` ~ `#F2E9D8`.
- `--text-mid` secondary text: `oklch(0.78 0.02 75)` ~ `#C8BBA6`.
- `--text-low` tertiary/captions/metadata labels: `oklch(0.62 0.018 70)` ~ `#9A8E7C` (must still clear AA at the size used; if not, step up).
- On `--paper` (light blocks/admin): `--text-on-paper` = the espresso ground color `#2B211B` for body; never pure black.

Mapping rule the runners must honor: marigold = primary/brand warmth; coral = secondary + danger; teal = verified ONLY; espresso/oxblood = ground; paper = warm light surface. No blues, no greens other than the one teal, no purple, ever.

### 3. Theme commitment (decided by the scene-sentence test): WARM-DIM PRIMARY, with a WARM-PAPER LIGHT COUNTERPART that exists only where legibility demands it. Effectively "both," but not a vanity toggle.

Scene-sentence test, run honestly: *"It is a Saturday afternoon in a dim New Orleans record shop, dust in the warm light, and a collector pulls a heavyweight pressing off the rack and taps the sleeve."* The room is dim and warm. So the **primary, default, canonical theme is the warm-dim espresso/oxblood ground** — Home, Catalog, Pressing, Drop, Verify, Collector, About all live here. This is a committed warm-dark, justified by object and room, and it must never tip into crypto-space-black (reaffirmed reject).

But a second sentence is also true: *"Later, in the back office under a fluorescent tube, Naomi reconciles royalties and scans the verification log for a cluster of fakes."* That surface needs sustained reading of dense numbers under bright shop/office light. So there is a **warm-paper light counterpart**, used deliberately for the data-dense interior of the admin (royalty ledgers, verification log tables, allowlist rosters) and for any inverted "printed insert" blocks on public pages.

The light counterpart is NOT clinical white SaaS (that is on the reject list). It is **riso-on-newsprint**: the `--paper` warm manila ground (`#EDE3CF`), espresso text, the SAME two inks (marigold/coral) and the SAME teal-verified semantic printed onto paper, visible grain/halftone, soft-square jacket corners. It should look like a printed royalty statement or a shop ledger card, ink on warm stock, not a Stripe dashboard. The shift between dim and paper is a shift of *stock*, not a different brand.

Decision summary: **both, scene-justified.** Dim = the default world. Paper = the back-office/printed-insert stock. No global novelty toggle. The admin SHELL (nav, hub, headers) stays warm-dim for continuity; the data CANVAS inside admin data surfaces is paper for legibility. This is the only lightness, and it is decided by legibility, exactly as the brief allows.

Imagery consequence (call this out for shape-runners and the image plan): because two stocks exist, **generative covers, grain, halftone, foil/obi motifs, and any photographic asset need to read correctly on BOTH the espresso ground and the paper ground.** Generative tiles are SVG/canvas and theme-aware (they recolor per stock); any raster/photographic asset that appears on paper surfaces needs a treatment that does not look like a light texture stranded on dark (or vice versa). A light texture sitting on charcoal is a defect (fidelity floor). Where a photo would only have a dark variant, keep it on dim surfaces only.

### 4. Corner-radius scale + density

**Softly squared, album-jacket corners. Committed.** A record sleeve and an obi strip have a gentle, small, consistent radius — not pill, not knife-sharp. Letterpress/record-shop leans tactile-but-structured, so: small radii everywhere, uniform, like a stack of jackets.

Radius scale (pin as tokens):
- `--r-xs` 3px — chips, tags, inline on-chain-fact pills, small controls.
- `--r-sm` 5px — buttons, inputs, table-row affordances.
- `--r-md` 8px — cards, jacket frames, modal corners, admin panels. The default "sleeve corner."
- `--r-lg` 12px — large feature panels / the Home hero jacket and big cover frames only.
- Full-round (`9999px`) is reserved for genuinely circular objects ONLY: the record/label disc motif, avatars, and the spinning-platter element. Never for buttons or pills-as-style.

Density: **two densities, by surface, matching the two stocks.**
- Public surfaces (Home, Catalog, Pressing, Drop, Verify, Collector, About): **generous and graphic.** Big sleeve imagery, large hand-set headlines, real whitespace, poster breathing room. Airy where the music lives.
- Admin data surfaces and the rarity sheet: **packed and tabular** — comfortable-dense rows (not cramped), strong column alignment, the structure of a printed ledger. Dense where the data lives. Still warm (paper stock, ink rules as hairlines), never clinical SaaS grid.

Spacing system: 4px base unit, an 8px rhythm for component padding, generous 64–96px+ section breaks on public pages, tight 8–12px row rhythm in tables.

### 5. Motion feel

**Weighty and mechanical — the physics of a turntable, not the bounce of a web app.** Decided.

In words: motion has *mass and analog inertia*. Things settle the way a tonearm lowers onto a record and a platter spins up to 33⅓ and holds — a brief eased acceleration, then a confident settle, no rubber-band overshoot, no floaty drift. Easing is mechanical (custom cubic-bezier with a slight slow-in/slow-out, weighted toward a deliberate settle), durations on the slower-but-crisp side (≈220–420ms for component transitions, a longer orchestrated beat for the Home page-load and the verification reveal).

The signature gesture (seeds the motion plan): **the verification reveal.** On `/verify/[tag]` resolving, the result *develops in* like a riso pass — the cover and verdict settle with the tonearm-drop weight, then the second ink color (marigold over the coral base, with the intentional misregistration of item 2) lays down in a single measured pass to confirm. Genuine = the teal verified mark prints last and settles; flagged = the coral alarm prints and the platter does NOT spin up (motion withholds, signaling "stopped"). The reveal should feel like the record itself told you it was real.

Supporting motion: a restrained, orchestrated page-load on Home (elements settle in sequence with weight, once, not a cascade of fades); a subtle continuous slow rotation only on the literal record/label disc motif; copy-to-clipboard on on-chain facts gets a small mechanical "stamp" confirmation. Explicitly banned (reaffirmed): parallax drift, floating/levitating cards, neon pulse, spring bounce, infinite shimmer. `prefers-reduced-motion` collapses all of this to instant state changes with at most a fast opacity settle (see item 8).

### 6. Anti-references — confirmed and expanded into concrete "must not resemble" named things

Carrying forward all brief/seed anti-refs and making them concrete and named. The build must not resemble any of these:

- **NOT crypto-neon-on-black** — must not resemble: a generic Solana/“degen” mint page, a cyberpunk HUD, Tron/Blade-Runner glow, Synthwave grids, an Axie/PFP launch page, a glowing-grid floor, anything with a 3D rendered coin or token. THE primary trap.
- **NOT the Linear/Vercel/Stripe dark startup look** — must not resemble: Linear's charcoal-to-violet, Vercel's black-and-white geometric minimalism, a frosted glassmorphism panel, a faint-purple aura, the "big gradient number + three stat cards" hero.
- **NOT clinical white SaaS / fintech dashboard** — must not resemble: Stripe Dashboard, Mercury, Ramp, Notion-blank-white, a Material/Carbon enterprise admin, a default shadcn-on-white build. (Directly governs item 9c.)
- **NOT memecoin/NFT-hype** — must not resemble: a Bored Ape / pudgy-PFP mint site, OpenSea's own chrome, a "gm/wen/🚀" countdown-drop page, a Discord-invite-as-utility landing.
- **NOT generative-art-generator soup** — must not resemble: Hashlips grid output, a 10k-PFP contact sheet, Art Blocks' default gallery chrome, random-color-trait soup, a wall of identical squares with swapped hats. (Governs item 9a.)
- **NOT a Webflow/agency template** — must not resemble: a Cardstack/templated marketing site, icon-heading-blurb cards marching down the page, stock musicians fist-bumping in a studio, Awwwards-generic scroll-jack.
- **NOT a calm-light document/ledger/certificate site** — must not resemble the parallel **Cinnabar** look (bone/oatmeal paper, single-vermilion-ink monochrome, sharp corners, serif workhorse, ledger hairlines). Substrata is chromatic, warm-dim, poster-loud. (Also keeps this sibling distinct.)
- **NOT a generic music-streaming UI** — must not resemble Spotify/Apple Music/Bandcamp's player chrome, green-on-black Spotify energy, or a SoundCloud waveform aesthetic. This is a pressing house and a printed object, not a streaming app.
- **NOT Y2K/maximalist-brutalist riso pastiche** — yes to riso warmth, NO to clashing-neon zine chaos, Gen-Z brutalist sticker-bomb, or ransom-note overload. The riso here is disciplined and grown-up (a great reissue jacket), not a chaotic zine.

### 7. Design principles — 4 strategic (not visual) principles that govern every decision

1. **The object speaks first.** Every surface leads with the record as a physical, owned thing (the sleeve, the obi, the numbered variant), and the technology is plumbing behind it. If a decision makes the blockchain louder than the music, it is wrong. (Operationalizes "crop the logo and nobody guesses web3.")
2. **Plain truth over crypto theater.** Nothing claims more than it can prove. Every "genuine" has an honest artifact behind it (a numbered match, a rarity table that sums, a copyable on-chain fact). No score without a breakdown, no badge without a referent, no hype without substance. Honesty is the product (it is an anti-counterfeiting tool).
3. **A non-crypto person must never be made to feel financial.** Renata and a walk-in buyer get a plain answer in ~2 seconds with no wallet, no jargon, no transaction anxiety. Naomi operates the whole machine with no code and no Solidity. Verification and admin must read like a record-shop counter and a label's back office, not a finance app. Plain language always ("a vending machine that pays the band").
4. **Pay the artist, and show it.** The reason this exists is routing resale value back to musicians and estates. Royalty mechanics are not buried in settings; the mission is visible (the royalty surface embodies it, and provenance shows who gets paid). Where there is a choice, favor the surface that makes the artist's cut legible.

(If a fifth is wanted, it is implied by the above: **structure where data lives, generosity where music lives** — but that is the visual expression of #1 and #3, so it stays a layout rule, not a strategic principle.)

### 8. Accessibility commitments

- **Contrast floor: WCAG AA, and AAA for the verification verdict and any safety-critical word.** Body and UI text meet AA (4.5:1 for normal, 3:1 for large/bold ≥24px or ≥18.66px bold). The genuine/flagged verdict text and the "cannot verify" guidance must clear **AAA (7:1)** against their surface — a person is trusting money and authenticity on that word, it must be unmistakable. This constrains the inks: marigold and coral as *text* on the dim ground often fail AA at body size, so **the inks are for fills, large display, and accents; running text uses the `--text-*` warm tokens.** Color is never the sole carrier of the verdict (see below).
- **Verdict never relies on color alone.** Genuine / already-claimed / flagged are each distinguished by an explicit word, a distinct icon/mark, and a distinct layout — not just teal vs coral vs amber. A red-green-blind shop owner must read the result instantly. (Teal-verified is reinforced by the word "Genuine" and a stamped mark; coral-flagged by "We cannot verify this" and a distinct broken/halted treatment.)
- **Reduced motion: full honor.** `prefers-reduced-motion: reduce` disables the tonearm-drop, the riso second-pass develop, the page-load orchestration, the platter rotation, and all transforms; state changes become instant with at most a ≤120ms opacity settle. The verification result must be fully readable and correct with zero motion — the meaning is in the words and marks, the motion is only flourish. No information is conveyed by animation alone.
- **Keyboard + focus.** Everything operable by keyboard in a sensible order. A **visible focus ring** that is on-brand and high-contrast: a 2px `--ink-marigold` outline with a 2px ground-colored offset (so it reads on both dim and paper stocks); on paper surfaces the ring shifts to the espresso/coral as needed to keep ≥3:1 against the focused control. Modals (wallet/auth/network picker, destructive confirms, connect-to-continue gates) are true centered modals with focus trap, Escape, click-outside, and a mobile bottom-sheet — never anchored popovers clipping under the header. Status panels, forms, and disclosures stay inline. Skip-to-content link on every page. Hit targets ≥44px on touch.
- **Disabled-state treatment (reads as disabled without becoming a washed-out brand color).** A disabled control is rendered in **warm neutral tones drawn from the ground/text family, not a faded ink** — specifically: surface = `--surface-1` with no ink fill, text/label = `--text-low` at reduced weight, border = a hairline of `--text-low` at low alpha, opacity no lower than ~0.55 (so it does not look broken), cursor `not-allowed`, and `aria-disabled`. The rule: a disabled primary button must NOT look like "marigold turned pale" (which still reads as clickable brand color) — it loses the ink entirely and becomes warm-grey-on-ground. Pending/loading is the marigold-dimmed state (item 2), which is visually distinct from disabled. Never communicate disabled by lowered color saturation of a brand ink alone.

### 9. Per-surface taste calls on record

**(a) Generative-collection art treatment — LIVE p5.js/SVG generative tiles, never stock photos.** codex image-gen is unavailable; the collection "art" is therefore **deterministic, seeded, in-browser generative cover tiles** (SVG preferred for crispness and theme-recoloring; canvas/p5.js acceptable where density or grain performance needs it), one variant per numbered copy in the run, seeded by token id so they are stable and reproducible. Visual language = **risograph-overprint sleeve treatments tied to sound and grooves**, art-directed, not PFP-random:
   - A controlled trait set per pressing (matching the rarity sheet): **palette pairing** (which two of the riso inks, plus rare teal on the scarcest), **grain/halftone density**, **overprint registration offset** (the misregistration amount), **groove/waveform motif** (concentric record grooves, a lathe-cut spiral, or a waveform of the A-side derived deterministically from the seed), **label/center motif**, and a **foil-accent treatment**.
   - Motifs are *musical and physical*: concentric grooves, the spiral run-out, a halftone portrait-ghost of the sleeve, an obi band across the lower third, a center-label disc. They must look like a real reissue jacket from a serious label, recognizably "a Substrata sleeve," with palette discipline (always within the two-ink + rare-teal system, on the warm stock). Misregistration and grain are the through-line that ties every variant to the brand.
   - Rarity reads honestly: scarce traits are visibly special (e.g., a teal overprint pass, a foil run-out) and the rarity sheet's counts match what the generator actually produces. Reject if it ever looks like color-soup, a swapped-hat PFP wall, or a Hashlips contact sheet.
   - Theme-aware: tiles recolor correctly for both the espresso ground and the paper stock (item 3).

**(b) Phygital verify flow — three states, how each FEELS and reads honestly:**
   - **GENUINE** (`/verify/[tag]` matched, unclaimed or owned-by-viewer): warm, affirming, *settled*. The cover variant develops in (riso second pass), the **teal-verified** mark stamps last, headline in plain voice: *"Genuine. Pressing 044 of 300."* Then the cover, the pressing/artist, and the perks. Feels like the record confirming itself. AAA-contrast verdict word + stamped mark + teal (color is reinforcement, not the message). The tonearm-drop + platter-spin-up motion plays here.
   - **ALREADY-CLAIMED** (genuine, but the digital twin is owned by someone else): calm, neutral, NOT alarming and NOT celebratory. This is good news (it is real) with a caveat (the digital edition is spoken for). Leans **marigold-dimmed/warm**, never coral. Reads: *"Genuine. Pressing 044 of 300 — the digital edition is already claimed."* Shows the cover and public provenance, **withholds the owner's private data** (no wallet address, no PII) by design — honesty includes privacy. A plain next step ("if you bought this record secondhand, here is how to transfer the edition"). Distinct layout from genuine-unclaimed so the two never blur.
   - **TAMPERED-OR-UNKNOWN / FLAGGED** (no matching tag, or a tag that does not resolve to a genuine pressing): honest, plain, and un-frightening but unambiguous. **Coral** alarm, the platter does NOT spin up (motion withholds — the absence is the signal), broken/halted riso treatment. Reads exactly the brief's voice: *"We cannot verify this as a genuine Substrata pressing."* Then concrete guidance: *"Try tapping the chip in the jacket, or scan the QR on the obi. If it still will not verify, here is how to report it."* It must NOT accuse the holder (they may have been duped) and must NOT pretend certainty it lacks — it says "cannot verify," not "FAKE." AAA-contrast verdict + distinct broken mark + coral (again, color is reinforcement). This honesty is the whole product; a checkmark that resolves to nothing is an instant reject.
   - All three: no wallet required, resolve in ~2 seconds, plain language, no financial framing.

**(c) Admin panel balance — operable and data-dense for a non-technical label manager, in-brand, NOT clinical white SaaS.** Naomi is proudly non-technical; the panel must be genuinely operable and dense where it counts, while reading as a label's back office, not a payments dashboard.
   - **Shell stays warm-dim** (continuity with the brand); the **data canvas inside data surfaces is the paper stock** (item 3) for sustained legibility under shop light. The shift is "ink on warm ledger paper," not "white SaaS."
   - Plain language throughout: "everyone who bought the Soul Brothers reissue," not raw address lists; "earned vs owed to the estate," not "royalty distribution ledger." Naomi's register, not Solidity.
   - **Data-dense done warm:** real tabular alignment, ink hairline rules (not heavy borders or zebra-grey), comfortable-dense rows, the one number Naomi cares about surfaced large and unmistakable at the top of each surface (she hates "the one number buried under twelve"). Charts/data-viz use the ink palette and grain, not default chart-library blues.
   - **Honest operational state is in-brand:** metadata-status and the OpenSea/Magic Eden render-check show pass/fail using **teal (pass) / coral (fail) / marigold-dimmed (running)** — the same semantics as verification, so a pass anywhere on the platform always means teal. The royalty split editor enforces a running total = 100% of the royalty with a plain in-voice error if it does not. The airdrop composer previews recipient count in human terms and resolves to a sent-confirmation. Devon (the handoff engineer) is satisfied because token ids / URIs / tx hashes are present and correct in the monospace on-chain-fact treatment — without alienating Naomi, who sees the plain-language layer on top.
   - Reject if the admin ever looks like Stripe/Mercury/Notion-white or a Material enterprise grid.

**(d) Monospace scope — ON-CHAIN DATA ONLY. Exhaustive and exclusive.** Monospace is the data instrument, never the brand's voice or body type. It is permitted on, and ONLY on, these on-chain primitives:
   - **token IDs** (and token-id ranges),
   - **transaction hashes**,
   - **contract addresses**,
   - **wallet addresses**,
   - and the close cousins that are literally on-chain/protocol strings: **IPFS/Arweave metadata URIs (CIDs)** and **token standard identifiers** (e.g., ERC-1155) where shown as data.
   These all render through the single reusable **on-chain-fact component**: monospace, truncated with middle-ellipsis, copyable with a mechanical "stamp" confirmation, and linking to the correct explorer/marketplace. Monospace is **forbidden** everywhere else — not for prices, not for counts, not for dates, not for run sizes, not for rarity percentages, not for body copy, not for headings, not for labels, not for UI numbers. Prices, supply/remaining, rarity counts and percentages, and dates are set in the **body/display faces** (lining/tabular figures from the body face for aligned columns), because those are the label's numbers, not the chain's. Mono used for body copy is an instant reject (reaffirmed).


---

## Discovery approval (Phase 2) — 2026-06-14

**VERDICT: APPROVED. The build can start.**

I reviewed PRODUCT.md, DESIGN.md, and all 12 shape briefs against my brief and my Phase 2 interrogation rulings, scrutinizing hardest the high-stakes surfaces (home, verify, drop, the admin shell) and the cross-cutting consistency. The artifacts deliver the vision I committed to. Nothing trips a reject-on-sight condition. No reflex-list font, no crypto-neon, no glassmorphism, no PFP soup, no clinical-white SaaS, no em dash. The fonts (Big Shoulders Display / Spectral / Spline Sans Mono) are off the ban list and they genuinely read letterpressed, inked, and hand-set; DESIGN.md even records the reflex picks it rejected (Playfair, Fraunces, Cormorant, Lora, Newsreader, IBM Plex Mono, Space Mono), which is the discipline I wanted.

What I checked and confirmed holds:
- **Color roles correct everywhere.** Marigold = primary/brand warmth; coral = secondary AND danger (the deliberate double duty, a bootleg is the enemy, the label's own red is the alarm); teal = verified ONLY (the Teal-Means-Genuine Rule is named and policed across verify, drop success, collector, royalties "paid," admin status pills, and the scarce-cover overprint); espresso/oxblood = ground; paper = warm light counterpart. The Inks-Are-Not-Text rule is explicit, so the inks are fills/large-display/accents and the warm text tokens carry running copy. No blues, no second green, no purple.
- **Theme wiring right.** Warm-dim is the canonical default on every public + collector surface; the warm-paper newsprint counterpart appears only where legibility demands it (admin data canvases, the one About printed-insert, the pressing-detail rarity insert), the shell stays dim, and there is no vanity toggle. Riso-on-newsprint, never Stripe-white.
- **Verify is honest.** Three states with distinct word + mark + layout + motion, color only as reinforcement, AAA on the verdict word. Genuine earns the teal stamp; already-claimed leans warm marigold-dimmed (never coral, never alarm) and withholds the owner's private data by design; flagged is coral-not-crypto-red, says "we cannot verify this," never "FAKE," never accuses the holder, and the platter pointedly does not spin up (withheld motion is the signal). A network-error state is correctly held distinct from flagged so a blip never reads as a verdict.
- **Generative art is live p5/SVG, never stock.** The covers are deterministic seeded in-browser tiles (build-as-css-svg, explicitly NOT lib/images.ts slots) with a controlled, art-directed, rarity-matched trait set, theme-aware on both stocks, with the misregistration and grain as the through-line. Reject conditions for PFP soup / Hashlips contact sheet are carried into every surface that renders them.
- **Wallet/network picker is a CENTERED MODAL** on drop and collector (backdrop, focus trap, Escape, click-outside, mobile bottom-sheet), built on the dialog primitive, explicitly NOT an anchored popover that clips under the header, with everything else (eligibility, supply, quantity, status, confirmation, disclosures) inline. The destructive transfer/payout/publish confirms correctly reuse the centered-modal shell; the catalog narrow-screen filter is a centered sheet. The inline-vs-modal split is right on every surface.
- **Admin is in-brand and operable, not clinical.** Warm-dim shell framing a paper data canvas, the one-number-Naomi-cares-about surfaced large in Spectral at the top of each surface, plain "vending machine that pays the band" language, ink-hairline tables (no zebra grey), the single semantic status system (teal pass / coral fail / marigold-dim running), and the named rejects (Stripe / Mercury / Ramp / Notion / Material / shadcn-on-white) called out. The royalty split editor enforces the 100% total with a plain coral error; the verifications flagged-cluster callout is a full-bordered weighted alarm, impossible to miss, honest and un-frightening.
- **Monospace scoped to on-chain primitives only**, through the single on-chain-fact component, on every surface; prices/supply/counts/dates/percentages are the label's numbers in Spectral tabular figures. Disabled = warm-neutral with the ink stripped (never pale marigold), distinct from the marigold-dimmed pending state. Color is never the only signal, everywhere.
- **Motion is weighty turntable physics.** Ease-out exponential, deliberate settle, the verification riso-second-pass reveal as the platform signature, the orchestrated once-only Home load, slow rotation only on the literal disc; bounce/elastic/parallax-drift/neon-pulse/infinite-shimmer all banned and reduced-motion fully honored. Correct.

**Most pleased with (two things):**
1. **The verify surface.** It is the soul of the product and the briefs got it exactly right: the honesty of "cannot verify" over "FAKE," the privacy-as-honesty withholding on already-claimed, the withheld-motion-as-signal on flagged, AAA on the verdict, and a network-error state kept distinct from a flagged verdict so trust never breaks on a blip. This is the part a lesser process would have turned into a crypto red-alarm; it stayed a record-shop counter.
2. **The admin staying a label's back office.** The warm-dim-shell-framing-paper-canvas device, the one-number-first discipline, the single platform-wide teal/coral/marigold-dim semantic carried from the public verify verdict into the admin status pills, and the royalty surface built so the artist's cut is the legible thing. It reads like a printed royalty statement and a shop scan-log, exactly the scene I described, and never like Stripe.

### Non-blocking Phase 7 follow-ups (record only, do NOT block the build)

These are watch-items for the build-review and the Phase 6/7 passes, not changes to the artifacts. None is a blocker; the briefs already name most as deferred build calls. I am recording them so a future me checks them on the built site.

1. **Photographic dark-surface treatment.** Home (`home.object.vinyl`, optionally `home.shop.counter`) and About (`about.people.*`, `about.story.workshop`, `about.object.obi`) name real photo slots on the dim ground. At build/imagery time every one of these MUST have a usable dark-treated variant or be kept off the dim surface; a light cut-out portrait or a light texture stranded on espresso is a fidelity-floor defect. The letterpress-monogram fallback for missing portraits is the right call. Verify on the built site.
2. **Generative-cover gallery performance vs honesty.** Pressing-detail must not eagerly paint 300 live SVGs; a representative page + load-more/jump-to-number is the right approach, but confirm at build that the rarity sheet's counts still visibly sum to the run and that the rendered variants genuinely match the trait distribution (the honesty rule), not just a pretty subset.
3. **Rarity sheet + dense admin tables at ~375px.** The rarity insert, the royalties ledger, the verifications feed, the allowlist roster, and the collections rarity editor are the densest surfaces. Confirm on the built narrow viewport that they reflow (stacked labeled cards or contained scroll) with no clipped columns, no overflow, and money/count figures keeping their labels. Row-by-row look at build review.
4. **The one paper-insert on About and the rarity insert on pressing-detail** are both recommended-but-optional in their briefs (the runner may keep them on the dim ground if the paper block fights the page). Either is in-brand; just confirm at build that whichever is chosen still reads as "a shift of stock, not a different brand" and that any cover/motif inside recolors correctly for that stock.
5. **Coral as both brand-secondary and danger.** This double duty is intentional and I am keeping it, but watch at build review that context always disambiguates: coral as the obi-strip/defiant accent on Home/About must never sit close enough to a coral error/flagged treatment to be misread. Reinforcement by word + mark + layout (already required) is what keeps this safe; confirm it reads cleanly where both uses appear on one surface.

---

## Motion signature sign-off (Phase 3.6) — 2026-06-14

**VERDICT: APPROVED.** The riso "second-pass" verification reveal is exactly the signature I blessed at discovery, now resolved to a mechanism that honors every constraint. Tonearm-drop settle, one measured second-ink pass with the intentional misregistration, verdict mark pressing in last like an inked stamp: that is the record telling you it is real, and it is on-brand turntable physics with no bounce or float, transform and opacity only.

It stays honest the way it must. Reduced motion shows the finished verdict instantly, the meaning carried fully by the word, the mark, and the count, so it works with zero animation. The flagged state withholds the completing motion and the platter never spins up: the absence is the signal, never a crypto red-alarm, and "we cannot verify this" never accuses the holder. Already-claimed completes calm and marigold-dimmed with no teal, distinct from genuine. Teal still means genuine and only genuine.

**What I liked most:** the withheld-motion-as-signal on flagged, kept as a quiet stopped-platter rather than an alarm, is the soul of this product surviving contact with implementation.

---

## Build review (Phase 4) — 2026-06-14

Reviewed via the LIVE PREVIEW (port 3100), driven with preview_eval / preview_resize / preview_screenshot / preview_console_logs, cross-read against source where the runtime defect blocked visual confirmation.

**VERDICT: SENT BACK. Two foundation regressions break the hydrated site on most surfaces. One iteration pass on the P0 list below, then re-verify the same routes.**

The design is right where I can see it. The riso sleeves are genuine art-directed jackets (not PFP soup), the warm-dim ground reads as worn cardboard, teal is earned, the artist-cut and the catalog are on-brand, and the mobile filter is a correct bottom-sheet. But the BUILD is broken: after server paint, the React tree throws hundreds of "Maximum update depth exceeded" errors and never settles, and below the first viewport the page collapses (main measures ~90px, document is one viewport tall, the page will not scroll). The hero paints (SSR), so a screenshot looks fine, but the user gets a dead, unscrollable page. This is a hard fidelity-floor failure (content unreachable) and it blocks honest review of drop / collector / admin / about / the rarity sheet and gallery, so I am not signing those off until it is fixed.

### P0 (must fix before motion; both are foundation regressions)

1. **The `Button` primitive triggers an infinite render loop ("Maximum update depth exceeded", 400 to 480+ console errors per load), collapsing every page's layout below the hero.**
   - Surfaces hit (confirmed): Home (`/`), Drop (`/drop/bayou-telephone`), Admin (`/admin`), About (`/about`), Pressing-detail (`/pressings/[slug]`) all show `main` height ~90px and a non-scrollable document of one viewport. Catalog `/pressings` and Verify `/verify/[tag]` render further but are not clean.
   - What is wrong vs my vision: a page the collector cannot scroll is not a page. This is the "link-CTAs now render as plain styled anchors" fix (`components/ui/button.tsx`) regressing: the non-`render` buttons (e.g. HomeHero's prev/next copy stepper, the stack trace fingers `Button` inside `HomeHero` at two instances) fall through to `<ButtonPrimitive nativeButton={true}>` and loop. The Base UI "expected a native <button> because nativeButton is true" warning fires alongside it.
   - Concrete fix: make the `Button` primitive stable for BOTH paths. Real buttons must render a native `<button>` through Base UI without re-render thrash (verify the `@base-ui/react` Button version / `useButton` usage; the `nativeButton ?? true` + `{...props}` spread is the suspect). Acceptance: zero "Maximum update depth" errors in console on Home, Drop, Admin, About, Pressing-detail, and `document.scrollingElement.scrollHeight` is the real long-page height (not == viewport) on each.

2. **`CoverTile` hydration mismatch: server and client render different SVG path coordinates (floating-point drift), throwing React hydration errors on every tile.**
   - Evidence: server `d="...L 41.825406919748666 57.36043666994745 A 11 11 0 0 1 50 61"` vs client `...994744` (teal disc/run-out path, fill `#5FA39A`). Repeats per tile, so the gallery and any cover-bearing surface error continuously. This compounds P0-1 and keeps the reveal wrappers stuck at `opacity:0`.
   - What is wrong vs my vision: the generative covers are the imagery; they must paint identically on both passes or the page never stabilizes.
   - Concrete fix: make the path math deterministic across SSR/CSR (round all generated coordinates to a fixed precision, e.g. `.toFixed(3)`, in `spiralPath` / `waveformPath` / groove + disc geometry in `components/collection/CoverTile.tsx`; or compute geometry once on the server and pass it down). Acceptance: zero hydration-mismatch errors on `/pressings/[slug]` and `/drop/[slug]`.

After these two land, RE-RUN the spot-check (Home, Drop, Collector, Admin x5, About, Verify x3, Pressing-detail) at 375px and 1440px. I expect the rest to pass; if any reject-on-sight or fidelity-floor item then surfaces, that becomes the single remaining fix and the rest go to Phase 7.

### Most pleased with (the parts that are clearly right already)
1. **The catalog + its generative sleeves.** `/pressings` is a beautiful warm-poster catalog: marigold eyebrow, poster "Pressings", real riso turntable covers with halftone, grooves, tonearm and obi (`STX-BT300`, `001 / 300` in display figures not mono), and the mobile "Filter and sort" bottom-sheet is exactly the record-shop register I wanted (filled-marigold active chip, ink-on-ground, soft-square, no overflow at 375).
2. **Admin and About in source.** Admin is `--paper`/`--text-on-paper` newsprint framed by a warm-dim shell (not clinical white), and About puts long prose in real `max-w-[65ch]` text blocks with monogram fallbacks. Intent and tokens are correct; I just need them to hydrate so I can confirm the render.

### Non-blocking Phase 7 follow-ups (record only)
1. **Copy bug on Drop:** the year prints doubled, "1971 1971 reissue, deep funk." Fix the duplicated year in the drop hero subline.
2. **Confirm the disabled-mint treatment renders warm-neutral (ink stripped), not pale marigold,** once the page hydrates (could not interact past the crash). Same for the connect-picker and transfer-confirm being CENTERED modals on Drop/Collector, verify live after P0.
3. **Dense surfaces at 375px** (rarity insert, royalties ledger, verifications feed, allowlist roster): row-by-row reflow check still owed, blocked by P0 until the pages scroll.
4. **Carry forward all five Phase-2 watch-items** (photographic dark-surface treatment, gallery perf-vs-honesty, dense-table reflow, the paper-insert "shift of stock", coral double-duty disambiguation), still un-confirmed on the built site because of the hydration crash.

