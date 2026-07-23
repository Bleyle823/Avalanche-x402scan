'use client';

import { cdpConfig, isCdpConfigured } from './config';
import {
  CdpReadyProvider,
  CdpSignOutProvider,
  CdpStateBridge,
  CdpUserProvider,
} from './hooks';

import dynamic from 'next/dynamic';

const CDPHooksProviderBase = dynamic(
  () => import('@coinbase/cdp-hooks').then(mod => mod.CDPHooksProvider),
  {
    ssr: false,
  }
);

interface Props {
  children: React.ReactNode;
}

/** Pass-through when NEXT_PUBLIC_CDP_PROJECT_ID is unset (local explorer without CDP). */
export const CDPHooksProvider = ({ children }: Props) => {
  if (!isCdpConfigured) {
    return (
      <CdpReadyProvider value={true}>
        <CdpUserProvider value={null}>
          <CdpSignOutProvider value={async () => undefined}>
            {children}
          </CdpSignOutProvider>
        </CdpUserProvider>
      </CdpReadyProvider>
    );
  }

  return (
    <CDPHooksProviderBase config={cdpConfig}>
      <CdpStateBridge>{children}</CdpStateBridge>
    </CDPHooksProviderBase>
  );
};

export {
  useCurrentUserSafe,
  useIsInitializedSafe,
  useSignOutSafe,
} from './hooks';
export { isCdpConfigured } from './config';
