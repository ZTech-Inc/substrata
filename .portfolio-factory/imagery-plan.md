# Imagery plan: Substrata Sound Works (Phase 3.5, Creative Director)

Status: COMPLETE. Coordination: mediated. `codex` image generation: UNAVAILABLE this run
(`state.json.env.codexAvailable=false`, `imageryFallback=stock-and-css-svg`). No image-gen
batches were spawned or requested. Every slot resolves to a fallback: a curl-verified stock URL
(HTTP 200) or build-as-css-svg. No em dashes anywhere.

The Substrata brand is heavily generative and SVG-forward, which suits a codex-less run well: the
collection art, the riso grain, the foil and obi motifs, the verdict and on-chain marks, the
certificate artifact, and the portrait monograms are all build-as-css-svg by design (the Client
pinned this in client-decisions item 9a and the discovery approval). Only four slots are genuine
photographs, and all four are curl-verified stock.

---

## 1. Global style spec (the consistency anchor)

Derived from DESIGN.md and client-decisions, not invented. Any image on this site, whether a
generative SVG or a treated photograph, shares this language:

- **Medium.** Two registers. (a) Live, deterministic, seeded, in-browser generative cover art
  (SVG preferred, p5/canvas where grain density needs it). (b) A small set of warm, real
  photographs, each pulled onto the brand's stock with a duotone/grain treatment. No flat-vector
  illustration sets, no 3D renders, no iconographic stock packs. The covers are the imagery; photos
  are the rare "real human/shop moment."
