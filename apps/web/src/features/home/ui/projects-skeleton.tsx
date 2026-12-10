import { SectionSkeleton } from './section-skeleton';
import { Skeleton } from '@/shared/components/ui/skeleton';

export function ProjectsSkeleton() {
  return (
    <SectionSkeleton className="board-island">
      <Skeleton className="board-wide h-[30rem] rounded-[1.25rem] lg:h-[22.5rem]" />
      <div className="board-wide mt-12 min-h-[24rem]">
        <Skeleton className="h-12 w-60 max-w-full" />
        <Skeleton className="mt-6 h-4 w-96 max-w-full" />
      </div>
    </SectionSkeleton>
  );
}
