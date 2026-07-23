# Avalanche-Primary Avax402 — Rebuild Guide

This guide explains how to rebuild and run **Avax402** locally with **Avalanche C-Chain as the default hero network**, while keeping **Base** and **Solana** supported.

## What is Avax402?

**Avax402** is an Avalanche-first ecosystem explorer for the [x402](https://www.x402.org/) HTTP payment protocol. Servers return **HTTP 402 Payment Required** with stablecoin payment requirements; clients pay via facilitators and retry with proof.

Avax402 is a fork of [Merit Systems x402scan](https://github.com/Merit-Systems/x402scan).

This fork wires Avalanche end-to-end:

| Layer | Avalanche role |
|-------|----------------|
| Discovery | `/.well-known/x402` + DNS `_x402` |
| Registration | Persists `avalanche` / `eip155:43114` accepts |
| Indexing | Routescan + C-Chain RPC → transfers Postgres |
| Dashboards | Default chain filter = Avalanche |
| Payments | Injected wallet (Core/MetaMask) + native USDC |

Base (CDP + embedded wallet) and Solana (Bitquery + SVM wallet) remain supported. Avalanche transfer indexing does **not** use Bitquery on plans that lack `avalanche` in Bitquery’s `evm_network` enum.

## Monorepo map

```
apps/
  scan/          Next.js web app (Avax402 UI + tRPC)
  proxy/         Hono CORS proxy for x402 invocations
sync/
  transfers/     Trigger.dev — on-chain transfer indexer
  analytics/     ClickHouse → Postgres rollups (optional)
  alerts/        Discord alerts (optional)
packages/
  external/facilitators/   Facilitator addresses + metadata
  internal/databases/
    scan/        Prisma — resources, users, agents
    transfers/   Prisma — transfer events + materialized views
```

## Prerequisites

- **Node.js** 22+ (prefer Node 22 LTS; Node 23 + old Corepack can fail with `Cannot find matching keyid`)
- **pnpm** 10.28+ — if `pnpm install` fails via Corepack, install pnpm directly:
  ```bash
  corepack disable
  npm install -g pnpm@10.28.0
  ```
- **Neon Postgres** — two databases: `scan` and `transfers`
- **Trigger.dev** account — Avalanche Routescan sync (and other chain jobs)
- **Avalanche RPC** — public or Alchemy/Infura URL for wagmi / receipt lookups (defaults to Ava Labs public endpoint)
- **Coinbase CDP** — optional for Avalanche explorer-only local runs; required in production and for Base embedded wallet / Base CDP transfer sync
- **Stripe** — optional locally; required in production for onramp
- **Bitquery API key** — Solana (and other Bitquery-backed chains). Not required for Avalanche Routescan sync
- **Solana RPC** — Helius or similar (defaults to public mainnet)
- Optional: ClickHouse, Redis, Discord webhooks, Laminar, SigNoz

## Environment variables

### `apps/scan/.env`

Copy from [`apps/scan/.env.example`](../apps/scan/.env.example).

| Variable | Required | Purpose |
|----------|----------|---------|
| `SCAN_DATABASE_URL` | Yes | Neon pooled URL (scan DB) |
| `SCAN_DATABASE_URL_UNPOOLED` | Yes | Neon direct URL (migrations) |
| `TRANSFERS_DB_URL` | Yes | Transfers Postgres |
| `AUTH_SECRET` | Yes | NextAuth (`pnpm dlx auth secret`) |
| `NEXT_PUBLIC_PROXY_URL` | Yes | x402 proxy (`http://localhost:8787` locally) |
| `CDP_API_KEY_*`, `CDP_WALLET_SECRET` | Optional local / required prod | Coinbase CDP (Base wallet) |
| `NEXT_PUBLIC_CDP_PROJECT_ID` | Optional | CDP embedded wallet (Base) |
| `FREE_TIER_WALLET_NAME` | Optional local / required prod | Server wallet name |
| `STRIPE_SECRET_KEY` | Optional local / required prod | Onramp |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Optional local / required prod | Onramp |
| `NEXT_PUBLIC_SOLANA_RPC_URL` | No | Solana RPC (has default) |
| `NEXT_PUBLIC_AVALANCHE_RPC_URL` | No | Avalanche C-Chain RPC (defaults to public Ava Labs endpoint) |
| `NEXT_PUBLIC_BASE_RPC_URL` | No | Base RPC override |
| `LMNR_PROJECT_API_KEY` | No | Laminar observability |
| `SIGNOZ_INGESTION_KEY` | No | SigNoz OTEL |
| `CRON_SECRET` | Prod | Cache warming cron |

### `sync/transfers/.env`

Copy from [`sync/transfers/.env.example`](../sync/transfers/.env.example).

| Variable | Purpose |
|----------|---------|
| `TRANSFERS_DB_URL` | Same transfers database as scan |
| `TRIGGER_SECRET_KEY` | Trigger.dev deploy/dev |
| `TRIGGER_PROJECT_REF` | Your Trigger project (`proj_…`); overrides Merit default in `trigger.config.ts` |
| `BITQUERY_API_KEY` | Solana / other Bitquery chains (not Avalanche Routescan) |
| `AVALANCHE_RPC_URL` | Optional override for Routescan receipt lookups |
| `CDP_*` | Optional — Base CDP sync jobs |

### `apps/proxy/.env`

| Variable | Purpose |
|----------|---------|
| `PORT` | Proxy port (default 8787) |
| ClickHouse vars | Optional invocation analytics |

## Database setup

```bash
pnpm install

# Generate Prisma clients
pnpm types:generate

# Migrate scan DB
pnpm --filter @x402scan/scan-db exec prisma migrate deploy

# Migrate transfers DB
pnpm --filter @x402scan/transfers-db exec prisma migrate deploy
```

## Run locally

```bash
# Terminal 1 — web app
pnpm dev

# Terminal 2 — x402 proxy
pnpm --filter @x402scan/proxy dev

# Terminal 3 — transfer sync (Trigger.dev; includes avalanche-routescan)
pnpm --filter @x402scan/sync-transfers trigger:dev
```

Open `http://localhost:3000`. The chain selector defaults to **Avalanche** on first visit.

## How data is fetched

```mermaid
flowchart LR
  subgraph discover [Discovery]
    WellKnown["/.well-known/x402"]
    Register["registerResource"]
  end
  subgraph index [Indexing]
    Routescan["Routescan Avalanche sync"]
    Rpc["C-Chain RPC receipts"]
    TransfersDB["transfers Postgres"]
  end
  subgraph app [Scan app]
    tRPC["tRPC transfers/stats"]
    UI["Avalanche-default UI"]
    Wagmi["wagmi: avalanche + base"]
  end
  WellKnown --> Register
  Register -->|"accepts include avalanche"| ScanDB["scan Postgres"]
  Routescan --> TransfersDB
  Rpc --> Routescan
  TransfersDB --> tRPC --> UI
  Wagmi -->|"pay USDC on 43114"| Facilitators["facilitator addresses"]
```

### 1. Resource discovery (HTTP)

- `fetchDiscoveryDocument` — DNS `_x402` then `/.well-known/x402`
- `extractX402Data` — parse v1/v2 402 responses
- `registerResource` — validate and upsert; only networks in `SUPPORTED_CHAINS` persist (`avalanche`, `base`, `solana`)

Key files:

- [`apps/scan/src/services/discovery/fetch-discovery.ts`](../apps/scan/src/services/discovery/fetch-discovery.ts)
- [`apps/scan/src/lib/resources.ts`](../apps/scan/src/lib/resources.ts)
- [`apps/scan/src/lib/x402/index.ts`](../apps/scan/src/lib/x402/index.ts)

### 2. Transfer indexing (on-chain)

Active sync jobs:

| Chain | Provider | Config |
|-------|----------|--------|
| Avalanche | Routescan + C-Chain RPC | `sync/transfers/trigger/chains/evm/avalanche/routescan/` (**enabled**; task `avalanche-routescan`) |
| Base | Coinbase CDP | `sync/transfers/trigger/chains/evm/base/cdp/` (needs CDP keys) |
| Solana | Bitquery | `sync/transfers/trigger/chains/solana/bitquery/` |

Bitquery Avalanche (`sync/transfers/trigger/chains/evm/avalanche/bitquery/`) is **disabled** (`enabled: false`). Many Bitquery plans do not include `avalanche` in `evm_network`; use Routescan instead.

Avalanche Routescan flow:

1. Cron every 30 minutes runs task `avalanche-routescan`
2. For each Avalanche facilitator address, fetch recent txs from Routescan
3. Load receipts via C-Chain RPC and parse USDC `Transfer` logs
4. `createManyTransferEvents` writes to transfers DB
5. Materialized views power tRPC stats (refresh after large backfills — see seed section)

Key files:

- [`sync/transfers/trigger/chains/evm/avalanche/routescan/sync.ts`](../sync/transfers/trigger/chains/evm/avalanche/routescan/sync.ts)
- [`sync/transfers/trigger/sync.ts`](../sync/transfers/trigger/sync.ts)
- [`packages/external/facilitators/`](../packages/external/facilitators/)

### 3. App reads (tRPC → Postgres)

- `api.public.transfers` — transaction feed
- `api.networks` — per-chain volume
- `api.public.sellers.bazaar` — marketplace origins (filterable by `chain: avalanche`)

## Avalanche chain constants

| Item | Value |
|------|-------|
| Chain ID | `43114` |
| CAIP-2 | `eip155:43114` |
| Native USDC | `0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E` |
| Fuji testnet | `43113` / `avalanche_fuji` (parse/display only; not in `SUPPORTED_CHAINS`) |
| Explorer | [Snowtrace](https://snowtrace.io) |

Use **native USDC**, not bridged USDC.e.

## Avalanche sync (current state)

Real settlers are wired:

| Facilitator | Source | Avalanche address |
|-------------|--------|-------------------|
| **PayAI** | `GET https://facilitator.payai.network/supported` → `signers["eip155:*"]` / `upto` for `eip155:43114` | `0xc6699d2aada6c36dfea5c248dd70f9cb0235cb63` |
| **Ultravioleta DAO** | [uvd-x402-sdk](https://github.com/UltravioletaDAO/uvd-x402-sdk-typescript) `FACILITATOR_ADDRESSES.evm` | `0x103040545ac5031a11e8c03dd11324c7333a13c7` |

Sync job + UI flags are **enabled**. To run indexing:

1. Set `TRANSFERS_DB_URL` + `TRIGGER_SECRET_KEY` + `TRIGGER_PROJECT_REF` in `sync/transfers/.env`
2. Run locally: `pnpm --filter @x402scan/sync-transfers trigger:dev`
3. Or deploy: `pnpm trigger:deploy:transfers`
4. Confirm Trigger runs succeed for task `avalanche-routescan`

**Local backfill without Trigger** (Routescan + RPC seed script):

```bash
# from repo root (TRANSFERS_DB_URL must be set in sync/transfers/.env)
pnpm --filter @x402scan/sync-transfers exec tsx --tsconfig tsconfig.json scripts/seed-avalanche-routescan.ts
```

Then refresh Neon materialized views (`stats_aggregated_*`, etc.) so dashboards pick up seeded rows. Stats views are not auto-refreshed by the seed script.

To add another Avalanche facilitator later, extend its entry in [`packages/external/facilitators/src/facilitators/`](../packages/external/facilitators/src/facilitators/) with `Network.AVALANCHE` + `USDC_AVALANCHE_TOKEN`.

## Add a facilitator on Avalanche

1. Add logo to `packages/external/facilitators/images/` (copied to `apps/scan/public/` on install).
2. Create or extend a facilitator file:
   ```ts
   import { Network } from '../types';
   import { USDC_AVALANCHE_TOKEN } from '../constants';

   addresses: {
     [Network.AVALANCHE]: [{
       address: '0xYourFacilitatorAddress',
       tokens: [USDC_AVALANCHE_TOKEN],
       dateOfFirstTransaction: new Date('2026-01-01'),
     }],
   }
   ```
3. Register in [`packages/external/facilitators/src/lists/all.ts`](../packages/external/facilitators/src/lists/all.ts).
4. Restart sync worker after deploy.

## Payment path (Avalanche)

1. User selects **Avalanche** in wallet chain selector (default).
2. Connect **injected wallet** (Core, MetaMask) on chain `43114`.
3. Resource executor shows Avalanche accept if resource supports it.
4. `useEvmX402Fetch` signs USDC payment via wagmi + `@x402/evm`.
5. CDP embedded wallet remains **Base-only**; use injected wallet for Avalanche.

## Troubleshooting

| Symptom | Cause | Fix |
|---------|-------|-----|
| Avalanche accept not registered | Network not in `SUPPORTED_CHAINS` | Ensure `avalanche` in [`apps/scan/src/types/chain.ts`](../apps/scan/src/types/chain.ts) |
| Empty Avalanche transactions | Sync worker not running / no facilitator activity | Run `trigger:dev`; confirm `avalanche-routescan` succeeds; verify PayAI + Ultravioleta addresses in facilitators package |
| Stats empty after seed | Materialized views stale | `REFRESH MATERIALIZED VIEW` for `stats_aggregated_*` (etc.) in Neon |
| Bitquery Avalanche errors | Plan lacks `avalanche` network | Keep Bitquery Avalanche disabled; use Routescan |
| Payment fails | Wrong token | Use native USDC, not USDC.e |
| Wallet won't pay | Wrong chain | Switch wallet to Avalanche C-Chain (43114) |
| `eip155:43114` not normalized | x402 package gap | Fallback in `normalizeChainId` handles 43114/43113 |

## Key files reference

| Area | Path |
|------|------|
| Chain types | `apps/scan/src/types/chain.ts` |
| Wagmi | `apps/scan/src/app/_contexts/wagmi/config.ts` |
| Facilitators | `packages/external/facilitators/src/` |
| Avalanche sync | `sync/transfers/trigger/chains/evm/avalanche/routescan/` |
| Sync status UI | `apps/scan/src/lib/avalanche/sync-status.ts` |
| Explorer links | `apps/scan/src/lib/explorer.ts` |
| MCP networks | `packages/external/mcp/src/shared/networks.ts` |
