# Tender Chain — frontend

React + TypeScript + Vite frontend for the Tender Chain Solana program, with
four routed dashboards and a Tailwind design system.

## Setup

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Routes

| Route | Who it's for | What it shows |
|---|---|---|
| `/home` | Anyone (no wallet needed) | Marketing/demo landing page. Uses **fake data** from `src/lib/fakeData.ts` — never touches the chain. |
| `/authority` | Tender authorities | Your last published tenders + the "publish tender" form + finalize action. Filters live tenders by `account.authority === your wallet`. |
| `/bidder` | Bidders | Every currently **open** tender, with a bid form (price / timeline / quality cert). |
| `/explore` | Anyone with a wallet connected | Finalized tenders and their winners, plus overall network stats. |

Deep links to `/authority`, `/bidder`, and `/explore` require a connected
wallet (same gating the original single-page app used) since the Anchor
provider needs a signer even for read calls.

## Structure

```
src/
  lib/constants.ts        Program ID, RPC URL, IDL import (unchanged from original)
  lib/pda.ts               getTenderPda / getBidPda (unchanged from original)
  lib/fakeData.ts           Demo-only data for /home
  context/TenderProgramContext.tsx   All on-chain logic — state, refreshTenders,
                                       handleCreateTender, handleSubmitBid, handleFinalize.
                                       Copied verbatim from the original App.tsx;
                                       only the two write handlers now take their
                                       form values as parameters instead of reading
                                       component state directly, so each page can
                                       own its own form.
  components/               Layout, TenderCard, ScoreDonut, StatCard, StatusBanner,
                             EmptyState, ConnectPrompt — presentational only.
  pages/                    Home, Authority, Bidder, Explore — one per route.
  App.tsx                   Providers (wallet/connection/program) + router.
```

**Nothing about the on-chain logic changed.** Every instruction call,
account, PDA seed, and error-code check is identical to the original
single-file version — it's just been split across files and wired to
`react-router-dom` instead of one big `Dashboard` component.

## Design system

Tokens live in `tailwind.config.js` and `src/index.css`:

- Primary `#6D3EF5` (purple) — brand, primary actions
- Success `#12D98A` (mint) — open status, timeline weight
- Info `#48BDF2` (sky blue) — informational accents
- Warning `#F5C542` (yellow) — devnet badge, winner highlight
- Neutrals — `ink-900/600/400` text, `line` borders, `surface` background

Reusable classes: `.btn-primary`, `.btn-secondary`, `.card`,
`.card-interactive`, `.input-field`, `.badge-*`.

## Handing off to Lovable

This is a standard Vite + React + TypeScript + Tailwind project, which is
Lovable's native stack, so you can import the repo directly for final visual
touch-ups. A couple of things to know:

- Design tokens are centralized in `tailwind.config.js` — Lovable can edit
  colors/spacing there instead of hunting through components.
- The Solana/Anchor logic is isolated in `src/context/TenderProgramContext.tsx`
  and `src/lib/`. Ask Lovable (or anyone else) to leave that folder alone and
  only touch `src/components/` and `src/pages/` for visual changes.
- Routing uses `react-router-dom` with a `BrowserRouter` — if you deploy as a
  static site, make sure your host rewrites all paths to `index.html` (Vercel/
  Netlify do this automatically with the right config).
