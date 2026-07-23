<div align="center">

# Avax402

</div>

<div align="center">

  [![License](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](https://opensource.org/licenses/Apache-2.0)
  [![GitHub](https://img.shields.io/badge/GitHub-TeneoProtocolAI%2Fx402scan-181717?logo=github)](https://github.com/TeneoProtocolAI/x402scan)

</div>

**Avax402** is an Avalanche-first ecosystem explorer for [x402](https://www.x402.org/), a standard for HTTP digital payments. Explore x402 servers, transaction volumes, facilitators, and resources — with Avalanche C-Chain as the default network (Base and Solana remain supported).

## Upstream

Avax402 is a fork of [Merit Systems x402scan](https://github.com/Merit-Systems/x402scan) (Apache-2.0). Upstream product: [x402scan.com](https://x402scan.com). We gratefully credit Merit Systems for the original explorer.

Avalanche transfers are indexed via Routescan + C-Chain RPC (see [`docs/AVALANCHE.md`](docs/AVALANCHE.md)).

![Avax402 screenshot](./preview.png)

x402 API resources can be purchased just-in-time without a prior relationship with the seller using stablecoins. Avax402 lets you explore the ecosystem of x402 servers, see their transaction volumes, and access resources through an embedded wallet.

## Monorepo Structure

This is a pnpm monorepo with the following workspaces:

- **apps/scan** — Next.js web application (Avax402 UI)
- **sync/** — Background sync services using Trigger.dev
- **packages/external/facilitators** — Shared facilitator configuration

Workspace package names remain `@x402scan/*` for compatibility with the upstream monorepo layout.

## Development

Fill out:

- [`apps/scan/.env.example`](apps/scan/.env.example) → `apps/scan/.env`
- [`sync/transfers/.env.example`](sync/transfers/.env.example) → `sync/transfers/.env`

See [`docs/AVALANCHE.md`](docs/AVALANCHE.md) for the full Avalanche-primary rebuild guide (env, backend, Routescan indexing, payments).

Then install and run:

```bash
# Install dependencies
pnpm install

# Run the frontend
pnpm dev

# Run the transfer sync worker (Trigger.dev; includes avalanche-routescan)
pnpm --filter @x402scan/sync-transfers trigger:dev
```

## Documentation

- **[Avalanche Rebuild Guide](./docs/AVALANCHE.md)** — Running Avax402 with Avalanche as the default chain
- **[x402 Discovery Document Guide](./docs/DISCOVERY.md)** — Implement discovery for automatic resource registration

## Contributing

Contributions that improve Avalanche x402 coverage, indexing, and UX are welcome.

### Add Resources

Register resources in the local app at `/resources/register`. If the URL returns a valid x402 schema, it is added to the resources list.

### Add Facilitators

If you know of another facilitator that is not listed, add it under [`packages/external/facilitators/`](packages/external/facilitators/) and the dashboard will update after sync deploy.

To add a new facilitator:

1. Add the facilitator logo to `apps/scan/public/` (and optionally `packages/external/facilitators/images/`)
2. Add a facilitator module in `packages/external/facilitators/src/facilitators/` and register it in `src/lists/all.ts` (see [`docs/AVALANCHE.md`](docs/AVALANCHE.md)):

```typescript
export const myFacilitator = {
  id: 'my-facilitator',
  metadata: {
    name: 'My Facilitator',
    image: '/my-facilitator.png',
    docsUrl: 'https://my-facilitator.com',
    color: '#2563EB',
  },
  config: { url: 'https://my-facilitator.com' },
  addresses: {
    [Network.AVALANCHE]: [
      {
        address: '0x...',
        tokens: [USDC_AVALANCHE_TOKEN],
        dateOfFirstTransaction: new Date('2026-01-01'),
      },
    ],
    [Network.BASE]: [
      {
        address: '0x...',
        tokens: [USDC_BASE_TOKEN],
        dateOfFirstTransaction: new Date('2025-01-01'),
      },
    ],
  },
} as const satisfies Facilitator;
```

3. Deploy the transfers sync worker after adding Avalanche addresses
