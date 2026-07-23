import { CdpClient } from '@coinbase/cdp-sdk';

import { env } from '@/env';

let _cdpClient: CdpClient | undefined;

function createCdpClient(): CdpClient {
  const apiKeyId = env.CDP_API_KEY_ID;
  const apiKeySecret = env.CDP_API_KEY_SECRET;

  if (!apiKeyId || !apiKeySecret) {
    throw new Error(
      'Missing CDP API keys. Set CDP_API_KEY_ID and CDP_API_KEY_SECRET in apps/scan/.env (required for server wallets / CDP features).'
    );
  }

  return new CdpClient({
    apiKeyId,
    apiKeySecret,
    walletSecret: env.CDP_WALLET_SECRET,
  });
}

export function getCdpClient(): CdpClient {
  if (!_cdpClient) {
    _cdpClient = createCdpClient();
  }
  return _cdpClient;
}

/**
 * Lazily constructs CDP only when a property is accessed.
 * Avoids crashing the whole app at import time when local env has no CDP keys.
 */
export const cdpClient: CdpClient = new Proxy({} as CdpClient, {
  get(_target, prop, receiver) {
    const client = getCdpClient();
    const value = Reflect.get(client as object, prop, receiver);
    return typeof value === 'function'
      ? (value as (...args: unknown[]) => unknown).bind(client)
      : value;
  },
});
