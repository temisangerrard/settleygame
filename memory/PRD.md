# Settley — Product Requirements Document

## What it is
A multiplayer Web3 board game on a shared Monopoly-style board where each property maps to a real cryptocurrency. Settley (the game) is a teaching analogy for **settley.co** (real-estate fractionalization infrastructure) — the load-bearing concept it teaches is **fractional ownership**.

## Locked design decisions (from product interview)
| Decision | Setting |
|---|---|
| Starting bag | $100 USDT → 10,000 PAY (1 PAY = $0.01 display unit, 1:1 backed) |
| Rolls / day | 10, random dice. Auto-execute at end of day for unused. |
| Rent | Peer→co-owners, **only** when someone lands on a co-owned square. 0.5% × prop value × (other_shares / 80). Pro-rata split. **No caps.** |
| Activation | 25% of player shares (20/80). Pre: 10% founder discount. Post: rent flows. |
| Bad-event cards | Real loss, **no caps**. Principal at risk. |
| Insufficient PAY for rent | Auto-liquidate cheapest shares (E1) → bankruptcy + exit if zero (E4) |
| Money plumbing | Deposits used to actually swap into underlying crypto on share buy. Platform takes small fee on swap. PAY redeemable 1:1 from custody pool. |
| Daily reward / Referral | A4 (no daily drip; game is the reward) + B3 (revenue-share referral, self-funding) |

## What's built (v1 in this preview)
- **FastAPI + MongoDB backend** (`/app/backend/server.py`) with: 18 crypto properties seeded across 5 tiers, 4 bot players auto-seeded, peer rent settlement, founder buy + activation, bankruptcy/forced-liquidation, leaderboard, CoinGecko price feed (cached 10 min), bot tick endpoint.
- **Expo + expo-router frontend** with components split out:
  - `app/_layout.tsx`, `app/index.tsx` (slim orchestrator)
  - `components/Landing.tsx`, `GameHeader.tsx`, `PriceRibbon.tsx`, `GameBoard.tsx`, `BoardSquareCard.tsx`, `Pawn.tsx`, `DiceDock.tsx`, `RollResultStrip.tsx`, `PropertyModal.tsx`, `PortfolioPanel.tsx`, `LeaderboardPanel.tsx`, `WalletPanel.tsx`, `BottomTabs.tsx`, `Brand.tsx`, `Button.tsx`, `StatCell.tsx`
  - `hooks/useBoard.ts`, `usePortfolio.ts`, `useLeaderboard.ts`, `usePrices.ts`
  - `lib/api.ts`, `auth.tsx`, `theme.ts`, `format.ts`
- **Visual:** Dark luxury theme, Unbounded headings + IBM Plex Mono body (with system fallbacks), tier colour stripes (gold→silver→bronze→purple→cool blue).
- **Vertical Stripe Track** mobile board (one square per row, scrollable, current player highlighted).

## Not built / deferred
- **Privy embedded wallets** — staged out for now. Web SDK was running Metro out of memory; needs separate ENV-gated re-integration when Privy keys are provided. See `lib/auth.tsx` header comment.
- **Real on-chain swaps / USDC deposits** — paper PAY only at this milestone.
- **KYC** — required before any real-money launch (see compliance notes below).
- **Animated dice / pawn movement** — currently shown as static dice faces in the result strip; no roll animation yet.
- **Founder-buy specific UI affordance** beyond the existing badge (e.g. activation bonus pop, "Founder badge").
- **Co-owner real-time push updates** — currently 12s polling.
- **Secondary share market** (sell shares to other players).

## Compliance reminders (DO NOT skip before public launch)
- Real-money + dice + chance-driven rent + cash entry can be classified as **gambling** in many jurisdictions (esp. US/UK). Get a fintech/gaming legal opinion BEFORE opening to public.
- Issuing redeemable PAY may make Settley a **money transmitter / VASP**. KYC at deposit step is mandatory.
- Property-share + profit expectation may trigger **securities** classification (Howey).
- The current design has been pressure-tested for ponzi loops — money plumbing is honest (deposits ringfenced into real crypto; platform working capital from swap fees only). Do not deviate from this without revisiting the compliance discussion.

## Backend endpoints
- `GET  /api/health` — health check
- `POST /api/me` — create/fetch player. Body: `{handle, email?, wallet_address?, privy_did?, dev_mode?}`. Idempotent.
- `GET  /api/me` — fetch self (auth required)
- `GET  /api/board` — 24 squares + pawns + me
- `GET  /api/prices` — live CoinGecko ribbon
- `POST /api/roll` — `{auto_remaining?: bool}`. Returns landings + balance.
- `POST /api/buy-share` — `{pos, shares}`. Founder discount applied automatically.
- `GET  /api/portfolio` — owned shares + net worth
- `GET  /api/co-owners/{pos}` — share-list for a property
- `GET  /api/leaderboard` — net-worth ranked
- `POST /api/tick` — moves bots (frontend pings periodically)

## Auth
**Dev mode only** at this milestone: `Authorization: DevUser <player_id>`. Privy Bearer-token verification stub exists in `get_current_player` but is dormant until keys are configured.
