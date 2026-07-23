'use client';

import { Calendar, DollarSign, Globe, Hash, Server, User } from 'lucide-react';

import { Skeleton } from '@/components/ui/skeleton';

import { HeaderCell } from '@/components/ui/data-table/header-cell';

import { Address } from '@/components/ui/address';
import { TxHashLink } from '@/components/ui/tx-hash-link';

import { Seller, SellerSkeleton } from '@/app/(app)/_components/seller';
import { Facilitator } from '@/app/(app)/_components/facilitator';

import { formatCompactAgo } from '@/lib/utils';
import { formatTokenAmount } from '@/lib/token';

import type { ExtendedColumnDef } from '@/components/ui/data-table';
import type { RouterOutputs } from '@/trpc/client';
import { TransfersSortingContext } from '@/app/(app)/_contexts/sorting/transfers/context';
import { Chains } from '@/app/(app)/_components/chains';

type ColumnType = RouterOutputs['public']['transfers']['list']['items'][number];

export const columns: ExtendedColumnDef<ColumnType>[] = [
  {
    accessorKey: 'chains',
    header: () => (
      <HeaderCell Icon={Globe} label="Chain" className="justify-start" />
    ),
    cell: ({ row }) => (
      <Chains
        chains={[row.original.chain]}
        iconClassName="size-5"
        className="justify-start"
      />
    ),
    size: 72,
    loading: () => <Skeleton className="size-5" />,
  },
  {
    accessorKey: 'transaction_hash',
    header: () => (
      <HeaderCell Icon={Hash} label="Txn Hash" className="justify-start" />
    ),
    cell: ({ row }) => (
      <TxHashLink
        txHash={row.original.tx_hash}
        chain={row.original.chain}
        className="block text-left"
      />
    ),
    size: 140,
    loading: () => <Skeleton className="h-4 w-24" />,
  },
  {
    accessorKey: 'recipient',
    header: () => (
      <HeaderCell Icon={Server} label="Server" className="justify-start" />
    ),
    cell: ({ row }) => (
      <Seller
        address={row.original.recipient}
        addressClassName="text-xs font-normal"
        disableCopy
      />
    ),
    size: 180,
    loading: () => <SellerSkeleton />,
  },
  {
    accessorKey: 'sender',
    header: () => (
      <HeaderCell Icon={User} label="From" className="justify-start" />
    ),
    cell: ({ row }) => (
      <Address address={row.original.sender} className="block text-left" />
    ),
    size: 140,
    loading: () => <Skeleton className="h-4 w-24" />,
  },
  {
    accessorKey: 'amount',
    header: () => (
      <HeaderCell
        Icon={DollarSign}
        label="Amount"
        className="justify-start"
        sorting={{
          sortContext: TransfersSortingContext,
          sortKey: 'amount',
        }}
      />
    ),
    cell: ({ row }) => (
      <div className="text-left font-mono text-xs font-semibold tabular-nums">
        {formatTokenAmount(BigInt(row.original.amount))}
      </div>
    ),
    size: 110,
    loading: () => <Skeleton className="h-4 w-16" />,
  },
  {
    accessorKey: 'block_timestamp',
    header: () => (
      <HeaderCell
        Icon={Calendar}
        label="Age"
        className="justify-start"
        sorting={{
          sortContext: TransfersSortingContext,
          sortKey: 'block_timestamp',
        }}
      />
    ),
    cell: ({ row }) => (
      <div className="text-left text-xs text-muted-foreground tabular-nums">
        {formatCompactAgo(row.original.block_timestamp)}
      </div>
    ),
    size: 110,
    loading: () => <Skeleton className="h-4 w-16" />,
  },
  {
    accessorKey: 'facilitator',
    header: () => (
      <HeaderCell Icon={Server} label="Facilitator" className="justify-start" />
    ),
    cell: ({ row }) => (
      <Facilitator
        id={row.original.facilitator_id}
        className="justify-start"
      />
    ),
    size: 140,
    loading: () => <Skeleton className="h-4 w-16" />,
  },
];
