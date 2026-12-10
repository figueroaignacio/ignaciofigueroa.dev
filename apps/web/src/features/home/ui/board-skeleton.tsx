import { Skeleton } from '@/shared/components/ui/skeleton';
import { SectionSkeleton } from './section-skeleton';

export function BoardSkeleton({ className }: { className: string }) {
  return (
    <SectionSkeleton className="board-island">
      <Skeleton className="h-16 w-2/3" />
      <Skeleton className="mt-4 h-4 w-64 max-w-full" />
      <Skeleton className={`board-wide mt-16 rounded-[1.625rem] ${className}`} />
    </SectionSkeleton>
  );
}
