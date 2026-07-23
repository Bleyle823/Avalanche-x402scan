import { env } from '@/env';
import type { Config } from '@coinbase/cdp-hooks';

export const isCdpConfigured = Boolean(env.NEXT_PUBLIC_CDP_PROJECT_ID);

export const cdpConfig: Config = {
  projectId: env.NEXT_PUBLIC_CDP_PROJECT_ID ?? '',
  ethereum: {
    createOnLogin: 'eoa',
  },
  solana: {
    createOnLogin: true,
  },
};
