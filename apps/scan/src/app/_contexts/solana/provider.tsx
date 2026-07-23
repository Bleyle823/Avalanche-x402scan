'use client';

import { useEffect, useState, useCallback } from 'react';

import { useCdpSolanaStandardWallet } from '@coinbase/cdp-solana-standard-wallet';
import { useWallets } from '@wallet-standard/react';

import { isCdpConfigured } from '../cdp/config';

import { SolanaWalletContext } from './context';
import { solanaWalletCookies } from './cookies';

import type { ReactNode } from 'react';
import type { ConnectedSolanaWallet } from './context';

interface Props {
  children: ReactNode;
}

interface InnerProps extends Props {
  cdpReady?: boolean;
  cdpWallet?: ReturnType<typeof useCdpSolanaStandardWallet>['wallet'];
}

function SolanaWalletProviderInner({
  children,
  cdpReady,
  cdpWallet,
}: InnerProps) {
  const wallets = useWallets();

  const [connectedWallet, setConnectedWallet] =
    useState<ConnectedSolanaWallet | null>(null);

  const disconnect = useCallback(() => {
    setConnectedWallet(null);
    solanaWalletCookies.clear();
  }, []);

  const connectWallet = useCallback((wallet: ConnectedSolanaWallet | null) => {
    setConnectedWallet(wallet);
    if (wallet) {
      solanaWalletCookies.set({
        walletName: wallet.wallet.name,
        address: wallet.account.address,
      });
    } else {
      solanaWalletCookies.clear();
    }
  }, []);

  useEffect(() => {
    if (!cdpReady || !cdpWallet) {
      return;
    }

    const wallet = wallets.find(
      wallet =>
        wallet.features.includes('cdp:') &&
        wallet.accounts[0]?.address === cdpWallet.accounts[0]?.address
    );
    if (wallet) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setConnectedWallet({
        account: wallet.accounts[0]!,
        wallet: wallet,
      });
    }
  }, [cdpReady, cdpWallet, wallets]);

  useEffect(() => {
    if (connectedWallet) return;

    const savedWallet = solanaWalletCookies.get();
    if (!savedWallet) {
      return;
    }

    const matchingWallet = wallets.find(w => w.name === savedWallet.walletName);

    if (matchingWallet && matchingWallet.accounts.length > 0) {
      const matchingAccount = matchingWallet.accounts.find(
        acc => acc.address === savedWallet.address
      );

      if (matchingAccount) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setConnectedWallet({
          account: matchingAccount,
          wallet: matchingWallet,
        });
      } else if (matchingWallet.accounts.length === 1) {
        setConnectedWallet({
          account: matchingWallet.accounts[0]!,
          wallet: matchingWallet,
        });
        solanaWalletCookies.set({
          walletName: matchingWallet.name,
          address: matchingWallet.accounts[0]!.address,
        });
      }
    }
  }, [wallets, connectedWallet]);

  return (
    <SolanaWalletContext.Provider
      value={{
        connectedWallet,
        setConnectedWallet: connectWallet,
        isConnected: !!connectedWallet,
        disconnect,
      }}
    >
      {children}
    </SolanaWalletContext.Provider>
  );
}

function SolanaWalletProviderWithCdp({ children }: Props) {
  const { ready, wallet: cdpWallet } = useCdpSolanaStandardWallet();

  return (
    <SolanaWalletProviderInner cdpReady={ready} cdpWallet={cdpWallet}>
      {children}
    </SolanaWalletProviderInner>
  );
}

export function SolanaWalletProvider({ children }: Props) {
  if (!isCdpConfigured) {
    return <SolanaWalletProviderInner>{children}</SolanaWalletProviderInner>;
  }

  return <SolanaWalletProviderWithCdp>{children}</SolanaWalletProviderWithCdp>;
}
