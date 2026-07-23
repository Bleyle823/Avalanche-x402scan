import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

import type { EcosystemCategory, EcosystemItem } from '@/lib/ecosystem/schema';
import { cn } from '@/lib/utils';
import Image from 'next/image';

interface Props {
  item: EcosystemItem;
  showBadge?: boolean;
}

export const EcosystemCard: React.FC<Props> = ({ item, showBadge }) => {
  return (
    <a href={item.websiteUrl} target="_blank" rel="noopener noreferrer">
      <Card className="justify-between flex flex-col h-full border-border/70 hover:border-primary/50 hover:shadow-md transition-all duration-200">
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-lg bg-muted/80 ring-1 ring-border/60 overflow-hidden">
              <Image
                src={item.logoUrl}
                alt={item.name}
                width={20}
                height={20}
                className="rounded-md"
              />
            </div>
            <CardTitle className="text-base">{item.name}</CardTitle>
          </div>
          <CardDescription className="leading-relaxed">
            {item.description}
          </CardDescription>
        </CardHeader>
        {showBadge && (
          <CardContent className="flex flex-wrap gap-2">
            <Badge category={item.category} />
            {item.chains?.includes('avalanche') && (
              <ChainBadge label="Avalanche" />
            )}
          </CardContent>
        )}
      </Card>
    </a>
  );
};

const ChainBadge = ({ label }: { label: string }) => (
  <div className="text-xs font-semibold rounded-full px-2.5 py-1 w-fit border border-primary/35 bg-primary/10 text-primary">
    {label}
  </div>
);

const Badge = ({ category }: { category: EcosystemCategory }) => {
  const categoryClassName: Record<EcosystemCategory, string> = {
    'Client-Side Integrations': 'bg-blue-600/10 border-blue-600/40 text-blue-700 dark:text-blue-300',
    'Services/Endpoints':
      'bg-green-600/10 border-green-600/40 text-green-700 dark:text-green-300',
    'Infrastructure & Tooling':
      'bg-violet-600/10 border-violet-600/40 text-violet-700 dark:text-violet-300',
    'Learning & Community Resources':
      'bg-orange-600/10 border-orange-600/40 text-orange-700 dark:text-orange-300',
    Facilitators: 'bg-primary/10 border-primary/40 text-primary',
  };

  return (
    <div
      className={cn(
        'text-xs font-semibold rounded-full px-2.5 py-1 w-fit border',
        categoryClassName[category]
      )}
    >
      {category}
    </div>
  );
};
