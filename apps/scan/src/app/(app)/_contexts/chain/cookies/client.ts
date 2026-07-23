import { setCookie, getCookie } from 'cookies-next/client';

import { COOKIE_KEYS } from './keys';

import { parseChain } from '@/app/(app)/_lib/chain/parse';

import { DEFAULT_CHAIN, type Chain } from '@/types/chain';

const ALL_CHAINS_VALUE = 'all';

export const setDataChainCookieClient = (chain: Chain | undefined): void => {
  setCookie(COOKIE_KEYS.DATA_CHAIN, chain ?? ALL_CHAINS_VALUE);
};

export const getDataChainCookieClient = (): Chain | undefined => {
  const value = getCookie(COOKIE_KEYS.DATA_CHAIN);
  if (!value || value === ALL_CHAINS_VALUE) {
    return undefined;
  }
  return parseChain(value);
};

/** First visit (no cookie) defaults to Avalanche; explicit "all" stays undefined. */
export const getDataChainCookieClientWithDefault = (): Chain | undefined => {
  const value = getCookie(COOKIE_KEYS.DATA_CHAIN);
  if (!value) {
    return DEFAULT_CHAIN;
  }
  if (value === ALL_CHAINS_VALUE) {
    return undefined;
  }
  return parseChain(value);
};
