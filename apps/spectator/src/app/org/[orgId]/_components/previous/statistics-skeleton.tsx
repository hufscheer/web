import { Skeleton } from '@hcc/ui';

const RowSkeleton = () => (
  <div className="row-between">
    <Skeleton className="h-3.5 w-10 p-0" />
    <Skeleton className="h-3.5 w-14 p-0" />
    <Skeleton className="h-3.5 w-8 p-0" />
  </div>
);

/** 득점자 세 명과 응원 기록이 있는 대회 카드의 높이에 맞춘다. 카드마다 읽히지 않도록 상태는 알리지 않는다 */
export const StatisticsSkeleton = () => (
  <div className="column w-full gap-3">
    <div className="grid h-[23px] grid-cols-2 items-center gap-4">
      <Skeleton className="h-5 w-28 p-0" />
      <Skeleton className="h-5 w-28 p-0" />
    </div>
    <div className="column gap-4">
      <div className="column h-[120px] justify-between rounded-md bg-gray-50 p-3">
        <Skeleton className="h-4 w-12 p-0" />
        <RowSkeleton />
        <RowSkeleton />
        <RowSkeleton />
      </div>
      <div className="column h-[67px] justify-between rounded-md bg-gray-50 p-3">
        <RowSkeleton />
        <RowSkeleton />
      </div>
    </div>
  </div>
);
