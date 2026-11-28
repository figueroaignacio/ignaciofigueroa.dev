import { ArrowRightIcon } from '@/shared/components/icons';
import { Link } from '@/i18n/navigation';
import { Skeleton } from '@/shared/components/ui/skeleton';
import { cn } from '@/shared/lib/cn';

export interface ChatDataRow {
  id: string;
  title: string;
  detail?: string | null;
  href?: string;
}

interface ChatDataListProps {
  rows: ChatDataRow[];
  more?: { label: string; href: string };
}

const row = 'flex min-w-0 flex-col gap-0.5 border-t border-border px-3.5 py-2.5 first:border-t-0';

export function ChatDataList({ rows, more }: ChatDataListProps) {
  return (
    <div className="bg-card flex w-full flex-col overflow-hidden rounded-lg shadow-sm">
      {rows.map((item) => {
        const body = (
          <>
            <span className="truncate text-sm font-semibold">{item.title}</span>
            {item.detail && (
              <span className="text-muted-foreground truncate text-[0.8125rem]">{item.detail}</span>
            )}
          </>
        );
        return item.href ? (
          <Link
            key={item.id}
            href={item.href}
            className={cn(
              row,
              'hover:bg-muted focus-visible:ring-ring transition-colors focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset',
            )}
          >
            {body}
          </Link>
        ) : (
          <div key={item.id} className={row}>
            {body}
          </div>
        );
      })}
      {more && (
        <Link
          href={more.href}
          className="border-border hover:bg-muted focus-visible:ring-ring flex items-center justify-between border-t px-3.5 py-2.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
        >
          {more.label}
          <ArrowRightIcon className="size-3.5" />
        </Link>
      )}
    </div>
  );
}

export function ChatDataListSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div
      aria-busy="true"
      className="bg-card flex w-full flex-col overflow-hidden rounded-lg shadow-sm"
    >
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className={cn(row, 'gap-2 py-3')}>
          <Skeleton className="h-3 w-3/5 rounded-full" />
          <Skeleton className="h-2.5 w-4/5 rounded-full" />
        </div>
      ))}
    </div>
  );
}
