/**
 * Avalanche C-Chain transfer indexer configuration.
 * Enabled after wiring PayAI + Ultravioleta DAO Avalanche settler addresses.
 */
export const AVALANCHE_SYNC_ENABLED = true;

/** True once at least one facilitator has a real (non-placeholder) Avalanche address. */
export const AVALANCHE_HAS_REAL_FACILITATORS = true;

export const AVALANCHE_USDC_NOTE =
  'Payments require native Circle USDC (0xB97E…a6E). Bridged USDC.e is not supported.';

/** Indexer backend: Routescan (Bitquery plan lacks avalanche in evm_network). */
export const AVALANCHE_INDEXER = 'routescan' as const;
