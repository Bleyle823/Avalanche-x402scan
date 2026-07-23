import open from 'open';

import type { GlobalFlags } from '@/types';

export const getBaseUrl = (_dev: boolean) => {
  const fromEnv =
    process.env.NEXT_PUBLIC_APP_URL ?? process.env.AVAX402_APP_URL;
  if (fromEnv) {
    return fromEnv.replace(/\/$/, '');
  }
  return 'http://localhost:3000';
};

export const getDepositLink = (address: string, flags: GlobalFlags) => {
  return `${getBaseUrl(flags.dev)}/mcp/deposit/${address}`;
};

export const openDepositLink = async (address: string, flags: GlobalFlags) => {
  const depositLink = getDepositLink(address, flags);
  await open(depositLink);
};
