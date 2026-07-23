'use client';

import { useTimeRangeContext } from '@/app/(app)/_contexts/time-range/hook';
import type { ChartData } from '@/components/ui/charts/chart/types';
import { LoadingMultiCharts, MultiCharts } from '@/components/ui/charts/multi';
import { Chain } from '@/types/chain';

import { formatTokenAmount } from '@/lib/token';
import { createTab, networks } from '@/lib/charts';
import { api } from '@/trpc/client';

type NetworkKey = `${Chain}-${'transactions' | 'amount'}`;

const avalancheNetworks = networks.filter(n => n.chain === Chain.AVALANCHE);

export const NetworksChart = () => {
  const { timeframe } = useTimeRangeContext();

  const [bucketedNetworkData] =
    api.networks.bucketedStatistics.useSuspenseQuery({
      numBuckets: 48,
      timeframe,
      chain: Chain.AVALANCHE,
    });
  const [overallData] = api.public.stats.overall.useSuspenseQuery({
    timeframe,
    chain: Chain.AVALANCHE,
  });

  const chartData: ChartData<Record<NetworkKey, number>>[] =
    bucketedNetworkData.map(item => ({
      timestamp: item.bucket_start.toISOString(),
      ...Object.entries(item.networks).reduce(
        (acc, [network_name, network]) => {
          if (network_name !== Chain.AVALANCHE) return acc;
          return {
            ...acc,
            [`${network_name}-transactions`]: network.total_transactions,
            [`${network_name}-amount`]: network.total_amount,
          };
        },
        {} as Record<NetworkKey, number>
      ),
    }));

  const getValueHandler = (data: number) => {
    return data.toLocaleString(undefined, {
      notation: 'compact',
      maximumFractionDigits: 2,
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <MultiCharts
        chartData={chartData}
        tabs={[
          createTab<
            Record<NetworkKey, number>,
            (typeof avalancheNetworks)[number]
          >({
            label: 'Transactions',
            stackOffset: 'none',
            amount: overallData.total_transactions.toLocaleString(),
            items: avalancheNetworks,
            getKey: n => n.chain,
            getValue: (data: number) => getValueHandler(data),
          }),
          createTab<
            Record<NetworkKey, number>,
            (typeof avalancheNetworks)[number]
          >({
            label: 'Amount',
            stackOffset: 'none',
            amount: formatTokenAmount(BigInt(overallData.total_amount)),
            items: avalancheNetworks,
            getKey: n => n.chain,
            getValue: (data: number) =>
              formatTokenAmount(BigInt(Math.round(data))),
          }),
        ]}
      />
    </div>
  );
};

export const LoadingNetworksChart = () => {
  return (
    <LoadingMultiCharts
      tabs={[
        {
          type: 'bar',
          label: 'Transactions',
        },
        {
          type: 'bar',
          label: 'Amount',
        },
      ]}
    />
  );
};
