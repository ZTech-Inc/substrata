# Substrata Sound Works

A phygital authentication and utility platform for an independent New Orleans vinyl pressing house. Tap an NFC-chipped record sleeve (or scan its obi QR) and, in about two seconds with no wallet, see whether the pressing in your hands is genuine, what numbered edition it is, and the perks it unlocks. Behind the counter, the label runs the whole system without code: launch a pressing, build allowlists and airdrops, set royalty splits that route resale value back to the licensed artists, and watch a verification log that flags counterfeit clusters.

This is a self-contained portfolio build: a real-looking product delivered for the client **Substrata Sound Works**. All data is realistic mock data behind an adapter layer, swappable for a live API or database by changing one environment variable and filling in a stub.

> Creative north star: an after-hours New Orleans record shop where a riso-printed reissue jacket tells you, in its own ink, that it is genuine.

## Quick start

```bash
pnpm install
pnpm run dev        # http://localhost:3000
```

Other scripts:

```bash
pnpm run build      # production build (passes clean)
pnpm run start      # serve the production build
pnpm test           # vitest, 113 tests
pnpm run lint       # eslint
pnpm run typecheck  # tsc --noEmit
```

Requires Node >= 22 (developed on 24) and pnpm.

## Routes

| Route | What it is |
|---|---|
| `/` | Home: the label and the system told in one warm scroll, anchored by the current drop, with two honest paths (collector to the catalog, shopkeeper to verify) |
| `/pressings` | Catalog: the jacket wall, filterable by genre / status / run size / chain (state synced to the URL; a centered filter sheet on mobile) |
| `/pressings/[slug]` | Pressing detail: the generative cover gallery, the rarity sheet, provenance, the artist and royalty split, and the entry into mint or claim |
| `/drop/[slug]` | Mint and claim dApp: wallet connect (a centered modal), allowlist status, supply, price and countdown shown plainly, the full mint transaction lifecycle |
| `/verify` | Verify entry: a no-wallet, no-jargon landing for an NFC tap or obi QR scan, with a manual code-entry fallback |
| `/verify/[tag]` | Verify result, three honest states: genuine (the earned teal mark), already-claimed (calm, owner withheld by design), and cannot-verify (clear, never accusatory). Carries the signature animation |
| `/collector` | My Pressings: the connected collector's shelf, perks to claim, provenance, and transfer |
| `/admin` | Operator hub: the one-big-number alarm, the flagged-cluster callout, active drops, owed-vs-paid royalties, shortcuts |
| `/admin/collections` | Collection builder: rarity sheet, metadata pin status, marketplace load-check, publish |
| `/admin/allowlists` | Allowlists and the airdrop composer (send gated behind a centered confirm modal) |
| `/admin/royalties` | Royalty split editor and ledger: earned vs owed per recipient, the artist's cut foregrounded, payouts |
| `/admin/verifications` | Verification log: filterable, exportable, with the counterfeit-cluster callout |
| `/about` | The label story, the people, the catalog philosophy, and a plain-language explainer of how verification works |

## Data: the adapter architecture

Every datum flows through `lib/data/`. Nothing reads data outside this layer.

- `lib/data/types.ts` the domain types (Pressing, Drop, Collector, Certificate, RoyaltySplit, VerificationLogEntry, and so on)
- `lib/data/adapter.ts` the `DataAdapter` interface (the contract) and the `NotImplemented` error
- `lib/data/index.ts` `getAdapter()` picks an implementation from `process.env.DATA_SOURCE` (default `mock`)
- `lib/data/mock/` the default: a rich, cross-consistent seed (`mock/seed/*.ts`) plus an adapter that serves it
- `lib/data/api/` a stub that throws `NotImplemented` until you wire it to your API
- `lib/data/db/` a stub that throws `NotImplemented` until you wire it to a database client

Server components `await getAdapter().listPressings()` (and friends) directly; client islands receive data via props; forms submit through server actions that call the adapter.

