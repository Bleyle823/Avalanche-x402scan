import { Network } from '../types';
import {
  USDC_AVALANCHE_TOKEN,
  USDC_BASE_TOKEN,
  USDC_SOLANA_TOKEN,
} from '../constants';

import type { Facilitator, FacilitatorConfig } from '../types';

export const ultravioletadao: FacilitatorConfig = {
  url: 'https://facilitator.ultravioletadao.xyz',
};

export const ultravioletadaoDiscovery: FacilitatorConfig = {
  url: 'https://facilitator.ultravioletadao.xyz',
};

/** Shared EVM settler from uvd-x402-sdk FACILITATOR_ADDRESSES.evm */
const UVD_EVM_FACILITATOR = '0x103040545ac5031a11e8c03dd11324c7333a13c7';

export const ultravioletadaoFacilitator = {
  id: 'ultravioletadao',
  metadata: {
    name: 'Ultravioleta DAO',
    image: '/ultravioletadao.png',
    docsUrl: 'https://facilitator.ultravioletadao.xyz',
    color: '#9333EA',
  },
  config: ultravioletadao,
  discoveryConfig: ultravioletadaoDiscovery,
  addresses: {
    [Network.AVALANCHE]: [
      {
        address: UVD_EVM_FACILITATOR,
        tokens: [USDC_AVALANCHE_TOKEN],
        dateOfFirstTransaction: new Date('2025-10-30'),
      },
    ],
    [Network.BASE]: [
      {
        address: UVD_EVM_FACILITATOR,
        tokens: [USDC_BASE_TOKEN],
        dateOfFirstTransaction: new Date('2025-10-30'),
      },
    ],
    [Network.SOLANA]: [
      {
        address: 'F742C4VfFLQ9zRQyithoj5229ZgtX2WqKCSFKgH2EThq',
        tokens: [USDC_SOLANA_TOKEN],
        dateOfFirstTransaction: new Date('2025-10-30'),
      },
    ],
  },
} as const satisfies Facilitator<void>;
