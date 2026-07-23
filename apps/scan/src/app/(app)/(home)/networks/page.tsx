import { Suspense } from 'react';

import { Card } from '@/components/ui/card';

import { Body, Heading } from '@/app/_components/layout/page-utils';

import { NetworksChart, LoadingNetworksChart } from './_components/chart';
import { NetworksTable, LoadingNetworksTable } from './_components/networks';
import { AvalancheSyncStatus } from './_components/avalanche-sync-status';
import { AvalancheUsdcCallout } from '@/app/(app)/_components/avalanche/usdc-callout';

import { RangeSelector } from '@/app/(app)/_contexts/time-range/component';
import { TimeRangeProvider } from '@/app/(app)/_contexts/time-range/provider';
import { NetworksSortingProvider } from '@/app/(app)/_contexts/sorting/networks/provider';
import { defaultNetworksSorting } from '@/app/(app)/_contexts/sorting/networks/default';

import { api, HydrateClient } from '@/trpc/server';

import { Chain } from '@/types/chain';
import { ActivityTimeframe } from '@/types/timeframes';

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Avalanche Network',
  description: 'Avalanche C-Chain x402 network activity and statistics',
};

export default async function NetworksPage({
  searchParams,
}: PageProps<'/networks'>) {
  void (await searchParams);

  const chain = Chain.AVALANCHE;

  void api.networks.bucketedStatistics.prefetch({
    numBuckets: 48,
    timeframe: ActivityTimeframe.OneDay,
    chain,
  });
  void api.public.stats.overall.prefetch({
    timeframe: ActivityTimeframe.OneDay,
    chain,
  });
  void api.networks.list.prefetch({
    sorting: defaultNetworksSorting,
    timeframe: ActivityTimeframe.OneDay,
    chain,
  });

  return (
    <HydrateClient>
      <TimeRangeProvider initialTimeframe={ActivityTimeframe.OneDay}>
        <NetworksSortingProvider initialSorting={defaultNetworksSorting}>
          <Heading
            title="Avalanche Network"
            description="x402 activity on Avalanche C-Chain (native USDC settlements)"
            actions={<RangeSelector />}
          />
          <Body>
            <AvalancheSyncStatus />
            <AvalancheUsdcCallout />
            <Card className="overflow-hidden border-border/70 shadow-sm">
              <Suspense fallback={<LoadingNetworksChart />}>
                <NetworksChart />
              </Suspense>
            </Card>
            <Suspense fallback={<LoadingNetworksTable />}>
              <NetworksTable />
            </Suspense>
          </Body>
        </NetworksSortingProvider>
      </TimeRangeProvider>
    </HydrateClient>
  );
}