- **Palette (OKLCH, named).** Espresso ground `oklch(0.21 0.035 42)` (#2B211B), oxblood
  `oklch(0.27 0.06 30)` (#3D2622), Surface One `oklch(0.30 0.045 45)` (#43352B), Surface Two
  `oklch(0.345 0.045 48)` (#4D3D31), warm paper `oklch(0.92 0.025 78)` (#EDE3CF). The two inks:
  marigold `oklch(0.78 0.165 78)` (#F0A52B) primary, coral `oklch(0.64 0.19 32)` (#E5563D)
  secondary, their overprint orange `oklch(0.55 0.16 45)` (#C7592A). The one semantic teal
  `oklch(0.68 0.085 190)` (#5FA39A), genuine only. No blues, no second green, no purple, ever.
- **Contrast / mood.** Saturated, warm, a little loud, never neon, never iridescent, never
  space-black. Photographs read like worn jacket cardboard and vinyl under a shop lamp, not bright
  stock. Lighting (photographic): warm, low-key, lamp-in-a-dim-shop.
- **Texture.** Visible warm paper grain plus halftone, a real treatment, never buried at 2 percent.
  The riso signature is a 1 to 2px misregistration where marigold crosses coral, used at named
  moments only (verification reveal, Home wordmark, cover frames), never on body text.
- **Corner / shape language.** Softly squared album-jacket corners: 3px chips, 5px buttons/inputs,
  8px cards/jackets, 12px large feature panels and the Home hero jacket. Full-round only for
  literally circular objects (the record/label disc, avatars, the spinning platter).
- **Must NOT.** No glowing cyan/magenta, no holographic gradient, no particle/grid background, no
  glassmorphism, no glowing-grid floor, no faint-purple aura, no 3D rendered coin; no PFP-generator
  soup (no wall of identical squares with swapped traits, no Hashlips contact sheet); no clinical
  white SaaS surface; no stock-studio fist-bump energy; no Y2K clashing-neon zine pastiche; no
  light texture stranded on a charcoal ground or the reverse. No `#FFFFFF`.

---

## 2. Dark-surface treatment (the single most important call this run)

The canonical stock is warm-dim (espresso/oxblood). codex is off, so we cannot generate dark
variants of any photograph. The strategy: ONE source photo per slot, pulled onto the warm-dim
ground by a consistent CSS treatment class, so a raw light raster never sits on espresso (the
fidelity-floor defect the docs name repeatedly).

Two documented treatment classes (the craft runner defines them in `app/globals.css`; named here
so `lib/images.ts` and every component agree):

- **`.img-espresso-duotone` (the warm-dim / dark treatment).** Maps the source photo onto the
  espresso/oxblood ground: a duotone toward `--ground-oxblood` in the shadows and `--ink-marigold`
  in the highlights, a `mix-blend-mode: multiply` pass over the warm ground, plus the shared riso
  grain/halftone overlay at a visible opacity, with contrast lifted so detail survives the duotone.
  Implementation latitude is the craft runner's (a CSS `filter` duotone via `sepia/hue-rotate/
  saturate` plus a multiply layer, or an SVG `feColorMatrix` duotone, or a tinted overlay with
  `background-blend-mode`). The contract is the READ: the photo looks like it was printed in the
  brand's inks on the dim stock, warm and a little grainy, never a bright cutout, never neon.
  Every photographic slot in this build carries this treatment.
- **`.img-paper-warm` (the warm-paper / light counterpart).** For any photographic asset reused
  inside a printed-insert block on the paper stock (the optional About explainer insert, the
  pressing-detail rarity insert): a gentle warm multiply plus paper grain, contrast held so it
  reads as ink-on-newsprint rather than a bright photo on manila. Documented and wired in the type
  shape (`treatmentLight`/`treatmentDark`, and `TREATMENTS.paperWarm`); NO slot ships on paper in
  this build, so it is the contract for future reuse, not an active resolution. A dark-ground
  texture stranded on paper would be the inverse defect; this class prevents it.

`getImage(slot, theme)` returns `{ src, alt, width, height, treatment }`; the treatment is chosen
per theme. `<ThemedImage>` applies it automatically (it joins `entry.treatment` with any passed
className). Because each photo is single-source, the per-theme difference is the treatment class,
not a second file (we cannot make a second file this run); that is the correct codex-less wiring
and exactly what the deferred Phase-7 note anticipates ("consistent riso/duotone overlay, not
separate dark assets").

---

## 3. Photographic slots (the only `lib/images.ts` entries)

Four slots. All on the warm-dim ground, all carrying `.img-espresso-duotone`. Every URL was
curl-verified to return HTTP 200 at the exact params shipped (`?auto=format&fit=crop&w={w}&q=80`,
host `images.unsplash.com`, already allowed in `next.config.ts`). Type: photographic, opaque
(full-bleed/figure, not an alpha cutout), so no transparency. None needs a separate dark file (see
section 2); the dark read is the treatment.

| id | page / section / position | type | short brief | style / color / contrast / dims | where-rendered (visible, reads) | light/dark treatment | fallback (status) |
|---|---|---|---|---|---|---|---|
| `home.object.vinyl` | Home, "why this exists" / object beat | photograph (record as object) | A heavyweight record as a physical owned thing: grooves and label catching warm lamp light. The object speaks first. No people. | Warm low-key, espresso-duotone, landscape 1600x1067, opaque | Home, object band, a ~520px-tall figure inset into the oxblood panel at FULL opacity, duotone + grain. Not decorative, it anchors the beat. | dark: `.img-espresso-duotone`; light (if ever on paper): `.img-paper-warm` | stock, curl-verified 200: `photo-1461360228754-6e81c478b882`. Backup 200: `photo-1487180144351-b8472da7d491`. |
| `home.shop.counter` | Home, "why this exists" beat (optional secondary) | photograph (record-shop interior) | The room the verify scene happens in: a New Orleans record shop, crates and jacket spines in warm afternoon light. | Warm, dim, espresso-duotone, landscape 1600x1067, opaque | Home, right-hand ~440px figure beside the collector note at FULL opacity, duotone + grain. Optional: build may lead on the vinyl object alone, but if shown it reads at full size. | dark: `.img-espresso-duotone`; light: `.img-paper-warm` | stock, curl-verified 200: `photo-1593698054469-2bb6fdf4b512`. Backup 200: `photo-1471478331149-c72f17e33c73`. |
| `about.story.workshop` | About, story opener + "why we built it" | photograph (print/press workshop) | The kind of room a pressing house and its riso inserts come from: an ink-stained press, type and printed sheets, warm-lit. | Warm, low-key, espresso-duotone, landscape 1600x1067, opaque | About, story opener, full-width ~560px band beside/behind the lede at FULL opacity, duotone + grain; reused smaller in the "why we built it" beat. | dark: `.img-espresso-duotone`; light: `.img-paper-warm` | stock, curl-verified 200: `photo-1611532736597-de2d4265fba3`. Backup 200: `photo-1601312378427-822b2b41da35`. |
| `about.object.obi` | About, between people and catalog-philosophy (optional accent) | photograph (sleeve/print craft detail) | Hands working a freshly printed sheet, standing in for the foil-numbered obi and hand-stamped sleeve craft. | Warm, tight, espresso-duotone, landscape 1200x800, opaque | About, a ~360px-tall detail figure at FULL opacity between two reading beats, duotone + grain. Optional accent; if shown, full size. | dark: `.img-espresso-duotone`; light: `.img-paper-warm` | stock, curl-verified 200: `photo-1493225457124-a3eb161ffa5f`. Backup 200: `photo-1530538987395-032d1800fdd4`. |

Notes on slots deliberately NOT created:
- No hero background photo on Home or any catalog header band. The Home hero and the catalog wall
  lead on the live generative jackets (briefs are explicit: lead on jackets, a stock hero would
  fight the brand). A photo there could not earn a visible role above the generative art, so per
  the spec it is not created.
- No photographic slots on Verify, Drop, Collector, or any Admin surface. Those surfaces are
  generative tiles, the warm-paper data canvas, the StatusPill/marks, and the OnChainFact pill, all
  build-as-css-svg. Their briefs confirm zero photographic needs.

---

## 4. Build-as-css-svg families (documented, NOT manifest entries)

These are the bulk of the brand's imagery. They are built inline by the craft and motion runners,
recolor per stock (theme-aware), and are intentionally absent from `lib/images.ts` (per the
manifest convention). Each family below names its visual language, its light/dark behavior, and the
component that should own it.

### 4a. Generative collection art (the riso sleeve tiles / cover variants) [for-craft + for-motion]
The centerpiece. LIVE p5/SVG generative cover tiles, one deterministic variant per numbered copy in
a run, seeded by token id (stable, reproducible). NOT photographic slots, NOT `lib/images.ts`
entries.
- **Visual language:** risograph-overprint sleeve treatments tied to sound and grooves, art-
  directed, recognizably "a Substrata sleeve." The through-line is the 1 to 2px overprint
  misregistration and visible grain/halftone. Motifs are musical and physical: concentric record
  grooves, a lathe-cut run-out spiral, a deterministic A-side waveform, a halftone portrait-ghost,
  an obi band across the lower third, a center-label disc (the only full-round element, it is
  literally circular).
- **Controlled trait set (matches the rarity sheet exactly):** palette pairing (which two of the
  riso inks; the rare teal overprint pass only on the scarcest), grain/halftone density, overprint
  registration offset (the misregistration amount), groove/waveform motif, label/center-disc motif,
  foil-accent treatment. Scarce traits are visibly special (a teal run-out, a gold foil run-out) and
  the rarity counts equal what the generator actually produces.
- **Theme-aware:** recolors for BOTH the espresso ground (Home, catalog, pressing hero/gallery,
  collector shelf, verify result) AND the paper stock (the pressing-detail rarity insert, the About
  explainer insert, the admin collections thumbnails). A light tile stranded on dark, or dark on
  paper, is a defect.
- **Reject:** color-soup, a swapped-hat PFP wall, a Hashlips/Art-Blocks contact sheet, an OpenSea
  item grid. It must read as a serious reissue label's run.
- **Owner component (pointer):** `components/collection/CoverTile.tsx` (the single deterministic
  tile, seeded by token id, theme prop), with `components/collection/CoverGallery.tsx` (the
  pressing-detail run with load-more / jump-to-number) and a `components/collection/CoverInspector`
  (the variant modal). The motion-designer + craft runners build these; Phase 4.5 owns the
  riso-second-pass develop and the platter rotation on the disc.

### 4b. Riso grain + halftone texture overlay [for-craft]
The shared warm noise + halftone over both stocks (`--grain`). Build as CSS/SVG (`feTurbulence`
warm noise plus a halftone dot pattern), applied at a VISIBLE opacity (fidelity floor: not 2
percent). Two tints: a darker warm grain over the espresso/oxblood ground, a lighter warm grain
over the paper stock. Owner: a `components/ui/Grain.tsx` overlay or a tokenized background utility
in `app/globals.css`. This same grain is a layer inside `.img-espresso-duotone` so photos and
surfaces share one grain.

### 4c. Foil + obi band motifs [for-craft]
The foil-numbered obi strip across a hero sleeve's lower third, the foil-accent on scarce covers,
the obi-red band. SVG/CSS: a warm metallic sheen via layered gradients WITHIN the ink palette
(marigold/coral/overprint), never an iridescent or holographic gradient. Coral is the obi-red.
Owner: part of `CoverTile.tsx` (cover foil) and a `components/brand/ObiBand.tsx` (the hero/verify
obi strip). Theme-aware (reads on both stocks).

### 4d. NFC-chip glyph + obi-QR glyph [for-craft]
For the Verify "tap the sleeve" affordance and the About authentication explainer: a drawn NFC-chip
glyph and an obi-QR glyph, SVG, in the ink palette, soft-square. Drawn, not a generic stock icon,
where a real motif reads better. Owner: `components/verify/TapAffordance.tsx` and small SVGs in the
About explainer block.

### 4e. Verdict marks: teal genuine stamp, coral broken/halted mark, marigold-dim claimed mark [for-craft + for-motion]
The 56px stamped circular verdict marks (DESIGN.md `verdict-mark-*`) plus the admin StatusPill
marks (teal pass / coral fail / marigold-dim running). SVG/CSS, reading as an inked stamp pressed
onto stock, never a glowing checkmark. Color is reinforcement only; the word and layout carry
meaning. Owner: `components/verify/VerdictMark.tsx` and `components/admin/StatusPill.tsx`. Phase 4.5
owns the teal-stamp-prints-last motion and the withheld-motion flagged signal.

### 4f. On-chain-fact pill stamp [for-craft + for-motion]
The single monospace on-chain-fact treatment (Surface Two pill, middle-ellipsis, copy with a
mechanical stamp confirmation, explorer link). The "stamp" confirmation is a small SVG/CSS mark.
Owner: `components/ui/OnChainFact.tsx`.

### 4g. Certificate artifact [for-craft]
The digital-certificate / numbered-edition artifact surfaced on a genuine verify result and the
collector item: a riso-printed certificate motif (border, numbered match, obi number, center disc),
SVG/CSS, theme-aware. NOT a photograph and NOT a generated raster. Owner: a
`components/verify/Certificate.tsx` or rendered within the genuine result + collector item.

### 4h. Portrait monograms (the About people fallback, used as the primary treatment this run) [for-craft]
codex is off, and the brand explicitly rejects stock-studio portrait energy, so the named crew
(Naomi Castille, Wendell Boes, and the three additional crew: a sleeve designer, a lacquer cutter,
a licensing lead) render as warm **letterpress monogram tiles**: the person's initials hand-set in
Big Shoulders Display, pressed into a Surface-One/oxblood tile with the riso misregistration and
grain, soft-square corners. This is the on-brand choice the About brief blesses as the missing-
portrait fallback, and here it is the default (a tasteful SVG monogram beats a generic stock face or
a 404). Owner: `components/about/PortraitMonogram.tsx` (initials + seed for a deterministic ink
pairing per person). Theme-aware (reads on the dim ground; the lead profile may be larger). If real
warm portraits are ever sourced later, they become `about.people.<name>` slots with the same
duotone treatment as the other photos; documented here so the wiring is known, but NOT created as
404-prone empty slots now.

### 4i. Badges, chips, dividers, focus ring, skeletons [for-craft]
Status pills, filter chips, the 2px marigold focus ring with ground offset, the ink-hairline rules,
the paper-toned and dimmed-marigold skeletons, any divider ornament. All CSS/SVG from tokens. Not
imagery slots.

---

## 5. Would-be-generated slots (documentation only; codex was off, so none were generated)

For the record, if `codex` had been available, the high-impact slots that WOULD have been queued for
generation (in light and dark where a surface goes dark), capped to the budget, are exactly the four
photographic slots, here as art-directed generations rather than stock:

1. `home.object.vinyl` (light + dark) - a custom warm record-as-object still, lamp-lit, framed for
   the oxblood panel. The single highest-impact generation.
2. `home.shop.counter` (light + dark) - a custom after-hours New Orleans record-shop counter, dust
   in warm lamp-light, matched to the brand's duotone.
3. `about.story.workshop` (light + dark) - a custom pressing-house / ice-house interior with a
   press and riso sheets, warm-lit.
4. `about.object.obi` (light + dark) - a custom foil-numbered obi strip and hand-stamped sleeve
   detail (the real brand object, which stock can only approximate).

Cohesion grouping that would have applied: a single "warm-object" batch (vinyl + obi detail, one
treatment) and a single "warm-room" batch (shop counter + workshop interior, one treatment), each
capped at the agreed anchor look (espresso/oxblood ground, marigold-warm highlights, low-key lamp
light, visible grain), so the four read as one set. The portrait monograms (4h) would NOT have been
generated even with codex available, because the brand rejects stock/generated studio portraits;
the letterpress monogram is the deliberate choice, not a fallback for want of a generator.

Everything else (sections 4a to 4i) is build-as-css-svg regardless of codex availability, because
the Client pinned the collection art and motifs as live generative/SVG (client-decisions item 9a),
not as raster slots.

---

## 6. Batches

None. `codex` is unavailable, so no image-gen batches were grouped, spawned, or handed to the
orchestrator. Every slot is resolved here: four curl-verified stock photographs and the
build-as-css-svg families above. No delegation request accompanies this plan.
