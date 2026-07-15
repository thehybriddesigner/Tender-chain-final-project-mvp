# Tender Chain

**Transparent public procurement on Solana — the scoring formula is locked on-chain before bidding opens, and the winner is computed automatically, not chosen by a person.**

Built for Superteam Nepal's Open Governance bounty.

---

## The Problem

Public tenders are meant to be competitive and merit-based: a government body announces a need, companies submit bids, and the best bid wins. In practice, this process is frequently undermined at the selection stage. Even when multiple credible bids exist, a contract can still be awarded based on favoritism or informal influence rather than the actual merits of the bids submitted.

Globally, the World Bank estimates 8–25% of public procurement contract value is lost to corruption — even the low end implies roughly $880 billion lost every year, more than five times annual global development aid.

The core issue isn't a lack of data — bids are usually collected somewhere. The issue is a lack of trust in how the final decision is made, because selection happens after bids are seen, by a person with discretion, with no way for bidders or the public to verify the outcome was fair.

## The Solution

Tender Chain moves the decision rule on-chain, and fixes it in place **before** any bids are submitted:

1. A tender authority publishes a tender on Solana, including a **locked scoring formula** — a weighted combination of price and proposed timeline — before bidding opens.
2. Companies submit bids as individual, tamper-evident on-chain records, each cryptographically tied to their own wallet.
3. Once bidding closes, the winning bid is **computed automatically** from the pre-published formula — not chosen manually by an official.

Because the formula is public and cannot be altered after publication, and because Solana's ledger is append-only and independently verifiable, no party — including the tender authority itself — can quietly change the rules or the outcome once bidding has started.

## What This Solves — and What It Doesn't

| Concern | Status |
|---|---|
| **Selection corruption** | ✅ Solved. Winner is computed by a fixed, public formula, not chosen manually after bids are seen. |
| **Bid tampering / record integrity** | ✅ Solved. Bids are on-chain accounts; the historical record cannot be silently altered. |
| **Quality verification** | ⚠️ Partial. Quality certifications are self-reported by bidders and not independently verified — this is a known limitation in blockchain systems called the **oracle problem**: smart contracts cannot natively confirm off-chain facts. A production version would integrate an oracle service (e.g. Pyth, Chainlink) or registrar-signed attestations. |
| **Bid visibility / information asymmetry** | ⚠️ Known tradeoff. Bids are publicly readable on-chain *before* the deadline, meaning later bidders can see earlier bids and adjust accordingly. This creates downward price pressure (which can benefit the government budget) but disadvantages early bidders. The correct fix — a **commit-reveal scheme**, where bids are cryptographically hidden until the deadline — is real, well-understood, and scoped as future work rather than rushed into this MVP. |
| **Who can create a tender** | ⚠️ Known limitation. Any wallet can currently call `create_tender` — there is no verified-authority allowlist yet. A production version would add an on-chain registry of approved government/procurement wallets. |
| **Tender adoption** | Not solved by software alone. A government body could simply choose not to use the system. This is a policy and adoption challenge, not a technical one. |

## Why Solana

- Low transaction costs make it practical to record every individual bid on-chain, not just a final summary.
- Fast confirmation times support a responsive bidding and results experience.
- Program Derived Addresses (PDAs) let each tender and each bid be deterministically and independently located by both the program and any external client, without a centralized lookup service.

---

## Architecture

### On-chain program (Anchor / Rust)

Three instructions make up the entire decision mechanism:

| Instruction | What it does |
|---|---|
| `create_tender` | Called by the tender authority. Publishes a new tender with its locked scoring weights (price/timeline) and a deadline. PDA seeded by `["tender", tender_id]`. |
| `submit_bid` | Called by a bidding company. Creates a PDA-based bid account seeded by `["bid", tender_id, bidder_pubkey]`, storing price, timeline, and a self-reported quality certification. Rejects submissions after the deadline (`DeadlinePassed` error). |
| `finalize_tender` | Called by the tender's original authority only (`Unauthorized` error otherwise). Reads every bid submitted (via `remaining_accounts`, since the program has no built-in way to look up related accounts), computes a normalized weighted score for each using the two-pass min-price/min-timeline algorithm, and writes the winner on-chain. |

**Data model:**
- `Tender`: `tender_id`, `authority`, `title`, `description`, `price_weight`, `timeline_weight`, `deadline`, `status` (Open/Finalized), `winner`
- `Bid`: `tender`, `bidder`, `price`, `timeline_days`, `quality_cert`, `score`

**Scoring formula:** for each bid, `price_ratio = min_price / this_bid_price` and `timeline_ratio = min_timeline / this_bid_timeline` (both normalized to a comparable 0–1 range against the cheapest/fastest bid received), combined as:

```
score = (price_ratio × price_weight + timeline_ratio × timeline_weight) / (price_weight + timeline_weight)
```

The bid with the highest score wins — meaning a bid doesn't need to be the absolute cheapest to win if its timeline advantage outweighs the price difference under the tender's chosen weights.

All three instructions have real, passing tests (using LiteSVM, a fast in-memory Solana simulator) verifying the full flow — including a test where three bidders submit different price/timeline tradeoffs, hand-calculated by the developer in advance, confirming the on-chain formula picks the mathematically correct winner, not just "doesn't crash."

**Deployed program (Devnet):** `EeJkegNic33ejuVs6msY2QAGYx5DUCXnfk2PDaHyuz1D`

### Frontend

A React (Vite) application using:
- `@solana/wallet-adapter-react` + `@solana/wallet-adapter-react-ui` for wallet connection
- `@coral-xyz/anchor` for typed, IDL-driven calls to the deployed program
- `connection.getProgramAccounts()` with a `memcmp` filter to find all bids for a tender (since the program itself has no query capability — this is the client-side equivalent of the Rust program's `remaining_accounts` pattern)

The interface allows a tender authority to publish tenders, bidders to submit bids, and anyone to view results and independently verify that the on-chain formula was applied correctly to determine the winner.

**Known frontend note:** wallet-adapter's default `signTransaction()` + manual-send flow can trigger a very slow (multi-minute) security-simulation delay in Phantom for new/unrecognized programs. The fix used throughout this project is wallet-adapter's `sendTransaction()`, which uses Phantom's preferred `signAndSendTransaction` path and avoids this delay.

---

## Setup

### Backend (Anchor program)
```bash
cd tender-tracker
anchor build
anchor test      # runs the full LiteSVM test suite
anchor deploy    # requires Anchor.toml pointed at devnet + a funded wallet
```

### Frontend
```bash
cd frontend
npm install
# Copy target/idl/tender_tracker.json into the frontend's IDL location
npm run dev
```

---

## Roadmap Beyond the Hackathon

- Oracle-based (or registrar-attested) verification of bidder quality certifications
- Commit-reveal bidding to remove the information-asymmetry tradeoff
- On-chain verified-authority registry, so only approved government wallets can create tenders
- Mainnet deployment and a pilot with a real tender-issuing organization
- Public audit dashboard for civic and journalistic oversight of tender outcomes

## Team

- **Kshitij Ban** — Solana / Anchor program development
- **Krishna Thakur** — Frontend & integration

## License

None
