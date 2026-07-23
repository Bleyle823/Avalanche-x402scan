import { createEvmChainConfig } from '../../../../fetch/bitquery/query';
import { Network } from '@/trigger/types';
import { FACILITATORS_BY_CHAIN } from '@/trigger/lib/facilitators';

export const avalancheChainConfig = createEvmChainConfig({
  cron: '*/30 * * * *',
  maxDuration: 1000,
  network: 'avalanche',
  chain: 'avalanche',
  facilitators: FACILITATORS_BY_CHAIN(Network.AVALANCHE),
  enabled: false, // Bitquery plan for this key has no `avalanche` in evm_network — use routescan sync instead
});
