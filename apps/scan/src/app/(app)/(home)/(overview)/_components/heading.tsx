import Link from 'next/link';

import { Plus } from 'lucide-react';

import { HeadingContainer } from '../../../../_components/layout/page-utils';

import { Button } from '@/components/ui/button';
import { Logo } from '@/components/logo';

import { X402V2Badge } from '@/app/(app)/_components/x402/v2-badge';

import { SearchButton } from './search-button';

export const HomeHeading = () => {
  return (
    <HeadingContainer className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 ring-1 ring-primary/20">
            <Logo className="size-6" />
          </div>
          <h1 className="text-2xl md:text-4xl font-bold font-mono tracking-tight">
            Avax402
          </h1>
          <X402V2Badge className="mt-1 text-sm" />
        </div>
        <p className="text-muted-foreground text-sm md:text-base max-w-xl">
          Avalanche-first x402 analytics dashboard and block explorer
        </p>
      </div>
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5 w-full md:max-w-2xl">
        <div className="flex-1 min-w-0">
          <SearchButton />
        </div>
        <Link
          href="/resources/register"
          className="w-full md:w-fit hidden md:block shrink-0"
        >
          <Button
            variant="default"
            className="shrink-0 w-full md:w-fit px-4"
            size="lg"
          >
            <Plus className="size-4" />
            Register Resource
          </Button>
        </Link>
      </div>
    </HeadingContainer>
  );
};
