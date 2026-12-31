import { LoadingRegion, Skeleton } from '@hcc/ui';

import { GameCardSkeleton } from '../card-list-skeleton';

export const RecentTabSkeleton = () => {
  return (
    <LoadingRegion className="flex flex-1 px-5">
      <div className="flex flex-1 flex-col gap-3">
        <hr className="h-px w-full border-none bg-neutral-100" />

        <div className="row-between py-1">
          <div className="center-y gap-3">
            <Skeleton className="h-5 w-32 p-0" />
            <Skeleton className="h-6 w-20 rounded-full p-0" />
          </div>
          <Skeleton className="h-6 w-6 rounded-full p-0" />
        </div>

        <hr className="h-px w-full border-none bg-neutral-100" />

        <GameCardSkeleton />
      </div>
    </LoadingRegion>
  );
};
