# Pitch: Avalanche-Primary Avax402

**One-liner:** The first Avalanche-first explorer for the x402 HTTP payment protocol — discover servers, track USDC settlements on C-Chain, and pay with Core/MetaMask.

---

## Problem

x402 lets APIs charge in stablecoins over HTTP 402 — no accounts, no ads, no middlemen. Avalanche already has facilitators settling native USDC on C-Chain, but builders and users still lack a **native explorer** that:

- Defaults to Avalanche (not Base/Solana-first UX)
- Indexes real facilitator settlements on `43114`
- Links to Snowtrace and warns about native USDC vs USDC.e
- Makes the Avalanche x402 ecosystem visible and trustworthy

Without that surface, Avalanche x402 activity stays fragmented and hard to demo, audit, or grow.

---

## Solution

**Avax402** — an open ecosystem explorer rebuilt with **Avalanche C-Chain as the hero network**, while keeping Base and Solana available. Forked from [Merit Systems x402scan](https://github.com/Merit-Systems/x402scan).

| Layer | What we ship |
|-------|----------------|
| Discovery | Register resources with `avalanche` / `eip155:43114` accepts |
| Indexing | Routescan + C-Chain RPC → Postgres (PayAI + Ultravioleta settlers) |
| Dashboards | Avalanche-default stats, txs, networks, facilitators |
| Payments | Injected wallet (Core/MetaMask) + **native Circle USDC** |
| UX | Snowtrace-inspired Avalanche branding and explorer UI |

**Live facilitator coverage (mainnet):**

- **PayAI** — `0xc6699d2aada6c36dfea5c248dd70f9cb0235cb63`
- **Ultravioleta DAO** — `0x103040545ac5031a11e8c03dd11324c7333a13c7`

---

## Why Avalanche

- Fast, low-cost C-Chain UX fits micropayments and agent/API billing
- Native USDC is already in production for x402 facilitators
- Clear gap: protocol activity exists; **Avalanche-native discovery UX does not**
- Aligns with Avalanche’s push for real consumer/builder apps, not vaporware

---

## Traction / status (honest)

**Working today**

- Avalanche as default chain across the app
- Indexed Avalanche USDC facilitator transfers visible in the explorer
- Continuous Routescan sync via Trigger.dev (local / deployable)
- Rebuild docs, env templates, Avalanche sync status UI
- Open fork of Merit Systems’ x402scan (Apache 2.0) with Avalanche delta clearly documented

**In progress / roadmap**

- Public production deploy (hosted URL)
- Recorded payment E2E demo (wallet → pay → indexed)
- Automated materialized-view refresh for live stats
- Redis + dedicated Avalanche RPC for production latency
- More Avalanche facilitators and registered resources

---

## Ask (grant framing)

**Request:** Support to productionize Avalanche-primary Avax402 as public goods infrastructure for the Avalanche x402 ecosystem.

**Use of funds (illustrative 6 months):**

| Use | Est. |
|-----|------|
| Infra (hosting, Neon, Redis, Trigger, RPC) | $1.5k–4k |
| Engineering (deploy, MV automation, pay demo, polish) | Primary allocation |
| Ecosystem (more facilitators, resource onboarding, docs/video) | Secondary |

**Deliverables**

1. Public Avalanche-default explorer URL  
2. Always-on C-Chain indexer + healthy dashboards  
3. Documented payment path + demo video  
4. Open source rebuild guide maintained for Avalanche builders  

---

## Competitive / positioning

| | Generic explorers | Upstream x402scan | **This fork** |
|--|-------------------|-------------------|---------------|
| Focus | Blocks/txs | Multi-chain, Base-weighted | **Avalanche-first x402** |
| Facilitator indexing | No | Yes (other chains) | **Yes on 43114** |
| Native USDC callouts | No | Limited | **Yes** |
| Snowtrace + Avalanche UX | N/A | No | **Yes** |

We are not replacing Snowtrace. We are the **x402 layer** on top of Avalanche: servers, facilitators, volumes, and pay-to-access.

---

## Team / openness

- Built as an open fork of [Merit Systems x402scan](https://github.com/Merit-Systems/x402scan) (Apache 2.0)
- Full Avalanche rebuild guide in-repo (`docs/AVALANCHE.md`)
- Designed for contributors to add facilitators and Avalanche resources

---

## 30-second spoken pitch

> x402 is HTTP payments with stablecoins. Avalanche already has facilitators settling native USDC on C-Chain — but there’s no Avalanche-first explorer for that ecosystem. We forked Merit Systems’ x402scan into Avax402, made Avalanche the default, indexed real PayAI and Ultravioleta settlements via Routescan, and wired Core/MetaMask payments with native USDC. We’re asking for support to ship a public production URL, always-on indexing, and a full pay demo so Avalanche becomes the easiest place to discover and use x402.

---

## Tagline options

- **See x402 on Avalanche.**
- **Avalanche-native explorer for HTTP payments.**
- **Discover. Index. Pay — on C-Chain.**
