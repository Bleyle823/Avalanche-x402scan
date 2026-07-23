import Image from 'next/image';

import {
  AVALANCHE_HAS_REAL_FACILITATORS,
  AVALANCHE_SYNC_ENABLED,
} from '@/lib/avalanche/sync-status';
import { CHAIN_ICONS, Chain } from '@/types/chain';

export const AvalancheSyncStatus = () => {
  const status = AVALANCHE_SYNC_ENABLED
    ? 'Indexer active'
    : AVALANCHE_HAS_REAL_FACILITATORS
      ? 'Indexer disabled'
      : 'Awaiting facilitator addresses';

  const detail = AVALANCHE_SYNC_ENABLED
    ? 'Routescan sync is indexing Avalanche USDC transfers to facilitator addresses.'
    : AVALANCHE_HAS_REAL_FACILITATORS
      ? 'Facilitator addresses are configured. Set AVALANCHE_SYNC_ENABLED and enable sync in trigger config.'
      : 'Replace placeholder facilitator addresses in packages/external/facilitators, then enable sync.';

  return (
    <div className="rounded-xl border border-primary/25 bg-primary/[0.04] px-4 py-3.5 text-sm shadow-xs">
      <div className="flex flex-wrap items-center gap-2">
        <Image
          src={CHAIN_ICONS[Chain.AVALANCHE]}
          alt="Avalanche"
          width={24}
          height={24}
          className="size-6 rounded-full"
        />
        <span className="font-semibold text-primary">Avalanche C-Chain</span>
        <span className="rounded-full bg-card border border-border/80 px-2.5 py-0.5 text-xs font-medium text-foreground shadow-xs">
          {status}
        </span>
      </div>
      <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
        {detail}
      </p>
    </div>
  );
};