**To use real data:** set `DATA_SOURCE=api` (or `db`) in `.env.local`, then implement the methods in `lib/data/api/api-adapter.ts` (or `db/db-adapter.ts`). The interface in `adapter.ts` tells you exactly what to implement. That is the whole change.

## Design system

Three typefaces, each chosen against the brand's three voice words (letterpressed, inked, hand-set), none from the reflex-reject list:

- **Big Shoulders Display** (`--font-display`): a tall, high-ink poster grotesque, the letterpressed gig-poster headline voice
- **Spectral** (`--font-body`): a sturdy editorial serif with stamina for long reading, ink on warm paper; carries the tabular figures for all numbers
- **Spline Sans Mono** (`--font-mono`): a warm humanist monospace used strictly and only on on-chain primitives (token ids, tx hashes, contract and wallet addresses, IPFS/Arweave URIs)

The palette is a warm-dim risograph two-color overprint: an espresso/oxblood ground, marigold as the primary ink, coral as the secondary ink and the only danger color, their overlap a deepened overprint-orange, and a rare semantic teal held in reserve for exactly one meaning: authenticated. A warm-paper counterpart stock is scoped to the admin data canvases. Tokens live in `app/globals.css` (OKLCH colors, fluid `clamp()` type and space scales, the soft-square radius scale, motion easings). No glassmorphism, no neon, no gradient text.

**Motion.** The everyday hover, press, reveal, and micro-state layer is Framer Motion and CSS, driven by named utility classes (`.hover-lift`, `.btn-ink`, `.nav-underline`, and so on) bound to motion tokens. The high-craft, scroll-driven, and signature work is GSAP (via `@gsap/react`): the home page-load orchestration, the pressing-detail develop, and the platform signature, the riso second-pass verification reveal on `/verify/[tag]`, where the cover develops in like a second ink pass, the teal mark stamps last and the platter spins up on a genuine result, and pointedly withholds its spin on a flagged one. Everything animates only transform and opacity, uses ease-out curves with no bounce, and honors `prefers-reduced-motion` (GSAP via `gsap.matchMedia`), showing the finished state instantly when motion is reduced.

## Generative cover art

The collection art is not stock imagery. `components/collection/CoverTile.tsx` renders a deterministic, seeded risograph-overprint record cover as inline SVG, one per numbered edition, with grain, intentional misregistration, groove and waveform motifs, an obi band, and a foil accent on the scarce variants. Same seed, same art. The motion layer targets its stages by `data-stage` attribute, scoped per instance.

## Testing

Vitest covers the highest-value logic: the adapter layer (every mock method, the `getAdapter()` switch, the api/db stubs throwing `NotImplemented`), the verify-tag resolution across all three states, and the formatters, including a timezone-stability suite that guards against the date-hydration class of bug. Run `pnpm test`.

## Project structure

```
app/                 routes (App Router); /admin has its own shell layout
components/ui/        the tokenized toolbox (Button, Card, Dialog-as-modal, Section, NavBar, Footer, ...)
components/           cross-cutting domain components (CoverTile, JacketCard, OnChainFact, WalletConnectModal, SiteChrome, motion hooks)
components/admin/     the admin shell + data primitives (DataTable, StatusPill, PaperCard, ...)
lib/data/            the adapter architecture (mock | api | db)
lib/                 formatters, the verify resolver, utilities
lib/images.ts        the imagery manifest (per-theme resolution)
tests/               vitest suites
```

## Notes and known limitations

- The data is mock data; the web3 flows (wallet connect, mint, claim, transfer, airdrop, payout) are realistic simulations of the transaction lifecycle, not live chain calls. Swapping in a real adapter and a wallet library is the intended next step.
- Imagery is a small set of valid stock photographs (treated with a consistent espresso duotone so they sit on the warm-dim ground) plus generated CSS/SVG and the live generative cover tiles; no image generator was used in this build.
- A few minor design-polish items (a little extra vertical breathing room at the widest breakpoint on two surfaces) were judged acceptable and left for a later pass.
