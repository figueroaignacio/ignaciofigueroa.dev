import { cn } from '@/shared/lib/cn';

interface DeckProps {
  at: number;
  items: { key: string; content: React.ReactNode }[];
  className?: string;
}

export function Deck({ at, items, className }: DeckProps) {
  return (
    <div className={cn('deck', className)}>
      {items.map(({ key, content }, index) => (
        <div key={key} data-shown={index === at || undefined}>
          {content}
        </div>
      ))}
    </div>
  );
}
