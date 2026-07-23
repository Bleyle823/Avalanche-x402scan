'use client';

import { api } from '@/trpc/client';

import { DataTable } from '@/components/ui/data-table';

import { columns } from './columns';
import { useNetworksSorting } from '@/app/(app)/_contexts/sorting/networks/hook';
import { useTimeRangeContext } from '@/app/(app)/_contexts/time-range/hook';
import { Chain } from '@/types/chain';

export const NetworksTable: React.FC = () => {
  const { sorting } = useNetworksSorting();
  const { timeframe } = useTimeRangeContext();

  const [networks] = api.networks.list.useSuspenseQuery({
    sorting,
    timeframe,
    chain: Chain.AVALANCHE,
  });

  return (
    <DataTable columns={columns} data={networks} pageSize={networks.length} />
  );
};

export const LoadingNetworksTable = () => {
  return (
    <DataTable columns={columns} data={[]} isLoading loadingRowCount={1} />
  );
};
