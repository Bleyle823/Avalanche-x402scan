'use client';

import { createContext, useContext } from 'react';

import {
  useCurrentUser as useCdpCurrentUser,
  useIsInitialized as useCdpIsInitialized,
  useSignOut as useCdpSignOut,
} from '@coinbase/cdp-hooks';

import type { User } from '@coinbase/cdp-hooks';

const CdpReadyContext = createContext(true);
const CdpUserContext = createContext<User | null>(null);
const CdpSignOutContext = createContext<() => Promise<void>>(async () => {});

export const CdpReadyProvider = CdpReadyContext.Provider;
export const CdpUserProvider = CdpUserContext.Provider;
export const CdpSignOutProvider = CdpSignOutContext.Provider;

/** Under CDPHooksProvider: syncs init + currentUser + signOut into our safe contexts. */
export function CdpStateBridge({ children }: { children: React.ReactNode }) {
  const { isInitialized } = useCdpIsInitialized();
  const { currentUser } = useCdpCurrentUser();
  const { signOut } = useCdpSignOut();

  return (
    <CdpReadyProvider value={isInitialized}>
      <CdpUserProvider value={currentUser ?? null}>
        <CdpSignOutProvider value={signOut}>{children}</CdpSignOutProvider>
      </CdpUserProvider>
    </CdpReadyProvider>
  );
}

export function useIsInitializedSafe(): { isInitialized: boolean } {
  return { isInitialized: useContext(CdpReadyContext) };
}

export function useCurrentUserSafe(): { currentUser: User | null } {
  return { currentUser: useContext(CdpUserContext) };
}

export function useSignOutSafe(): { signOut: () => Promise<void> } {
  return { signOut: useContext(CdpSignOutContext) };
}
