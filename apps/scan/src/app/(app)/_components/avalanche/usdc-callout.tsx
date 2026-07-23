import { Info } from 'lucide-react';

import { AVALANCHE_USDC_NOTE } from '@/lib/avalanche/sync-status';

export const AvalancheUsdcCallout = () => (
  <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/[0.06] px-3.5 py-2.5 text-xs text-muted-foreground shadow-xs">
    <Info className="mt-0.5 size-3.5 shrink-0 text-amber-600" />
    <p className="leading-relaxed">{AVALANCHE_USDC_NOTE}</p>
  </div>
);
