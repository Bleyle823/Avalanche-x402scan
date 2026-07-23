import { avalanche, base, optimism, polygon } from 'wagmi/chains';

export enum Chain {
  AVALANCHE = 'avalanche',
  BASE = 'base',
  SOLANA = 'solana',
  POLYGON = 'polygon',
  OPTIMISM = 'optimism',
}

export type EvmChain = Exclude<Chain, Chain.SOLANA>;

export const SUPPORTED_CHAINS = [
  Chain.AVALANCHE,
  Chain.BASE,
  Chain.SOLANA,
] as const;

export const DEFAULT_CHAIN = Chain.AVALANCHE;

export type SupportedChain = (typeof SUPPORTED_CHAINS)[number];

export type SupportedEVMChain = Exclude<SupportedChain, Chain.SOLANA>;

export const CHAIN_LABELS: Record<Chain, string> = {
  [Chain.AVALANCHE]: 'Avalanche',
  [Chain.BASE]: 'Base',
  [Chain.SOLANA]: 'Solana',
  [Chain.POLYGON]: 'Polygon',
  [Chain.OPTIMISM]: 'Optimism',
};

export const CHAIN_ICONS: Record<Chain, string> = {
  [Chain.AVALANCHE]: '/avalanche.png',
  [Chain.BASE]: '/base.png',
  [Chain.SOLANA]: '/solana.png',
  [Chain.POLYGON]: '/polygon.png',
  [Chain.OPTIMISM]: '/optimism.png',
};

export const CHAIN_ID: Record<Chain, number> = {
  [Chain.AVALANCHE]: avalanche.id,
  [Chain.BASE]: base.id,
  [Chain.POLYGON]: polygon.id,
  [Chain.OPTIMISM]: optimism.id,
  [Chain.SOLANA]: 0,
};
