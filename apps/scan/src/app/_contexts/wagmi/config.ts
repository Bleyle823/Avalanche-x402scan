import {
  cookieStorage,
  createConfig,
  createStorage,
  http,
  injected,
} from 'wagmi';
import { avalanche, base } from 'wagmi/chains';

import { createCDPEmbeddedWalletConnector } from '@coinbase/cdp-wagmi';

import { cdpConfig, isCdpConfigured } from '../cdp/config';

import { env } from '@/env';

const createCDPConnector = () =>
  createCDPEmbeddedWalletConnector({
    cdpConfig,
    providerConfig: {
      chains: [base],
      transports: {
        [base.id]: http(),
      },
    },
  });

export const createWagmiConfig = () => {
  const isServer = typeof window === 'undefined';

  const avalancheRpc =
    env.NEXT_PUBLIC_AVALANCHE_RPC_URL ?? 'https://api.avax.network/ext/bc/C/rpc';

  const connectors =
    isServer || !isCdpConfigured
      ? [injected()]
      : [injected(), createCDPConnector()];

  return createConfig({
    chains: [avalanche, base],
    storage: createStorage({
      storage: cookieStorage,
    }),
    transports: {
      [avalanche.id]: http(avalancheRpc),
      [base.id]: http(env.NEXT_PUBLIC_BASE_RPC_URL),
    },
    connectors,
    ssr: true,
  });
};
