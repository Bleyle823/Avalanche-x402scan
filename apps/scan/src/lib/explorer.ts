import { Chain } from '@/types/chain';

const EXPLORER_BASE: Partial<Record<Chain, string>> = {
  [Chain.AVALANCHE]: 'https://snowtrace.io',
  [Chain.BASE]: 'https://basescan.org',
  [Chain.POLYGON]: 'https://polygonscan.com',
  [Chain.OPTIMISM]: 'https://optimistic.etherscan.io',
  [Chain.SOLANA]: 'https://solscan.io',
};

export const getTxExplorerUrl = (chain: Chain, txHash: string) => {
  const base = EXPLORER_BASE[chain];
  if (!base) return undefined;
  if (chain === Chain.SOLANA) {
    return `${base}/tx/${txHash}`;
  }
  return `${base}/tx/${txHash}`;
};

export const getAddressExplorerUrl = (chain: Chain, address: string) => {
  const base = EXPLORER_BASE[chain];
  if (!base) return undefined;
  if (chain === Chain.SOLANA) {
    return `${base}/account/${address}`;
  }
  return `${base}/address/${address}`;
};
