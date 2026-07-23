'use client';

import Link from 'next/link';

import { chainSchema } from '@/lib/schemas';
import { getTxExplorerUrl } from '@/lib/explorer';
import { cn, formatAddress } from '@/lib/utils';

interface Props {
  txHash: string;
  chain: string;
  className?: string;
}

export const TxHashLink: React.FC<Props> = ({ txHash, chain, className }) => {
  const parsedChain = chainSchema.safeParse(chain);
  const explorerUrl = parsedChain.success
    ? getTxExplorerUrl(parsedChain.data, txHash)
    : undefined;

  const label = formatAddress(txHash);

  if (!explorerUrl) {
    return (
      <span className={cn('font-mono text-xs text-foreground', className)}>
        {label}
      </span>
    );
  }

  return (
    <Link
      href={explorerUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'font-mono text-xs text-explorer-link hover:text-primary hover:underline underline-offset-2 transition-colors',
        className
      )}
    >
      {label}
    </Link>
  );
};
