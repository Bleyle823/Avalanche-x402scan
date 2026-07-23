import { cookies } from 'next/headers';

import { COOKIE_KEYS } from './keys';

import { parseChain } from '@/app/(app)/_lib/chain/parse';

import { DEFAULT_CHAIN, type Chain } from '@/types/chain';

const ALL_CHAINS_VALUE = 'all';

export const getDataChainCookieServer = async (): Promise<Chain | undefined> => {
  try {
    const cookieStore = await cookies();
    const value = cookieStore.get(COOKIE_KEYS.DATA_CHAIN)?.value;
    if (!value || value === ALL_CHAINS_VALUE) {
      return undefined;
    }
    return parseChain(value);
  } catch (error) {
    console.warn('Failed to read cookies:', error);
    return undefined;
  }
};

/** Returns whether the data-chain cookie has ever been set. */
export const hasDataChainCookieServer = async (): Promise<boolean> => {
  try {
    const cookieStore = await cookies();
    return cookieStore.get(COOKIE_KEYS.DATA_CHAIN)?.value !== undefined;
  } catch {
    return false;
  }
};

export const getDataChainForPageServer = async (): Promise<
  Chain | undefined
> => {
  const hasCookie = await hasDataChainCookieServer();
  if (!hasCookie) {
    return DEFAULT_CHAIN;
  }
  return await getDataChainCookieServer();
};
